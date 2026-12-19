import * as T from "three";
import { cellGeometry } from "./micro";
import { diorama, sin, cos, pi, noise, tissue, sheet, type InteriorScene } from "./tissue";
import { calfPhase } from "./calf";
import { smooth, wrap } from "./walking";

// A transverse cut through a representative calf sinus. The cross-section
// occupies an independent scale. Red cells are enlarged again for visibility.
export const sinusWindow = [
  { kind: "sinus", key: "sinus", point: [-92, 342, -75], scale: 125, posed: true },
] as const;

function fascicles() {
  const mat = tissue(0xffffff, "muscle", 0.51, 1.4, 0.19);
  const before = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "calf-section";
  mat.onBeforeCompile = (s, r) => {
    before.call(mat, s, r);
    s.fragmentShader = s.fragmentShader
      .replace(
        "void main() {",
        `
 vec2 strands(vec2 p){
 vec2 box=floor(p),x=fract(p);
 float first=6.,second=6.;
 for(int i=-1;i<=1;++i) for(int j=-1;j<=1;++j){
 vec2 o=vec2(float(i),float(j));vec2 a=box+o;
 vec2 q=vec2(hashPatch(vec3(a,3.)),hashPatch(vec3(a,7.)));
 vec2 delta=o+.17+.66*q-x;
 float d=dot(delta,delta);
 second=min(second,max(d,first));
 first=min(first,d);
 }
 return vec2(sqrt(second)-sqrt(first),first);
 }
 void main() {`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `
 vec2 ref=posLocal.xy+2.5*vec2(medium,pores);
 vec2 bundle=strands(ref*.104);
 vec2 fibre=strands(ref*.72);
 float edge=1.-smoothstep(.005,.12,bundle.x);
 diffuseColor.rgb*=.85+.25*speck;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.46,.39),.62*edge+.22*(1.-smoothstep(0.,.15,fibre.x)));
 #include <roughnessmap_fragment>`,
      );
  };
  return mat;
}
export function sinusSection(): InteriorScene {
  const d = diorama();
  const rings = 112,
    depth = 60;
  const bore = sheet(36, rings),
    wall = sheet(12, rings),
    flesh = sheet(23, rings),
    outside = sheet(28, rings);
  // Use matching rings all the way round the cut specimen. The distal
  // section repeats the same cut across the lumen and surrounding muscle.
  const cuff = tissue(0xffffff, "edge", 0.39, 1.8, 0.25),
    bundle = fascicles();
  for (const [name, g, mat] of [
    ["lining", wall.g, cuff],
    ["muscle", flesh.g, bundle],
  ] as const) {
    const rear = d.add(name, new T.Mesh(g, mat));
    rear.position.z = -depth;
    rear.scale.z = -1;
  }
  d.add("muscle", new T.Mesh(outside.g, tissue(0xffffff, "muscle", 0.48, 0.66, 0.14)));
  d.add("lining", new T.Mesh(bore.g, tissue(0xffffff, "edge", 0.43, 1.36, 0.07)));
  d.add("lining", new T.Mesh(wall.g, cuff));
  d.add("muscle", new T.Mesh(flesh.g, bundle));
  const veil = sheet(1, rings);
  d.add(
    "blood",
    new T.Mesh(
      veil.g,
      new T.MeshBasicMaterial({
        color: 0x35061c,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    ),
  );
  const red = cellGeometry(),
    tone = new T.MeshStandardMaterial({ color: 0xb80b28, roughness: 0.31, side: T.DoubleSide });
  const cells = d.add("blood", new T.InstancedMesh(red, tone, 42));
  const obj = new T.Object3D();
  let old = -1;
  const wave = (x: number, opening: number) => 2.6 * (1 - opening) * sin(0.12 * x + 0.63);
  function profile(open: number, standing: boolean) {
    const x = standing ? 39 : 36.5 - 2 * open;
    const y = standing ? 33 : 1.5 + 15.7 * open;
    const deform = standing ? 1 : open;
    for (let j = 0; j <= rings; j++) {
      const a = (2 * pi * j) / rings,
        c = cos(a),
        s = sin(a);
      const rough = 0.7 * sin(a * 8) + 0.38 * cos(3 * a) + 0.35 * sin(15 * a);
      const lip = rough * (1 - 0.4 * deform);
      const px = (x + lip) * c;
      const py = y * s * (1 + 0.08 * rough) + wave(px, deform);
      const thickness = 6.2 + 0.55 * sin(5 * a) + 0.48 * cos(12 * a);
      const flat = 1 - deform;
      const wallX = px + (thickness + 0.5 * lip) * c;
      const wallY = py + (thickness + 1.1 * flat) * s;
      for (let i = 0; i <= bore.rows; i++) {
        const k = i * (rings + 1) + j,
          u = i / bore.rows;
        const curve = sin(u * pi) * cos(4 * a + u * 6);
        const shadow =
          (0.24 + 0.73 * Math.pow(2 * u - 1, 2)) * (0.91 + 0.08 * sin(a * 18 - u * 2) + 0.036 * sin(52 * a));
        bore.points.setXYZ(k, px + curve, py + 0.6 * curve, -depth * u);
        bore.color.setXYZ(k, 0.5 * shadow, 0.048 * shadow, 0.058 * shadow);
      }
      veil.points.setXYZ(j, 0, 0, -depth * 0.5);
      veil.points.setXYZ(rings + 1 + j, px + cos(4 * a + 3), py + 0.6 * cos(4 * a + 3), -depth * 0.5);
      const radius = 69 + 3 * rough + 3 * sin(4 * a);
      for (let i = 0; i <= outside.rows; i++) {
        const k = i * (rings + 1) + j,
          u = i / outside.rows;
        const rolling = a + 0.04 * sin(pi * u);
        const rad = radius + sin(pi * u) * (2 + 2.65 * cos(6 * a + u) + 0.81 * cos(45 * a + 3 * u));
        const shine = 0.51 + 0.25 * cos(21 * a + u) + 0.2 * sin(9 * a + 2 * u) + 0.09 * sin(68 * a + u);
        outside.points.setXYZ(k, rad * cos(rolling), rad * sin(rolling), -0.9 - (depth - 1.8) * u);
        outside.color.setXYZ(k, 0.28 + 0.3 * shine, 0.02 + 0.109 * shine, 0.022 + 0.08 * shine);
      }
      for (let i = 0; i <= wall.rows; i++) {
        const k = i * (rings + 1) + j,
          u = i / wall.rows;
        const fold = 0.84 * sin(pi * u) + 0.29 * rough * sin(3 * pi * u);
        const back = 0.11 + 0.89 * smooth(0, 0.13, u);
        wall.points.setXYZ(k, px + (wallX - px) * u, py + (wallY - py) * u, fold);
        const lamina = 0.64 + 0.11 * sin(25 * u + 0.9 * rough) + 0.072 * cos(56 * a + 2 * u);
        wall.color.setXYZ(
          k,
          back * (lamina + 0.13 * u),
          back * (0.17 + 0.24 * u) * lamina,
          back * (0.19 + 0.19 * u) * lamina,
        );
      }
      for (let i = 0; i <= flesh.rows; i++) {
        const k = i * (rings + 1) + j,
          u = i / flesh.rows;
        const shade = 0.78 + 0.12 * sin(11 * a + u * 4) + 0.1 * cos(23 * a - 5 * u);
        flesh.points.setXYZ(
          k,
          wallX * (1 - u) + radius * c * u,
          wallY * (1 - u) + radius * s * u,
          2.4 * sin(pi * u) * cos(6 * a + u * 4) + sin(pi * u) * rough - 0.9 * smooth(0.88, 1, u),
        );
        flesh.color.setXYZ(k, 0.465 * shade, 0.055 * shade, 0.053 * shade);
      }
    }
    bore.finish();
    wall.finish();
    flesh.finish();
    outside.finish();
    veil.finish();
  }
  function blood(open: number, still: boolean, at: number) {
    // One smooth displacement pulse per stride. While closed there is no
    // resolved lumen for enlarged cells. Only the ejection interval moves them.
    const progress = still ? 0.5 : smooth(0.34, 0.57, at);
    const room = still ? 1 : smooth(0.12, 0.79, open);
    const height = still ? 24 : Math.max(1, 13 * open);
    const k = still ? 1 : 0.87;
    for (let i = 0; i < 42; i++) {
      const layer = Math.floor(i / 7),
        col = i % 7;
      const z = wrap(layer / 6 + 0.062 * noise(i * 6) - progress);
      const a = layer * 2.39996 + (col * pi) / 3 + noise(i) * 0.38 + 0.21 * sin(z * 6.28 + i);
      const radius = col === 6 ? 0.15 : 0.65 + 0.24 * noise(i + 14);
      const x = 30 * radius * cos(a);
      const y = height * radius * sin(a) + wave(x, still ? 1 : open);
      const r = k * (6.6 + 2 * noise(i + 1)) * room * smooth(0, 0.105, z) * smooth(0, 0.11, 1 - z);
      obj.position.set(x, y, -depth * z);
      obj.scale.set(r, r, r);
      obj.rotation.set(1.14 + cos(3 * i + z * 6) * 0.9, sin(i + z * 7) * 0.67, i * 1.71 + z * 0.8);
      obj.updateMatrix();
      cells.setMatrixAt(i, obj.matrix);
    }
    cells.visible = room > 0;
    cells.instanceMatrix.needsUpdate = true;
  }
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(f, _, _breath, target, _opening, t = 0, _delayed, study) {
      const pace = study?.pace ?? 4,
        still = f.exercise <= 0;
      const phase = calfPhase(pace, t, !still);
      const x = still ? 2 : phase.open;
      if (x !== old) {
        profile(phase.open, still);
        old = x;
      }
      blood(phase.open, still, wrap(t));
      d.focus(target);
    },
  };
}
