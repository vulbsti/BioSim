import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Section } from "./cells";
import { v3, sin, cos, pi, noise, sheet, tissue } from "./tissue";
import { fibreAxis } from "./striatedSample";

// Representative pieces of the network seen in a longitudinal cut.
// Columns track Z discs. The transverse runs bend between myofibrils.
// Short side arms follow a cleft. Leave the storage examples clear.
const runs = [
  [5, 3, 2.55, -1],
  [11, 3.15, 2.06, 1],
  [7, 6.55, 2.08, 1],
  [3, 6.4, 2.9, -1],
  [13, 7.2, 2.65, 1],
  [9, 2.14, 1.76, 0],
  [2, 1.34, 1.72, 1],
  [14, 1.44, 1.62, -1],
  [1, 5.22, 2.48, 0],
  [15, 5.8, 1.84, -1],
  [10, 7.28, 2.82, -1],
  [4, 1.76, 1.97, 0],
  [6, 1.08, 1.42, 0],
  [6, 7.75, 1.8, 0],
  [8, 7.96, 1.66, 0],
  [12, 1.86, 1.56, 0],
  [4, 7.53, 1.35, 1],
  [10, 0.65, 1.12, 0],
  [9, 4.92, 1.96, -1],
  [7, 3.33, 1.63, 0],
  [12, 6.1, 1.29, 0],
  [1, 8.1, 1.45, 0],
  [15, 2.43, 1.56, 0],
  [14, 8.32, 1.03, 0],
] as const;
export function powerSite(target: string) {
  const m = /^mito-([1-9]\d?)$/.exec(target);
  return m && Number(m[1]) <= runs.length ? Number(m[1]) : 0;
}

type Rail = (t: number) => T.Vector3;
// The near side is cut away. The rim, matrix and alternating folds
// are actual surfaces so the opening is still readable when turned.
function segment(parts: T.BufferGeometry[], line: Rail, width: number, seed: number, n: number) {
  const radius = (u: number) =>
    width *
    Math.pow(Math.max(0, sin(pi * u)), 0.35) *
    (0.93 + 0.13 * sin(11 * u + seed) + 0.075 * sin(19 * u + seed * 3));
  const edge = (u: number, d: number, z: number) => {
    const p = line(u);
    const dir = line(u + 0.001).sub(line(u - 0.001));
    const scale = radius(u) / Math.max(0.0001, Math.hypot(dir.x, dir.y));
    return p.add(v3(-dir.y * d * scale, dir.x * d * scale, radius(u) * z));
  };
  function patch(
    length: number,
    across: number,
    at: (u: number, v: number) => [T.Vector3, number, number, number],
  ) {
    const s = sheet(length, across);
    for (let i = 0; i <= length; i++)
      for (let j = 0; j <= across; j++) {
        const [p, r, g, b] = at(i / length, j / across);
        const k = i * (across + 1) + j;
        s.points.setXYZ(k, p.x, p.y, p.z);
        s.color.setXYZ(k, r, g, b);
      }
    s.finish();
    parts.push(s.g);
  }
  patch(28, 16, (u, v) => {
    const a = 1.12 + v * (2 * pi - 2.24);
    const c = 0.48 + 0.2 * cos(a) + 0.04 * sin(28 * u + seed);
    return [edge(u, sin(a), cos(a)), c, c * 0.23, c * 0.15];
  });
  for (const side of [-1, 1]) {
    patch(28, 5, (u, v) => {
      const a = pi * v;
      const c = 0.75 + 0.23 * sin(a);
      return [edge(u, side * (0.85 + 0.127 * cos(a)), 0.408 + 0.092 * sin(a)), c, c * 0.5, c * 0.22];
    });
  }
  for (let j = 0; j < n; j++) {
    const side = j % 2 === 0 ? 1 : -1;
    const t = (j + 1) / (n + 1),
      k = seed + j * 37;
    const amount = 1.08 + 0.48 * noise(k);
    patch(8, 6, (u, v) => {
      const a = v * pi;
      const r = t + (0.16 * cos(a) + u * 0.22 * cos(k) + 0.087 * sin(5 * u + k)) / n;
      const c = 0.5 + 0.5 * sin(a) * (0.56 + 0.44 * u);
      return [
        edge(r, side * (0.83 - amount * u), 0.06 + 0.32 * sin(a) + 0.09 * sin(k + 5 * u)),
        c,
        c * 0.41,
        c * 0.15,
      ];
    });
  }
}
export function muscleNetwork(scene: Section, surface: (x: number) => number, pickable: boolean) {
  const points = runs.map(([column, row, span, arm], index) => {
    const parts: T.BufferGeometry[] = [];
    const line = (t: number) => {
      const p = fibreAxis(surface, column, row + span * (t - 0.5));
      return v3(
        p.x + 0.76 * sin(6 * t + index) + 0.29 * cos(11 * t + index * 0.65),
        p.y,
        6.32 + 0.74 * p.z + 0.38 * sin(5 * t + index),
      );
    };
    const width = 1.58 + 0.6 * noise(index * 56 + 31);
    segment(parts, line, width, index, Math.round(3.3 * span));
    if (arm) {
      const start = line(0.3 + 0.38 * noise(49 * index + 1));
      const end = fibreAxis(surface, column + (0.43 + 0.38 * noise(71 * index)) * arm, Math.floor(row) + 0.5);
      segment(
        parts,
        (t) =>
          v3(
            start.x + (end.x - start.x) * t,
            start.y + (end.y - start.y) * t + 1.54 * cos(index * 2.79) * sin(pi * t),
            start.z - 0.48 * sin(4 * t),
          ),
        width * 0.71,
        index + 11,
        5,
      );
    }
    const paint = tissue(0xffbb87, "edge", 0.4, 2.34, 0.12);
    const mesh = scene.add(
      pickable ? "mito-" + (index + 1) : "tissue",
      new T.Mesh(mergeGeometries(parts), paint),
    );
    for (const g of parts) g.dispose();
    const point = line(0.5);
    mesh.userData.energySite = index + 1;
    return point;
  });
  scene.group.userData.powerSites = points;
}
