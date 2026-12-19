import * as T from "three";
import { earMesh } from "./ear";
import { v3, bump, smooth } from "./tissue";

// Landmarks picked at the centres of sections of OpenEar ZETA (mm).
// Each path begins in the wider ampullary end. The two vertical
// limbs join before returning to the vestibule.
const loop = (points: number[][]) => new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
export const canals = {
  lateral: loop([
    [1.89, 3.43, -2.62],
    [1, 3.86, -1.81],
    [0.5, 4.06, -1.71],
    [0, 4.29, -1.59],
    [-1, 4.6, -1.66],
    [-2, 4.42, -2.25],
    [-2.6, 4, -2.8],
    [-2.93, 3.68, -3.5],
    [-2.99, 3.44, -4.2],
    [-2.8, 3.21, -4.9],
    [-2, 2.82, -5.87],
    [-1, 2.58, -6.13],
    [0, 2.39, -6],
    [1, 2.07, -5.75],
    [2.35, 2, -5.2],
  ]),
  anterior: loop([
    [2.2, 3.56, -2.44],
    [2.5, 5, -1.81],
    [1.94, 6, -1.41],
    [1.47, 7, -1.39],
    [1.33, 8, -1.82],
    [1.54, 9, -2.63],
    [1.99, 9.6, -3.5],
    [2.37, 9.8, -4.2],
    [3.06, 9.55, -5.6],
    [3.54, 8.47, -7],
    [3.66, 7, -7.9],
    [3.47, 6, -8.02],
    [3.25, 5.5, -7.94],
    [2.5, 4.5, -8],
  ]),
  posterior: loop([
    [2.57, 0.1, -5.81],
    [1.84, -0.54, -6.21],
    [1, -0.82, -6.62],
    [0, -0.67, -7.09],
    [-1.49, 0, -7.91],
    [-2.81, 1, -8.59],
    [-3.31, 2, -9.01],
    [-3.16, 3, -9.41],
    [-2.56, 4, -9.72],
    [-1.5, 5.08, -9.73],
    [0, 5.42, -9.4],
    [1.5, 4.97, -8.77],
    [2.5, 4.5, -8],
  ]),
  common: loop([
    [2.5, 4.5, -8],
    [2.99, 3.5, -7.21],
    [3.1, 2.5, -6.5],
    [3, 1.95, -5.41],
  ]),
};
export type Canal = keyof typeof canals;
export const specimens = Object.keys(canals) as Canal[];
export const direction = v3(-1.08, -0.42, 1).normalize();
export const cupPosition = 0.112;
export function ductRadius(id: Canal, t: number) {
  if (id === "common") return 0.34;
  if (id === "lateral") return 0.268 + 0.405 * bump((t - cupPosition) / 0.084);
  return 0.236 + (id === "posterior" ? 0.18 : 0.25) * bump((t - 0.067) / 0.051) + 0.1 * bump((t - 1) / 0.05);
}

// Partition only for picking, keeping the original triangles and
// normals at the boundaries. A local cut follows the curvature of
// each loop, leaving its far wall in place at full opening.
export function partition() {
  const source = earMesh("vestibuli");
  const p = source.getAttribute("position"),
    idx = source.getIndex()!;
  const groups = new Map<string, number[]>();
  const plane = new T.BufferAttribute(new Float32Array(p.count), 1);
  const keys: string[] = [];
  const samples = specimens.flatMap((id) => canals[id].getSpacedPoints(76).map((pos) => ({ pos, id })));
  const q = v3();
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i);
    let owner = samples[0],
      best = Infinity;
    for (const sample of samples) {
      const dist = sample.pos.distanceToSquared(q);
      if (dist < best) {
        best = dist;
        owner = sample;
      }
    }
    const centre = ((q.x - 2.88) / 1.73) ** 2 + ((q.y - 1.67) / 2.42) ** 2 + ((q.z + 3.56) / 2.19) ** 2;
    const key =
      q.x > 4.32 || (q.x > 3.81 && q.y < -0.5)
        ? "cochlea"
        : centre < 1.3 || best > 2
          ? "vestibule"
          : owner.id;
    keys.push(key);
    const visibility = smooth(0.47, 1.5, centre) * (1 - smooth(1.49, 2.69, best));
    // Carry the window across the vestibule in the same viewing direction.
    const fromCore = q.clone().sub(v3(3.08, 1.82, -3.38));
    const canal = q.sub(owner.pos).normalize().dot(direction) * visibility - 0.77 * (1 - visibility);
    const window = fromCore.normalize().dot(direction);
    const mouth = 1 - smooth(0.94, 1.69, centre);
    plane.setX(i, key === "cochlea" ? -0.65 : canal + (window - canal) * mouth);
  }
  // Soften the border where the nearest point changes branches.
  for (let k = 0; k < 2; k++) {
    const sum = new Float32Array(p.count),
      n = new Uint16Array(p.count);
    for (let j = 0; j < idx.count; j += 3) {
      for (let t = 0; t < 3; t++) {
        const a = idx.getX(j + t),
          b = idx.getX(j + ((t + 1) % 3));
        sum[a] += plane.getX(b);
        n[a]++;
      }
    }
    for (let i = 0; i < p.count; i++) if (n[i]) plane.setX(i, plane.getX(i) * 0.42 + (0.58 * sum[i]) / n[i]);
  }
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i),
      b = idx.getX(i + 1),
      c = idx.getX(i + 2);
    const name = keys[b] === keys[c] ? keys[b] : keys[a];
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(a, b, c);
  }
  const result = new Map<string, T.BufferGeometry>();
  for (const [name, index] of groups) {
    const g = new T.BufferGeometry();
    g.setIndex(index);
    g.setAttribute("position", p);
    g.setAttribute("normal", source.getAttribute("normal"));
    g.setAttribute("slice", plane);
    result.set(name, g);
  }
  source.dispose();
  return result;
}
