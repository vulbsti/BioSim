import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { closeUp, detailsFor } from "./explore";
import { onHeart } from "./heartSurface";
import { pulmonaryGroup } from "./pulmonaryBranches";
import { archLight } from "./chestArch";
import { lighting } from "../surfaces/light";

// Continue from the individual crop planes in scripts/surfaces/build.py.
// Blend over the last few millimetres of each shaft. Only the visible
// chest uses these surrounding atlas branches.
type Role = "aortic" | "pulmonary" | "toLeft" | "svc" | "ivc";
type End = [Role, "vessels" | "veins", number[], (p: T.Vector3) => number, number, number];
const neck = (p: T.Vector3) => Math.max(p.y - 1405, Math.abs(p.x) - 30);
const below = (p: T.Vector3) => 1254 - p.y;
const hilum = (p: T.Vector3) => Math.hypot(Math.abs(p.x) - 39, p.y - 1336, p.z + 10);
const branches: End[] = [
  ["aortic", "vessels", [3417], (p) => (p.y - 1400 - 0.84 * (p.x - 4) + 0.06 * (p.z - 13)) / 1.31, 22, 51],
  ["aortic", "vessels", [3483, 3479, 3579, 3564], neck, 18, 49],
  ["aortic", "vessels", [3427], below, 31, 88],
  ["ivc", "veins", [3441], below, 28, 76],
  ["svc", "veins", [3482, 3583], (p) => p.y - 1378, 18, 49],
  [
    "pulmonary",
    "vessels",
    [3019],
    (p) => (-38 - p.x - 0.48 * (p.y - 1339) - 0.35 * (p.z + 13)) / 1.16,
    13,
    34,
  ],
  ["pulmonary", "vessels", [2924], (p) => (p.x - 55 - 0.54 * (p.y - 1344) - 0.2 * (p.z + 27)) / 1.15, 15, 37],
  ["toLeft", "veins", [2925, 2933], (p) => p.x - 49, 17, 32],
  ["toLeft", "veins", [2944, 2950, 2955], (p) => p.x - 54, 14, 30],
  ["toLeft", "veins", [3020, 3040], (p) => -25 - p.x, 15, 29],
  ["pulmonary", "vessels", [2896, 2915, 2906, 2902, 2911, 2990, 2991, 2973, 2970], hilum, 23, 61],
  ["toLeft", "veins", [2930, 2937, 2936, 3034, 3030, 3069, 3032], hilum, 21, 55],
];

const vertexShader = `
  varying vec3 P,N,E;
  varying float show;
  void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    P=position-vec3(20.,1332.,22.);
    N=normalMatrix*normal;
    E=-mv.xyz;
    show=uv.x;
    gl_Position=projectionMatrix*mv;
  }
`;
const fragmentShader =
  lighting +
  `
  varying vec3 P,N,E;
  varying float show;
  uniform float wall,strength;
  #ifdef DESCENDING
  ${archLight}
  uniform vec4 outflow;
  #endif
  void main(){
    if(show<.016)discard;
    vec3 shade=illuminate(P,E,N,pigment(wall),.56,.085,0.,wall);
    #ifdef DESCENDING
    shade+=pulseLight(1.+.002*max(0.,-50.-P.y),outflow);
    #endif
    gl_FragColor=vec4(shade,strength*show);
  }
`;

// Bind only the inner end to the beating surface. Preserve the far
// attachments at rest. A single posed mesh serves rendering and picking.
function tether(g: T.BufferGeometry, span: End[3], near: number, far: number) {
  const p = g.getAttribute("position") as T.BufferAttribute;
  // Three interpolates UVs at a ray hit. Reuse that coordinate for the
  // visible weight so the shader and tap agree within a triangle.
  const clarity = new T.BufferAttribute(new Float32Array(p.count * 2), 2);
  const v = new T.Vector3(),
    moving: number[] = [],
    base: number[] = [],
    shift: number[] = [];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const gap = span(v);
    const visible = T.MathUtils.smoothstep(gap, -6, -1) * (1 - T.MathUtils.smoothstep(gap, near, far));
    clarity.setX(i, visible);
    if (!visible || v.y > 1377) continue;
    const w = 1 - T.MathUtils.smoothstep(gap, span === hilum ? 22 : 3, span === hilum ? 58 : 43);
    if (!w) continue;
    const a = v.clone().lerp(onHeart(v.clone(), 0), w);
    const d = v.clone().lerp(onHeart(v, 1), w).sub(a);
    moving.push(i);
    base.push(a.x, a.y, a.z);
    shift.push(d.x, d.y, d.z);
  }
  g.setAttribute("uv", clarity);
  g.computeBoundingBox();
  g.boundingBox!.expandByScalar(12);
  g.boundingSphere = g.boundingBox!.getBoundingSphere(new T.Sphere());
  return (beat: number) => {
    for (let i = 0, j = 0; i < moving.length; i++, j += 3)
      p.setXYZ(
        moving[i],
        base[j] + beat * shift[j],
        base[j + 1] + beat * shift[j + 1],
        base[j + 2] + beat * shift[j + 2],
      );
    if (moving.length) p.needsUpdate = true;
  };
}

export function heartLinks(body: BodyMeshes) {
  const group = new T.Group();
  const layers = branches.flatMap(([role, key, ids, span, near, far]) => {
    const source = body.get(key)!.geometry;
    return detailsFor(source)
      .filter((d) => ids.includes(Number(d.id.slice(2))))
      .map((d) => {
        const g = closeUp(source, d);
        const pose = tether(g, span, near, far);
        const tag = "surface~" + (role === "toLeft" ? pulmonaryGroup(d.id) : role);
        const wall = role === "aortic" || role === "toLeft" ? 1 : 2;
        const strength = { value: 1 };
        const mat = new T.ShaderMaterial({
          vertexShader,
          fragmentShader,
          transparent: true,
          depthWrite: true,
          uniforms: { wall: { value: wall }, strength },
        });
        if (d.id === "FJ3427") {
          mat.defines.DESCENDING = 1;
          mat.uniforms.outflow = { value: new T.Vector4(0, 0, 0, 0) };
        }
        const m = new T.Mesh(g, mat);
        m.name = d.id;
        m.renderOrder = 4;
        group.add(m);
        return { m, pose, tag, role, name: d.name, strength };
      });
  });
  let last = -1;
  return {
    group,
    update(beat: number, id = "", outflow?: T.Vector4) {
      for (const { m, pose, tag, role, strength } of layers) {
        if (last !== beat) pose(beat);
        const dim = !!id && id !== tag && id !== "surface~" + role;
        strength.value = dim ? 0.115 : id ? 1 : 0.84;
        m.material.depthWrite = !dim;
        const pulse = m.material.uniforms.outflow?.value;
        if (pulse) {
          if (!dim && outflow) pulse.copy(outflow);
          else pulse.set(0, 0, 0, 0);
        }
      }
      last = beat;
    },
    pick(ray: T.Raycaster) {
      if (!group.visible) return;
      let result: { distance: number; name: string; tag: string } | undefined;
      for (const { m, tag, name } of layers) {
        if (!ray.ray.intersectsBox(m.geometry.boundingBox!)) continue;
        // Ignore only the wispy end of the fade.
        const hit = ray.intersectObject(m, false).find((h) => (h.uv?.x ?? 0) > 0.16);
        if (hit && (!result || hit.distance < result.distance))
          result = { name, tag, distance: hit.distance };
      }
      return result;
    },
    dispose() {
      for (const { m } of layers) {
        m.geometry.dispose();
        m.material.dispose();
      }
      group.removeFromParent();
    },
  };
}
