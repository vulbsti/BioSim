import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { scatter, smallBall, spot, type Section } from "./cells";
import { v3, noise, tissue, sin, cos, pi } from "./tissue";
import type { signalState } from "./vasopressin";

export function contains(loop: T.Vector2[], x: number, y: number) {
  let yes = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const a = loop[i],
      b = loop[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) yes = !yes;
  }
  return yes;
}
export const back = (x: number, y: number) => y >= -5.55 || x > -2.6 + 0.048 * (y + 10) ** 2;
function bundle(paths: T.BufferGeometry[]) {
  const g = mergeGeometries(paths);
  for (const source of paths) source.dispose();
  return g;
}
// The outlines are from the atlas slice. The two cell populations,
// branching pattern and capillary bed are illustrated on its cut face.
// Axons and release sites are enlarged substantially relative to the gland.
export function neurohypophysis(scene: Section, brain: T.Vector2[], gland: T.Vector2[], plane: T.Plane) {
  const parts: T.Mesh[] = [];
  function clip(m: T.MeshStandardMaterial) {
    m.clippingPlanes = [plane];
    m.vertexColors = false;
    return m;
  }
  function deposits(name: string, shade: number, n: number) {
    const mat = clip(tissue(shade, "muscle", 0.51, 13, 0.084));
    const s = scatter(scene, name, smallBall(), mat, n);
    parts.push(s.mesh);
    return s;
  }
  const cells = deposits("front", 0xc85d52, 1240),
    pale = deposits("front", 0xd67c69, 640);
  const posterior = deposits("terminal", 0xb58684, 900);
  const neural = deposits("brain", 0xd7a480, 1510);
  for (let i = 0; i < 1570; i++) {
    const x = -8.5 + 9.4 * noise(i * 0.19 + 0.53),
      y = -14.22 + 12.73 * noise(i * 0.77 + 0.39),
      d = 0.061 + 0.13 * noise(i * 0.67);
    if (!contains(gland, x, y)) continue;
    if (back(x, y)) posterior.put(x, y, 0.034, d * 1.46, d * 1.62, 0.036 + 0.037 * noise(i + 0.1));
    else
      (noise(i * 0.59) < 0.27 ? pale : cells).put(
        x,
        y,
        0.036,
        d * 0.83,
        d,
        0.031 + 0.076 * noise(i * 1.08),
        x * 0.7 + y,
      );
  }
  for (let i = 0; i < 2390; i++) {
    const x = -8 + 18 * noise(i * 0.35),
      y = -1.25 + 16.3 * noise(i * 0.89),
      d = 0.08 + 0.135 * noise(i * 0.43);
    if (contains(brain, x, y)) neural.put(x, y, 0.012, d, d * 0.81, d * 0.45, x + y * 0.41);
  }
  for (const s of [cells, pale, posterior, neural]) s.end();
  const axons: T.BufferGeometry[] = [],
    processes: T.BufferGeometry[] = [],
    branches: T.BufferGeometry[] = [];
  const asCurve = (p: number[][]) =>
    new T.CatmullRomCurve3(
      p.map(([x, y, z]) => v3(x, y, z)),
      false,
      "centripetal",
    );
  function pipe(target: T.BufferGeometry[], p: number[][], r: number, n: number) {
    const curve = asCurve(p);
    target.push(new T.TubeGeometry(curve, n, r, 7));
    return curve;
  }
  const vessels: T.CatmullRomCurve3[] = [];
  // A winding return vein and irregular side channels reach each group
  // of endings. Adjacent channels share short connecting branches.
  const out = pipe(
    branches,
    [
      [0.04, -7.35, 0.136],
      [0.31, -8.45, 0.16],
      [0.52, -9.07, 0.15],
      [0.28, -10, 0.19],
      [0.37, -11.05, 0.18],
      [-0.28, -12.31, 0.19],
      [-1.8, -13.37, 0.16],
      [-3.1, -13.74, 0.12],
    ],
    0.115,
    47,
  );
  const inlet = pipe(
    branches,
    [
      [-2.37, -6.72, 0.15],
      [-2.66, -8.54, 0.19],
      [-2.24, -9.93, 0.28],
      [-2.71, -11.49, 0.16],
      [-2.02, -12.76, 0.14],
    ],
    0.078,
    35,
  );
  for (let i = 0; i < 6; i++) {
    const p = inlet.getPointAt(0.09 + i * 0.16),
      q = out.getPointAt(0.018 + i * 0.135);
    const path = [p.toArray()];
    for (let j = 1; j < 6; j++) {
      const point = p.clone().lerp(q, j / 6);
      point.x += 0.28 * (noise(i * 17 + j) - 0.5);
      point.y += 0.58 * (noise(i * 21 + j) - 0.5);
      point.z = 0.14 + 0.148 * noise(i * 0.89 + j);
      path.push(point.toArray());
    }
    path.push(q.toArray());
    const v = pipe(branches, path, 0.065 + 0.028 * noise(i + 0.13), 32);
    if (i)
      for (let j = 0; j < 3; j++) {
        const start = v.getPointAt(0.07 + j * 0.305 + noise(i + j) * 0.2),
          end = vessels[i - 1].getPointAt(0.12 + j * 0.302 + noise(i * 0.53 + j) * 0.176);
        const middle = start.clone().lerp(end, 0.53);
        middle.x += 0.21 * cos(i + j * 3);
        pipe(branches, [start.toArray(), middle.toArray(), end.toArray()], 0.033, 8);
      }
    vessels.push(v);
  }
  // Arcs of small vessels weave between the anterior cell groups.
  function branch(start: T.Vector3, angle: number, level: number, seed: number) {
    const path = [start.toArray()];
    for (let j = 1; j < 11; j++) {
      const way = angle + 0.4 * sin(j * 0.84 + seed) + 0.16 * cos(j * 3 + seed);
      const p = path[path.length - 1];
      const x = p[0] + 0.178 * cos(way),
        y = p[1] + 0.178 * sin(way);
      if (!contains(gland, x, y) || back(x + 0.035, y)) break;
      path.push([x, y, 0.11 + 0.071 * sin(j * 0.47 + seed)]);
    }
    if (path.length < 2) return;
    const c = pipe(branches, path, 0.021 + (0.034 * level) / 4, path.length * 2);
    if (level > 1 && path.length > 4) {
      branch(
        c.getPointAt(0.38 + noise(seed) * 0.47),
        angle + (noise(seed + 0.5) > 0.5 ? 1.05 : -0.98),
        level - 1,
        seed * 3,
      );
      branch(c.getPointAt(1), angle + noise(seed + 0.67) - 0.47, level - 1, seed * 2.38);
    }
  }
  for (let i = 0; i < 7; i++)
    branch(v3(-2.72, -6.63 - i * 0.948, 0.151), pi + 0.63 * cos(i * 3), 4, i + 0.663);
  const soma = deposits("axon", 0xeea963, 24),
    core = deposits("axon", 0x52313c, 24);
  const terminalMat = clip(spot(0x66dbb4, 0.24)),
    endings = scatter(scene, "terminal", smallBall(), terminalMat, 80);
  parts.push(endings.mesh);
  const cables: T.CatmullRomCurve3[] = [];
  for (let i = 0; i < 18; i++) {
    const high = i < 10;
    const a = (i + 0.5) / 18,
      seed = noise(i * 4.71 + 0.2);
    const x = high ? -3.29 + seed * 4.99 : -6.55 + seed * 3.05;
    const y = high ? 5.5 + noise(i * 6.2) * 3.42 : 1.66 + noise(i * 0.37) * 1.94;
    const andZ = 0.19 + noise(i * 0.33) * 0.17;
    const end = vessels[i % 6].getPointAt(0.06 + 0.31 * Math.floor(i / 6) + 0.21 * noise(i + 0.13));
    const start = v3(x, y, andZ);
    soma.put(x, y, andZ, 0.37, 0.48, 0.185, 0.31 * cos(i));
    core.put(x + 0.047, y + 0.09, andZ + 0.154, 0.175, 0.19, 0.076);
    for (let j = 0; j < 5; j++) {
      const phi = -0.1 + (j * pi) / 4 + i * 0.77,
        length = 1.05 + 1.43 * noise(i * 0.46 + j * 0.65 + 0.25);
      const walk = (u: number, off = 0) => [
        x + length * u * cos(phi + off),
        y + length * u * sin(phi + off),
        0.168 + 0.03 * sin(i + j),
      ];
      const path: number[][] = [start.toArray()];
      for (let k = 1; k <= 7; k++) {
        const f = walk(k / 7, 0.07 * sin(k + phi));
        if (!contains(brain, f[0], f[1])) break;
        path.push(f);
        if (k === 3) {
          const end = walk(0.85, 0.53);
          if (contains(brain, end[0], end[1])) pipe(processes, [f, walk(0.64, 0.29), end], 0.022, 6);
        }
      }
      if (path.length > 1) pipe(processes, path, 0.047, 13);
    }
    const z = 0.22 + 0.16 * seed;
    cables.push(
      pipe(
        axons,
        [
          start.toArray(),
          [x * 0.56, high ? 4.32 : 2.23, z],
          [-1.11 + 0.93 * a, 1.81 + 0.22 * sin(i), z],
          [-0.55 + 1.18 * a, 0.61, z],
          [-0.98 + 1.76 * a, -1.45, z],
          [-1.73 + 1.68 * a, -3.24, z],
          [-2.49 + 1.62 * a, -4.92, z],
          [-2.31 + 1.21 * a, -6.27, z],
          [-1.18 + 1.1 * sin(3.7 * i), (-6.32 + end.y) * 0.5, z + 0.06],
          [end.x + 0.31 * cos(i * 3.35), end.y + 0.34, 0.35],
          [end.x, end.y + 0.18, 0.34],
        ],
        0.033 + 0.027 * seed,
        90,
      ),
    );
    for (let j = -1; j <= 1; j++) {
      const wide = j === 0 ? 0.117 + 0.079 * seed : 0.066 + 0.035 * seed;
      endings.put(
        end.x + j * 0.142,
        end.y + 0.115 + 0.091 * sin(i * 2 + j),
        0.335,
        wide * 1.15,
        wide * 0.81,
        wide * 0.8,
        i,
      );
    }
  }
  soma.end();
  core.end();
  endings.end();
  const nerve = clip(tissue(0xe7ac52, "vessel", 0.41, 12, 0.03));
  const vascular = clip(tissue(0x9e2937, "vessel", 0.3, 8, 0.064));
  parts.push(
    scene.add("axon", new T.Mesh(bundle(axons), nerve)),
    scene.add("axon", new T.Mesh(bundle(processes), clip(tissue(0xe0ad79, "vessel", 0.38, 8)))),
    scene.add("blood", new T.Mesh(bundle(branches), vascular)),
  );
  const activity = clip(spot(0xffe3a2, 0.89)),
    pulse = scatter(scene, "axon", smallBall(), activity, 1512);
  const fusion = scatter(scene, "terminal", smallBall(), clip(spot(0xaaffec, 0.57)), 54);
  const streaming = scatter(scene, "blood", smallBall(), clip(spot(0xf95347, 0.12)), 58);
  parts.push(pulse.mesh, fusion.mesh, streaming.mesh);
  const o = v3();
  return {
    parts,
    update(t: number, state: ReturnType<typeof signalState>) {
      const strength = Math.sqrt(state.activity);
      terminalMat.color.set(0x96544b).lerp(new T.Color(0x2bedc6), strength);
      terminalMat.emissiveIntensity = 0.008 + 0.39 * strength;
      nerve.emissive.set(0xb46413).multiplyScalar(0.038 + state.activity * 0.6);
      vascular.color.set(0x862133).lerp(new T.Color(0xef5342), state.color);
      for (const [i, c] of cables.entries()) {
        const at = (t + i * 0.167 + noise(i + 19) * 0.13) % 1;
        if ((((i * 11) % 18) + 0.5) / 18 > state.activity) continue;
        for (let j = 0; j < 28; j++) {
          const u = at * 1.18 - j * 0.0045;
          if (u < 0 || u > 1) continue;
          c.getPointAt(u, o);
          pulse.put(o.x, o.y, o.z, 0.055 + 0.049 * (1 - j / 28));
        }
        if (at > 0.827) {
          c.getPointAt(1, o);
          const size = 0.152 + 0.065 * sin(((at - 0.827) * pi) / 0.173);
          fusion.put(o.x, o.y - 0.05, o.z, size, size * 0.9, size * 0.88);
        }
      }
      for (const [i, c] of vessels.entries()) {
        for (let j = 0; j < 7; j++) {
          c.getPointAt((t * 0.92 + j / 7 + i * 0.16) % 1, o);
          streaming.put(o.x, o.y, o.z + 0.064, 0.099, 0.047, 0.038, 0.17 * sin(j));
        }
      }
      pulse.end();
      fusion.end();
      streaming.end();
    },
  };
}
