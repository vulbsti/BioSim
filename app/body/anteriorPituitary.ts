import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type Section, scatter, spot, smallBall } from "./cells";
import { contains, back } from "./neurohypophysis";
import { tissue, noise, sin, cos, v3 } from "./tissue";

type Path = number[][];
// Enlarged short portal vessels on the pituitary cut. x increases
// toward the back of the head. These are not part of the arterial tree.
export const portalPaths: Path[] = [
  [
    [-3.95, -0.27],
    [-3.4, -0.73],
    [-2.86, -0.42],
    [-2.53, -0.91],
    [-1.5, -1.28],
    [-1.12, -1.64],
    [-1.63, -2.81],
    [-2.18, -4.36],
    [-3.36, -5.83],
  ],
  [
    [-0.02, -0.38],
    [-0.33, -0.7],
    [-1.18, -0.51],
    [-1.52, -0.95],
    [-1.09, -1.25],
    [-1.12, -1.64],
    [-0.86, -3.1],
    [-1.35, -4.6],
    [-2.79, -6.36],
    [-3.36, -5.83],
  ],
];
export function thyrotropes(d: Section, brain: T.Vector2[], gland: T.Vector2[], plane: T.Plane) {
  const parts: T.Mesh[] = [];
  function clip(m: T.MeshStandardMaterial) {
    m.clippingPlanes = [plane];
    return m;
  }
  const source = clip(spot(0xc49ff9, 0.31)),
    posterior = clip(tissue(0xac7974, "vessel", 0.47, 3.77, 0.009));
  function cells(id: string, m: T.MeshStandardMaterial, n: number) {
    const batch = scatter(d, id, smallBall(), m, n);
    parts.push(batch.mesh);
    return batch;
  }
  const hormones = cells("signal", source, 180);
  const pink = cells("front", clip(tissue(0xc65c57, "vessel", 0.38, 5, 0.022)), 1030);
  const backCells = cells("rear", posterior, 920);
  const neurons = cells("brain", clip(spot(0xc99676, 0.12)), 1760);
  for (let i = 0; i < 2200; i++) {
    const x = -8.57 + 9.45 * noise(i * 9 + 0.34),
      y = -14.37 + 13.3 * noise(i * 13 + 0.67);
    if (!contains(gland, x, y)) continue;
    const behind = back(x, y);
    const zone = behind ? backCells : noise(i * 11 + 0.33) < 0.104 ? hormones : pink;
    const s = 0.081 + 0.13 * noise(i * 3);
    zone.put(x, y, 0.056, s * (behind ? 1.15 : 0.81), s, 0.058 + 0.053 * noise(i + 0.22), i * 0.69);
  }
  for (let j = 0; j < 2460; j++) {
    const x = -8.32 + 18.2 * noise(j * 10),
      y = -2.18 + 17.27 * noise(j * 9 + 0.57);
    if (!contains(brain, x, y)) continue;
    const r = 0.132 + 0.11 * noise(j * 7 + 0.91);
    neurons.put(x, y, 0.024, r, r * 0.87, r * 0.38, j * 3.71);
  }
  for (const s of [hormones, pink, backCells, neurons]) s.end();
  function tubes(name: string, lines: Path[], r: number, shade: T.MeshStandardMaterial, z: number) {
    const gs = lines.map((line, i) => {
      const path = new T.CatmullRomCurve3(line.map(([x, y], j) => v3(x, y, z + 0.017 * sin(j * 3 + i))));
      return new T.TubeGeometry(path, Math.max(25, line.length * 7), r, 9);
    });
    const g = mergeGeometries(gs);
    for (const item of gs) item.dispose();
    const tube = d.add(name, new T.Mesh(g, clip(shade)));
    parts.push(tube);
  }
  const branching: Path[] = [],
    plexus: Path[] = [];
  // Small cell processes approach the upper capillary bed. This leg
  // conveys TRH. No model of TRH concentration or neural firing.
  const neural = clip(tissue(0xffc07d, "fluid", 0.29, 3.8, 0.013));
  const bodies = cells("trh", neural, 90);
  for (let i = 0; i < 19; i++) {
    const x = -2.88 + noise(i * 2) * 6.47,
      y = 4.03 + noise(i + 4) * 3.61;
    const tx = -0.29 - noise(7 * i + 3) * 3.1,
      ty = -0.32 - 0.35 * noise(i * 7 + 5);
    bodies.put(x, y, 0.23, 0.137, 0.24, 0.104, -0.14 + i * 0.38);
    bodies.put(tx, ty, 0.225, 0.096, 0.12, 0.09, 0.29);
    branching.push([
      [x, y],
      [x + 0.25 * sin(i), y - 0.66],
      [x * 0.71 - 0.63, 3.14 + noise(i + 0.53)],
      [tx + 0.18 * cos(i), 1.6],
      [tx - 0.21 * sin(i), 0.59],
      [tx, ty],
    ]);
    for (let j = 0; j < 2; j++)
      branching.push([
        [x, y],
        [x - 0.4 + j * 0.64, y + 0.48],
        [x - 0.65 + 0.86 * j + 0.46 * noise(i), y + 0.78 + 0.21 * j],
      ]);
  }
  bodies.end();
  tubes("trh", branching, 0.034, neural, 0.21);
  const short = tissue(0xba3a34, "vessel", 0.32, 4, 0.012);
  const pass = { value: 0 },
    focus = { value: 0 };
  const prior = short.onBeforeCompile;
  short.customProgramCacheKey = () => "pituitary-portal-flow";
  short.onBeforeCompile = (s, r) => {
    prior.call(short, s, r);
    s.uniforms.passTime = pass;
    s.uniforms.high = focus;
    s.fragmentShader =
      "uniform float passTime,high;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
     float onset=.5+.5*cos(surfaceUV.x*11.7-passTime*30.4);
     totalEmissiveRadiance+=vec3(.82,.2,.025)*(.03+.79*high+onset*onset*.49);
     #include <roughnessmap_fragment>`,
      );
  };
  tubes("portal", portalPaths, 0.125, short, 0.32);
  const trunk = [
    [-3.36, -5.83],
    [-4.47, -6.64],
    [-4.27, -7.41],
    [-5.35, -8.58],
    [-5.04, -9.18],
    [-5.26, -10.33],
    [-4.36, -11.62],
    [-4.81, -12.32],
    [-4.29, -13.17],
    [-3.55, -13.81],
  ];
  plexus.push(
    [
      trunk[1],
      [-5.56, -5.93],
      [-6.31, -6.28],
      [-6.29, -7.43],
      [-6.91, -8.02],
      [-7.73, -8.73],
      [-7.5, -9.22],
      [-6.71, -9.32],
      trunk[4],
    ],
    [trunk[1], [-5.27, -7.01], [-5.39, -7.74], [-6.29, -7.43], [-6.06, -8.34], trunk[3]],
    [trunk[2], [-3.75, -7.69], [-2.71, -7.5], [-2.69, -8.67], [-3.07, -9.04], [-4.3, -8.76], trunk[4]],
    [
      [-6.91, -8.02],
      [-7.13, -7.01],
      [-6.88, -6.97],
      [-6.29, -7.43],
    ],
    [
      trunk[4],
      [-5.81, -9],
      [-6.11, -9.21],
      [-6.71, -9.32],
      [-7.33, -10.09],
      [-6.58, -11.02],
      [-6.66, -12.35],
      [-5.51, -13.02],
      trunk[8],
    ],
    [
      [-6.71, -9.32],
      [-6.75, -9.98],
      [-6.02, -10.36],
      trunk[5],
      [-4.3, -9.72],
      [-3.07, -9.04],
      [-2.58, -9.41],
      [-2.6, -10.52],
      [-3.94, -11.02],
      trunk[6],
    ],
    [trunk[5], [-5.65, -11.14], [-6.58, -11.02], [-5.98, -11.88], [-5.4, -11.94], trunk[7]],
    [[-3.94, -11.02], [-3.07, -11.32], [-2.63, -11.99], [-3.7, -12.33], trunk[7]],
    [[-2.63, -11.99], [-2.42, -12.62], [-2.91, -13.03], trunk[9]],
  );
  const veins = tissue(0xaa2938, "vessel", 0.32, 5, 0.013);
  tubes("signal", plexus, 0.053, veins, 0.215);
  tubes("signal", [trunk], 0.09, veins, 0.193);
  return {
    parts,
    update: (tsh: number, t: number, selected: string) => {
      pass.value = t;
      focus.value = selected === "portal" ? 1 : 0;
      const power = 0.33 + Math.min(1.25, (tsh - 0.6) * 0.58);
      source.emissiveIntensity = power * 0.59;
      source.color.set(0x8c4eb3).lerp(new T.Color(0xc48fff), Math.min(1, power * 0.55));
      veins.emissive.setRGB(0.093, 0.03, 0.329).multiplyScalar(Math.max(0.05, tsh - 0.8));
    },
  };
}
