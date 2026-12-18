import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { sin, cos, noise } from "./tissue";

// Signed distance to the actual boundary of the opened section. The
// compact margin and the spongy tissue follow the same contour.
export function border(poly: T.Vector2[]) {
  const edges = poly.map((a, i) => {
    const b = poly[(i + 1) % poly.length],
      dx = b.x - a.x,
      dy = b.y - a.y;
    return { x: a.x, y: a.y, v: b.y, dx, dy, inv: 1 / (dx * dx + dy * dy) };
  });
  // Only a thin band needs exact distances. Bin those edges by row
  // while retaining every crossing needed for the inside test.
  const rows = new Map<number, typeof edges>();
  for (const e of edges) {
    for (let row = Math.floor(Math.min(e.y, e.v) - 2.5); row <= Math.floor(Math.max(e.y, e.v) + 2.5); row++) {
      if (!rows.has(row)) rows.set(row, []);
      rows.get(row)!.push(e);
    }
  }
  return (x: number, y: number) => {
    let inside = false,
      best = 6.25;
    for (const e of rows.get(Math.floor(y)) ?? []) {
      if (y > e.y !== y > e.v && x < e.x + (e.dx * (y - e.y)) / e.dy) inside = !inside;
      if (x < Math.min(e.x, e.x + e.dx) - 2.5 || x > Math.max(e.x, e.x + e.dx) + 2.5) continue;
      const px = x - e.x,
        py = y - e.y;
      const t = Math.max(0, Math.min(1, (px * e.dx + py * e.dy) * e.inv));
      best = Math.min(best, (px - t * e.dx) ** 2 + (py - t * e.dy) ** 2);
    }
    return (inside ? 1 : -1) * Math.sqrt(best);
  };
}

// A repeatable smooth random field in physical coordinates. Combine
// two length scales without repeating a regular lattice at tile joins.
function density() {
  const raw = Float32Array.from({ length: 128 * 64 * 8 }, (_, i) => noise(i + 42.91) * 2 - 1);
  const mix = (a: number, b: number, v: number) => a + v * (b - a);
  const ease = (x: number) => x * x * (3 - 2 * x);
  return (x: number, y: number, z: number) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z);
    const a = ease(x - i),
      b = ease(y - j),
      c = ease(z - k);
    const sample = (l: number) => {
      const q = (l & 7) << 13,
        left = i & 127,
        right = (i + 1) & 127,
        top = q + ((j & 63) << 7),
        bottom = q + (((j + 1) & 63) << 7);
      return mix(
        mix(raw[top + left], raw[top + right], a),
        mix(raw[bottom + left], raw[bottom + right], a),
        b,
      );
    };
    return mix(sample(k), sample(k + 1), c);
  };
}

// Representative bone struts and plates. A band of overlapping waves
// produces connected pores. The internal pattern is not in BodyParts3D.
export function trabeculae(dist: ReturnType<typeof border>) {
  const field = density();
  const n = 88,
    steps = n - 3,
    half = n / 2,
    dx = 40 / steps,
    dy = 54 / steps,
    dz = 0.245;
  const temp = new T.MeshBasicMaterial();
  const mc = new MarchingCubes(n, temp, false, false, 67000);
  mc.isolation = 0;
  const blocks: T.BufferGeometry[] = [];
  // One scalar field across all three tiles, including the neighboring
  // samples used by marching cubes for normals at each seam.
  for (let block = 0; block < 3; block++) {
    const left = block * 40 - 60;
    mc.reset();
    mc.field.fill(-3);
    for (let i = 0; i < n; i++) {
      const x = left + (i - 1) * dx;
      for (let j = 0; j < n; j++) {
        const y = (j - half) * dy;
        const d = dist(x, y);
        if (d < -0.45) continue;
        const ripple = 0.12 * sin(2.7 * x + 1.4 * y) + 0.08 * sin(1.4 * x - 3.2 * y);
        const u = x + 0.47 * cos(0.43 * y + x * 0.31) + 0.35 * sin(y * 1.26 - x + 0.21);
        const v = y + 0.55 * cos(0.8 * x - 0.24 * y) + 0.23 * sin(1.54 * x + 0.47 * y);
        const margin = 1.28 + 0.28 * sin(0.8 * x - 0.65 * y) + ripple;
        const top = 0.57 + 0.18 * sin(0.47 * x + 0.69 * y) + ripple;
        for (let k = half - 6; k <= half + 6; k++) {
          const z = (k - half) * dz;
          const tissue =
            0.85 * field(0.54 * u + v * 0.32, 0.6 * v - 0.31 * u, z * 0.7 + 0.56) +
            0.38 * field(0.92 * u, 1.25 * v + u * 0.22, 1.06 * z + 3.1) +
            0.1 * sin(5.7 * z + x * 4 + y);
          const scaffold = tissue - 0.25 + 0.095 * ripple;
          mc.field[(k * n + j) * n + i] = Math.min(d, Math.max(scaffold, margin - d), top - z, z + 1.02);
        }
      }
    }
    mc.update();
    const g = new T.BufferGeometry(),
      size = mc.geometry.drawRange.count;
    const attr = (name: string) =>
      new T.BufferAttribute(mc.geometry.getAttribute(name).array.slice(0, 3 * size), 3);
    const p = attr("position"),
      normal = attr("normal");
    g.setAttribute("position", p);
    g.setAttribute("normal", normal);
    g.scale(dx * half, dy * half, dz * half).translate(left + (half - 1) * dx, 0, 0);
    g.normalizeNormals();
    blocks.push(g);
  }
  mc.geometry.dispose();
  temp.dispose();
  const g = mergeGeometries(blocks);
  blocks.forEach((b) => b.dispose());
  return g;
}
