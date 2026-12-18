import * as T from "three";
import { unzlibSync } from "three/examples/jsm/libs/fflate.module.js";
import packed from "./openEar.json";
import { refine } from "../pulse/refine";
import { hearAt } from "../simulation/hearing";
import { cochlea } from "./cochlea";
import { diorama, v3, smooth, tissue, type InteriorScene } from "./tissue";

// OpenEar ZETA, Sieber et al., CC BY 4.0. Inverse of scripts/ear/prepare.py.
// All eight pieces share a single millimetre coordinate system.
export function earMesh(id: keyof typeof packed) {
  const raw = unzlibSync(Uint8Array.from(atob(packed[id]), (ch) => ch.charCodeAt(0)));
  const n = raw[0] + 256 * raw[1],
    length = (raw.length - 2) / 2;
  const values = new Int16Array(length);
  for (let i = 0, acc = 0; i < length; i++) {
    acc = (acc + raw[2 + i] + 256 * raw[2 + length + i]) & 65535;
    values[i] = acc;
  }
  const p = new T.BufferAttribute(new Float32Array(n * 3), 3);
  for (let i = 0; i < n; i++) p.setXYZ(i, values[i] / 100, values[n + i] / 100, values[n * 2 + i] / 100);
  const g = new T.BufferGeometry();
  g.setAttribute("position", p);
  g.setIndex(new T.BufferAttribute(Uint16Array.from(values.subarray(n * 3)), 1));
  const result = refine(g, 1);
  g.dispose();
  return result;
}
export function earScene(coil: boolean): InteriorScene {
  const d = diorama();
  const fluid = cochlea(d, coil, earMesh);
  if (coil)
    return {
      group: d.group,
      pick: fluid.pick,
      dispose: d.dispose,
      update(_, dt, b, target, opening, t, delayed, study) {
        fluid.update(study?.ear ?? hearAt(500, 0.25, true));
        d.focus(target);
      },
    };
  function ossicle(name: "malleus" | "incus" | "stapes", color: number) {
    const m = tissue(color, "vessel", 0.42, 19, 0.021);
    return d.add(name, new T.Mesh(earMesh(name), m));
  }
  const malleus = ossicle("malleus", 0xeac891),
    incus = ossicle("incus", 0xc69b71),
    stapes = ossicle("stapes", 0xf0dfb5);
  const pressure = { value: 0 };
  const air = tissue(0xa95f51, "vessel", 0.44, 5, 0.035);
  air.transparent = true;
  air.opacity = 0.66;
  air.depthWrite = false;
  const previous = air.onBeforeCompile;
  air.customProgramCacheKey = () => "canal cut";
  air.onBeforeCompile = (s, r) => {
    previous.call(air, s, r);
    s.uniforms.pressure = pressure;
    s.fragmentShader =
      "uniform float pressure;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    float k=posLocal.z-(3.1-.36*posLocal.x);
    diffuseColor.a*=(1.-smoothstep(-1.,.3,k))*smoothstep(-13.8,-10.5,posLocal.x);
    if(diffuseColor.a<.01)discard;
    outgoingLight+=vec3(.25,.13,.055)*(.5+.5*pressure)*smoothstep(-14.,-5.,posLocal.x);
    #include <opaque_fragment>`,
      );
  };
  const canal = d.add("canal", new T.Mesh(earMesh("canal"), air));
  const membrane = tissue(0xbab6aa, "vessel", 0.31, 12, 0.021);
  membrane.transparent = true;
  membrane.opacity = 0.64;
  membrane.depthWrite = false;
  const drum = d.add("drum", new T.Mesh(earMesh("drum"), membrane));
  drum.renderOrder = 1;
  const pos = drum.geometry.getAttribute("position"),
    rest = pos.clone();
  const weights = new Float32Array(pos.count);
  // The malleus and incus rock together about an illustrative axis near
  // the head and short process. Match membrane movement to the manubrium.
  const base = v3(-1.84, 2.03, 2.43),
    axis = v3(0.86, -0.16, 0.5).normalize(),
    tip = v3(-0.12, -0.24, 0.13);
  const umbo = v3(-0.75, -2.63, 2.32),
    handle = v3(1.32, 0.14, 4.49);
  const attachment = new T.Line3(umbo, handle);
  const p = v3(),
    near = v3(),
    q = new T.Quaternion(),
    delta = v3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(rest, i);
    attachment.closestPointToPoint(p, true, near);
    weights[i] = Math.max(1 - smooth(0.32, 2.1, p.distanceTo(near)), 1 - smooth(1, 4.48, p.distanceTo(umbo)));
  }
  const move = (point: T.Vector3) => point.sub(base).applyQuaternion(q).add(base);
  const gap = v3(0.73, 0.24, -0.55);
  let old = NaN;
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray.intersectObjects([canal, drum, malleus, incus, stapes]);
      const first = hits.find(
        (h) => h.object !== canal || (h.point.x > -13 && h.point.z < 3.1 - 0.36 * h.point.x),
      );
      const inside = fluid.pick(ray);
      if (first && first.point.x < 1.5) return first.object.name;
      return first?.object.name ?? inside;
    },
    update(_, dt, b, target, op, t, delayed, study) {
      const f = study?.ear ?? hearAt(500, 0.25, true);
      fluid.update(f);
      pressure.value = f.drive;
      if (old !== f.drive) {
        old = f.drive;
        q.setFromAxisAngle(axis, 0.104 * f.drive);
        for (const bone of [malleus, incus]) {
          bone.quaternion.copy(q);
          bone.position.copy(base).applyQuaternion(q).negate().add(base);
        }
        for (let i = 0; i < pos.count; i++) {
          p.fromBufferAttribute(rest, i);
          p.lerp(move(near.copy(p)), weights[i]);
          pos.setXYZ(i, p.x, p.y, p.z);
        }
        pos.needsUpdate = true;
        drum.geometry.computeVertexNormals();
        drum.geometry.boundingSphere = null;
      }
      // Preserve the head contact. In the disconnected example the gap is
      // exaggerated. The remaining bones still respond to input pressure.
      delta.copy(tip);
      move(delta).sub(tip);
      if (f.linked) stapes.position.copy(delta);
      else stapes.position.copy(gap);
      d.focus(target);
    },
  };
}
