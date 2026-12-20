import * as T from "three";
import { noise, sin, cos, sheet } from "./tissue";

type Point = { x: number; d: number };
export type Seed = Point & { id: string; seed: number; side: number };
export type CutCell = Seed & { boundary: Point[]; contact?: [number, number] };
export function cut(points: Point[], a: Point, b: Point) {
  const x = b.x - a.x,
    d = b.d - a.d,
    m = (x * (a.x + b.x) + d * (a.d + b.d)) * 0.5;
  const out: Point[] = [];
  let p = points.at(-1)!;
  for (const q of points) {
    const u = p.x * x + p.d * d - m,
      v = q.x * x + q.d * d - m;
    if (u > 0 !== v > 0) {
      const t = u / (u - v);
      out.push({ x: p.x + t * (q.x - p.x), d: p.d + t * (q.d - p.d) });
    }
    if (v <= 0) out.push(q);
    p = q;
  }
  return out;
}

// Distance to the inside of the polygon, positive within it.
export function insideCell(c: CutCell, x: number, d: number) {
  let margin = Infinity;
  let a = c.boundary.at(-1)!;
  for (const b of c.boundary) {
    const dx = b.x - a.x,
      dd = b.d - a.d;
    margin = Math.min(margin, (dx * (d - a.d) - dd * (x - a.x)) / Math.hypot(dx, dd));
    a = b;
  }
  return margin;
}

// Close the basal and lateral surfaces, then turn over the thin rim
// into an interrupted section through the cytoplasm. Adjacent cells
// share bisectors. Rounding the vertices leaves small intercellular gaps.
export function sectionSurface(c: CutCell, position: (x: number, side: number, d: number) => T.Vector3) {
  const outline = c.boundary,
    count = outline.length;
  const shells = [
    [0, -19, 0.33],
    [0.51, -17, 0.34],
    [0.85, -13, 0.51],
    [0.97, -7, 0.55],
    [0.992, -1.3, 0.55],
    [0.994, -0.25, 0.95],
    [0.982, 0.09, 1.23],
    [0.963, 0.11, 1.13],
    [0.94, -0.05, 0.69],
    [0.886, -0.06, 0.73],
    [0.75, -0.04, 0.89],
    [0.62, 0, 0.96],
    [0.49, 0, 1],
    [0.34, 0, 0.94],
    [0.23, 0, 0.82],
    [0.1, 0, 0.77],
    [0, 0, 0.77],
  ];
  const g = sheet(shells.length - 1, count * 10);
  for (let j = 0; j <= g.columns; j++) {
    const side = Math.floor(j / 10) % count,
      t = (j % 10) / 10;
    const a = outline[(side + count - 1) % count],
      b = outline[side],
      d = outline[(side + 1) % count];
    const mix = (a: number, b: number, d: number) => {
      if (t < 0.3) {
        const u = t / 0.3;
        return b + 0.16 * ((a - b) * (1 - u) ** 2 + (d - b) * u * u);
      }
      return b + (0.16 + (0.68 * (t - 0.3)) / 0.7) * (d - b);
    };
    const x = mix(a.x, b.x, d.x),
      y = mix(a.d, b.d, d.d);
    for (let i = 0; i <= g.rows; i++) {
      const [r, z, s] = shells[i];
      const u = c.x + r * (x - c.x),
        v = c.d + r * (y - c.d);
      const p = position(u, c.side, v);
      const waviness = 0.065 * sin(u * 1.15 + 0.45 * v) * cos(1.31 * v);
      const k = i * (g.columns + 1) + j;
      g.points.setXYZ(k, p.x, p.y, p.z + z + waviness + (c.contact ? 0 : -1.8));
      const light = s * (0.93 + 0.135 * noise(c.seed) + 0.03 * sin(u * 0.72 + v * 1.29));
      g.color.setXYZ(k, light, light * (0.88 + 0.12 * r), light * (0.87 + 0.15 * r));
    }
  }
  g.finish();
  return g.g;
}
export function nuclearEnvelope() {
  const g = new T.SphereGeometry(1, 27, 19);
  const pos = g.getAttribute("position"),
    color = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const patch = cos(13 * x + 4 * y) * sin(y * 11 + 5 * x);
    const r = 1 + 0.033 * patch + 0.069 * sin(4 * x + 3 * y + 3 * z);
    pos.setXYZ(i, x * r, y * r, z * r);
    const t = 0.74 + 0.18 * patch + 0.22 * z + 0.12 * cos(41 * x - 12 * z + 21 * y);
    color.push(t, t * 0.83, t * 0.9);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  g.computeVertexNormals();
  return g;
}
