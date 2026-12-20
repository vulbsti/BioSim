import * as T from "three";
import { type diorama, v3, sheet, noise, tissue, sat, sin, cos, pi } from "./tissue";
import type { colonWall } from "./colonWall";

type Wall = ReturnType<typeof colonWall>["passage"];
type Stage = ReturnType<typeof diorama>;
type Sheet = ReturnType<typeof sheet>;

// This is the wet surface of the tracked parcel. The simulation does
// not resolve its free and bound water separately. Its drawn depth
// follows the residual fraction of the original carrier.
export function poolDepth(water: number, arrived: number) {
  return 0.96 * Math.pow(sat(water / Math.max(0.002, arrived)), 0.76);
}
export function colonPool(d: Stage, wall: Wall, rows: number) {
  const cols = 40;
  const pool = sheet(rows, cols);
  const gloss = tissue(0xb07732, "fluid", 0.144, 1.02, 0.038);
  gloss.vertexColors = true;
  const mesh = d.add("fluid", new T.Mesh(pool.g, gloss));
  mesh.visible = false;
  const p = v3();
  function fill(i: number, s: number, amount: number, nx: number, ny: number, t: number) {
    // A shallow meniscus bows up the wall. Close the low surface against
    // the same local wall profile instead of placing a horizontal plane.
    const h = i / rows;
    const roll = sin(s * 129 + 0.72 * sin(51 * h - t) - 1.14 * t);
    const taper = Math.pow(Math.max(0, 1 - Math.pow(2 * h - 1, 6)), 0.68);
    const level = 0.97 - amount * taper * (1 + 0.061 * roll);
    const half = Math.sqrt(Math.max(0, 0.97 * 0.97 - level * level));
    for (let j = 0; j <= cols; j++) {
      const k = i * (cols + 1) + j,
        b = (j * 2 * pi) / cols,
        a = cos(b);
      const ripple =
        0.017 * sin(47 * h + 5 * a + cos(23 * h - 1.1 * t) + 1.15 * t) +
        0.011 * cos(10 * a + 11 * h + 1.2 * t);
      const low =
        sin(b) > 0
          ? level + (0.97 - level) * sin(b)
          : level + amount * taper * (ripple - 0.046 * Math.pow(a, 8));
      const cross = half * a;
      const fit = Math.max(1, Math.hypot(low, cross) / 0.984);
      wall.place((nx * low - ny * cross) / fit, (ny * low + nx * cross) / fit, p);
      pool.points.setXYZ(k, p.x, p.y, p.z);
      const light = 0.79 + 0.15 * roll + 0.11 * cos(18 * h - 2 * a + sin(31 * h));
      pool.color.setXYZ(k, light, light * 0.92, light * 0.82);
    }
  }
  return {
    mesh,
    fill,
    finish: () => {
      pool.finish();
      mesh.geometry.boundingSphere = null;
    },
  };
}

// Bent plant remnants follow the moving surface. Thin uneven edges and
// split fibres stay attached to the food as the fluid recedes. The number
// and length are visual cues for remaining fibre, not a count of organisms.
export function plantStrands(d: Stage, packet: Sheet) {
  const count = 116,
    steps = 17,
    width = 4;
  const ribs = sheet(count * (steps + 1) - 1, width);
  const indices = ribs.g.index!;
  const ids: number[] = [];
  // Do not stitch one strip to the next.
  for (let i = 0; i < count; i++)
    for (let j = 0; j < steps * width * 6; j++) ids.push(indices.getX(i * (steps + 1) * width * 6 + j));
  ribs.g.setIndex(ids);
  const paint = tissue(0xf0be67, "chyme", 0.34, 2.41, 0.083);
  const mesh = d.add("fibre", new T.Mesh(ribs.g, paint));
  mesh.visible = false;
  const current = v3(),
    a = v3(),
    b = v3(),
    edge = v3(),
    p = v3();
  const { points, rows, columns } = packet;
  function at(x: number, y: number, out: T.Vector3) {
    const i = x * rows,
      j = y * columns,
      k = Math.floor(i) * (columns + 1) + Math.floor(j);
    const u = i % 1,
      v = j % 1;
    const high = k + columns + 1;
    out.fromBufferAttribute(points, k).multiplyScalar((1 - u) * (1 - v));
    out.addScaledVector(p.fromBufferAttribute(points, k + 1), (1 - u) * v);
    out.addScaledVector(p.fromBufferAttribute(points, high), u * (1 - v));
    out.addScaledVector(p.fromBufferAttribute(points, high + 1), u * v);
  }
  function lay(fraction: number, t: number) {
    const n = Math.min(count, Math.ceil(count * Math.sqrt(fraction)));
    mesh.visible = n > 0;
    if (!n) return;
    for (let i = 0; i < n; i++) {
      const length = (0.037 + noise(134 + i) * 0.133) * (0.44 + 0.56 * Math.sqrt(fraction));
      const start = 0.042 + (0.9 - length) * noise(428 + i);
      const angle = 0.23 + 0.52 * noise(i + 339);
      const spread = 0.0024 + 0.0055 * noise(6 * i + 31);
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        const x = start + length * u;
        const y =
          angle +
          0.057 * sin(i * 35.21 + 3.1 * u + sin(2 * u)) +
          u * 0.018 * sin(i + 9 * u) +
          0.006 * cos(0.61 * t + u * 7 + i);
        const widthAt =
          spread *
          (0.07 + 0.93 * Math.pow(Math.max(0, sin(pi * u)), 0.39)) *
          (0.81 + 0.175 * sin(j * 4 + i * 6));
        at(x, y, current);
        at(x, y - widthAt, a);
        at(x, y + widthAt, b);
        edge.copy(b).sub(a);
        for (let c = 0; c <= width; c++) {
          const k = (i * (steps + 1) + j) * (width + 1) + c;
          const l = c / width - 0.5;
          p.copy(current).addScaledVector(edge, l);
          // The packet sheet winds toward its axis. Lift the ridge of
          // each ribbon outward while keeping its edges in the mash.
          p.addScaledVector(
            a.fromBufferAttribute(
              packet.g.attributes.normal as T.BufferAttribute,
              Math.round(x * rows) * (columns + 1) + Math.round(y * columns),
            ),
            -0.094 + 0.32 * l * l,
          );
          ribs.points.setXYZ(k, p.x, p.y, p.z);
          const shade = (0.72 + 0.21 * noise(i * 17) + 0.23 * noise(77 + k)) * (c % 2 ? 0.79 : 1.04);
          ribs.color.setXYZ(k, shade, shade * (0.67 + 0.41 * noise(i * 73 + 31)), shade * 0.81);
        }
      }
    }
    ribs.g.setDrawRange(0, n * steps * width * 6);
    ribs.finish();
    ribs.g.boundingSphere = null;
  }
  return { mesh, lay };
}
