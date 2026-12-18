import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { refine } from "../pulse/refine";
import { type BodyMeshes } from "./anatomy";
import { diorama, tissue, v3, sin, cos, noise, type InteriorScene } from "./tissue";
import { scatter, type Section } from "./cells";
import { border, trabeculae } from "./trabeculae";
import { contour, incision, section } from "./incision";
import { movingBed, tube } from "./smallVessels";

// Local mm, head end on the left. The long axis aligns the plane with
// the face of the sternum. Keep the source surface and layer untouched.
export function sternumFrame(source: T.BufferGeometry) {
  const g = refine(source, 0),
    idx = g.index!.array;
  // The FJ3178 reference contains two clusters of back-to-back faces.
  // Fuse only these sub-millimetre creases in the welded section copy.
  // This restores two incident faces per edge at the moving cut.
  const remap = new Map([
    [106, 107],
    [108, 107],
    [288, 289],
    [281, 289],
    [290, 289],
    [291, 289],
  ]);
  const triangles: number[] = [];
  for (let k = 0; k < idx.length; k += 3) {
    const a = remap.get(idx[k]) ?? idx[k],
      b = remap.get(idx[k + 1]) ?? idx[k + 1],
      c = remap.get(idx[k + 2]) ?? idx[k + 2];
    if (a !== b && b !== c && a !== c) triangles.push(a, b, c);
  }
  g.setIndex(triangles);
  const model = refine(g, 1)
    .translate(0, -1313, -90)
    .rotateX(0.334)
    .rotateZ(Math.PI / 2);
  g.dispose();
  return model;
}

