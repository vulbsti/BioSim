import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Frame } from "./model";

// Enlarged cutaway. Distances, cell spacing and particle counts are for
// legibility. The frame supplies ventilation, O2 transfer, flow and use.
const pi = Math.PI;
const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
function curve(points: T.Vector3[]) {
  return new T.CatmullRomCurve3(points, false, "centripetal");
}

// Irregular air pockets share a fine vascular web. The web and the exposed
// sheets sample the same surface so both move together through inspiration.
function pocket(t: number, a: number, r: number, seed: number) {
  const x = Math.cos(t) * Math.sin(a),
    y = Math.sin(t) * Math.sin(a),
    z = Math.cos(a);
  const bump =
    0.045 * Math.sin(6 * x - 1.4 * y + seed) * Math.cos(5 * z + y) +
    0.051 * Math.sin(3 * y + 4 * z + seed) +
    0.027 * Math.sin(8 * y + 1.3 * x) * Math.sin(7 * z + 0.6 * seed);
  const radius = r * (1 + bump);
  return point(x * radius * (1 + 0.03 * y), y * radius * (0.96 + 0.035 * z), z * radius);
}
export function pocketGeometry(r: number, seed: number, cut = 0) {
  const g = new T.SphereGeometry(r, 104, 68, 0, pi * 2, cut, pi - cut);
  const pos = g.getAttribute("position"),
    uv = g.getAttribute("uv");
  for (let j = 0; j < pos.count; j++) {
    const t = pi * 2 * uv.getX(j),
      a = pi - uv.getY(j) * (pi - cut);
    const p = pocket(t, a, r, seed);
    pos.setXYZ(j, p.x, p.y, p.z);
  }
  g.computeVertexNormals();
  return g;
}
export function web(r: number, seed: number, cut = 0) {
  const pieces: T.BufferGeometry[] = [];
  // Stagger junctions. Bias the web toward the exposed half.
  const count = seed === 0 ? 25 : 18;
  const rows = seed === 0 ? 10 : 9;
  const d = (2 * pi) / count;
  function path(i: number, j: number) {
    const t = d * (i + (j % 2) * 0.47 + 0.21 * Math.sin(i * d * 6 + j * 7 + seed));
    const a = cut + 0.06 + ((j + 0.28 * Math.cos(t * 7 + seed + j * 13)) * (2.53 - cut)) / rows;
    return [t, a];
  }
  function add(a: number[], b: number[], w: number) {
    const line = Array.from({ length: 7 }, (_, k) => {
      const u = k / 6;
      const wave = Math.sin(u * pi) * 0.032;
      return pocket(
        T.MathUtils.lerp(a[0], b[0], u) + wave * Math.cos(seed + 9 * b[0]),
        T.MathUtils.lerp(a[1], b[1], u) + wave * Math.sin(seed + 12 * a[1] + 3 * a[0]),
        r + w * 0.26,
        seed,
      );
    });
    pieces.push(new T.TubeGeometry(curve(line), 7, w, 5));
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const a = path(i, j),
        n = Math.sin(i * 22 + j * 78 + seed);
      const w = r * (0.011 + 0.003 * n);
      if (n < 0.9) add(a, path(i + 1, j), w);
      if (n > -0.8) add(a, path(i, j + 1), w * 0.96);
    }
  const result = mergeGeometries(pieces);
  pieces.forEach((g) => g.dispose());
  return result;
}
// A cell represents a moving sample of blood. Cyan pairs show its oxygen
// content on a common scale. The tint describes how full the carriers are.
// Cell number and cell shape do not follow a hemoglobin result.
export function bloodLoad(f: Frame, muscle: boolean, t: number) {
  const u = T.MathUtils.smoothstep(t, 0.22, 0.78);
  // Enter the capillary at the same current arterial sample as Exchange.
  // Deliver separately compares the volume-weighted interval samples.
  const content = muscle
    ? T.MathUtils.lerp(f.content, f.muscleOutlet, u)
    : T.MathUtils.lerp(f.venousContent, f.content, u);
  return {
    content,
    tint: T.MathUtils.clamp(content / f.capacity, 0, 1),
    pairs: Math.min(5, Math.round((4 * content) / 201)),
  };
}
export function cellGeometry() {
  const path: T.Vector2[] = [];
  for (let j = 0; j <= 40; j++) {
    const t = (pi * j) / 40,
      s = Math.sin(t);
    path.push(new T.Vector2(0.48 * s, 0.48 * Math.cos(t) * (0.24 + 0.72 * s * s)));
  }
  return new T.LatheGeometry(path, 48);
}