function marrowMaterial() {
  const m = tissue(0x962e3f, "vessel", 0.42, 2.9, 0.058),
    base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "marrow-bed";
  m.onBeforeCompile = (shader, renderer) => {
    base.call(m, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
       float arc=tissueField(q*.59+pores*.36+medium*.19);
       float granules=smoothstep(.54,.78,tissueField(1.4*q+vec3(.34*medium)));
       diffuseColor.rgb*=.55+.59*medium+.27*pores;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.086,.019,.046),.74*(1.-smoothstep(.012,.067,abs(arc-.42))));
       diffuseColor.rgb+=vec3(.22,.063,.065)*granules+.36*vec3(.27,.13,.036)*smoothstep(.6,.85,arc);
       #include <roughnessmap_fragment>
    `,
    );
  };
  return m;
}

function channels(scene: Section, dist: ReturnType<typeof border>, plane: T.Plane) {
  const supply = { value: 0 },
    returning = { value: 0 };
  const decorations: T.Mesh[] = [];
  for (const venous of [false, true]) {
    const parts: T.BufferGeometry[] = [];
    const paint = movingBed(venous, venous ? returning : supply);
    paint.clippingPlanes = [plane];
    // Centred on a representative entry in the section. Each small
    // branch inherits phase from its junction with the parent.
    for (const direction of [-1, 1]) {
      const trunk = new T.CatmullRomCurve3(
        Array.from({ length: 20 }, (_, i) => {
          const x = -6 + direction * i * 2.19;
          const y = (venous ? -1 : 1) * (1.62 + 0.94 * sin(x * 0.12) + 0.58 * cos(i * 1.1));
          return v3(x, y, 0.49 + 0.22 * cos(0.61 * x));
        }),
      );
      tube(parts, trunk, venous ? 0.71 : 0.54, 0.19);
      for (let j = 0; j < 15; j++) {
        const u = (j + 0.24) / 15,
          start = trunk.getPointAt(u),
          len = trunk.getLength() * u;
        const a = (venous ? -1 : 1) * (0.74 + noise(j + 8.9) * 1.65);
        const t = 4 + 10 * noise(j + 13.17);
        const path = [start];
        for (let k = 1; k <= t; k++) {
          const p = v3(
            start.x + k * cos(a) + 0.65 * sin(k + j * 1.75),
            start.y + k * sin(a) + 0.35 * cos(k + j),
            0.4 + 0.3 * sin(k * 0.9),
          );
          if (dist(p.x, p.y) < 1.75) break;
          path.push(p);
        }
        if (path.length < 3) continue;
        const branch = new T.CatmullRomCurve3(path);
        tube(parts, branch, venous ? 0.37 : 0.28, 0.11, len);
        for (let k = 2; k < path.length; k += 3) {
          const end = path[k].clone().add(v3(3.7 * sin(k * 1.8 + j), 2.5 * cos(j + 0.56 * k), -0.08));
          if (dist(end.x, end.y) < 1.73) continue;
          tube(
            parts,
            new T.CatmullRomCurve3([
              path[k],
              path[k]
                .clone()
                .lerp(end, 0.4)
                .add(v3(0.4, 0.48, 0)),
              end,
            ]),
            0.17,
            0.055,
            len + k,
          );
        }
      }
    }
    decorations.push(scene.add(venous ? "sinus" : "supply", new T.Mesh(mergeGeometries(parts), paint)));
    parts.forEach((p) => p.dispose());
  }
  return {
    decorations,
    update(beat: number) {
      supply.value = beat;
      returning.value = beat * 0.41;
    },
  };
}

export function sternumScene(meshes?: BodyMeshes): InteriorScene {
  const scene = diorama(),
    source = meshes!.structures.get("FJ3178")!;
  const g = sternumFrame(source),
    cut = new T.Plane(v3(-1, 0, 0), -62);
  const ivory = tissue(0xd0be9d, "vessel", 0.58, 2.32, 0.091);
  const shell = scene.add("cortex", new T.Mesh(g, ivory));
  const edge = scene.add(
    "cortex",
    new T.Mesh(new T.BufferGeometry(), tissue(0xd9c59e, "vessel", 0.56, 3, 0.067)),
  );
  const slide = incision(shell, edge, cut);
  const loops = contour(g, "z", 0),
    dist = border(loops[0]);
  const red = marrowMaterial();
  red.clippingPlanes = [cut];
  const bed = scene.add("marrow", new T.Mesh(section(loops), red));
  const bone = tissue(0xe4caa2, "vessel", 0.49, 3, 0.037);
  bone.clippingPlanes = [cut];
  const beams = scene.add("struts", new T.Mesh(trabeculae(dist), bone));
  const amber = tissue(0xde943e, "vessel", 0.37, 6, 0.008);
  amber.clippingPlanes = [cut];
  const clusters = scatter(scene, "fat", new T.SphereGeometry(1, 10, 8), amber, 1200);
  for (let k = 0; k < 256; k++) {
    const x = noise(k + 0.12) * 105 - 52,
      y = noise(k + 0.45) * 41 - 20;
    if (dist(x, y) < 2 || Math.abs(y) < 2.4) continue;
    const size = 0.23 + 0.31 * noise(k + 0.78);
    for (let i = 0; i < 5; i++) {
      const q = size * (0.61 + noise(i + k + 0.3) * 0.38);
      clusters.put(
        x + size * 0.93 * cos(i * 2.51),
        y + size * sin(i * 2.51),
        0.11 + 0.17 * noise(i + k),
        q,
        q * 0.9,
        q * 0.74,
      );
    }
  }
  clusters.end();
  const flow = channels(scene, dist, cut);
  const surfaces = [shell, edge, bed, beams, clusters.mesh, ...flow.decorations];
  let beat = 0;
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick(ray) {
      const hit = ray.intersectObjects(surfaces, false).find(({ object, point: p }) => {
        if (!object.visible) return false;
        if (object === shell) return p.x >= cut.constant || p.z <= 0;
        if (object === edge) return p.z >= 0;
        return p.x <= cut.constant;
      });
      return hit?.object.name;
    },
    update(f, dt, _breath, target, open) {
      slide(open);
      beat = (beat + (dt * f.heartRate) / 60) % 100;
      flow.update(beat);
      scene.focus(target);
    },
  };
}
