import * as T from "three";
import { diorama, sin, cos, pi, sheet, tissue, smooth, noise, sat } from "./tissue";

type Scene = ReturnType<typeof diorama>;
const tau = 2 * pi;
export const span = 4.87;
export function axis(x: number) {
  return -0.58 + 0.105 * sin(x * 1.28) + 0.039 * cos(3.6 * x + 0.56);
}
export function bore(x: number) {
  return 0.466 + 0.029 * cos(2.7 * x + 1) + 0.021 * sin(5 * x);
}
export const barrier = 0.177;
export function surfaceHeight(x: number, side = 1) {
  return axis(x) + side * (bore(x) + barrier);
}
// A wavy capillary separates two neighboring air spaces. The endothelium,
// connective layer, epithelium and wet surface all share one cut angle.
// At maximum opening the exposed section lies on z = 0.
export function septum(d: Scene, parent: T.Group) {
  const lumen = sheet(192, 60);
  d.add("vessel", new T.Mesh(lumen.g, tissue(0xffffff, "edge", 0.29, 16, 0.007)), parent);
  const edge = tissue(0xffffff, "edge", 0.36, 23, 0.006);
  const segments = [
    { id: "vessel", a: 0, b: 0.069, rgb: [0.72, 0.219, 0.163] },
    { id: "tissue", a: 0.069, b: 0.093, rgb: [0.99, 0.621, 0.432] },
    { id: "tissue", a: 0.093, b: 0.158, rgb: [0.79, 0.373, 0.251] },
    { id: "tissue", a: 0.158, b: barrier, rgb: [0.99, 0.775, 0.497] },
  ];
  const lips = [-1, 1].flatMap((side) =>
    segments.map(({ id, a, b, rgb }) => {
      const strip = sheet(192, 5);
      const obj = d.add(id, new T.Mesh(strip.g, id === "tissue" ? edge : edge.clone()), parent);
      return { side, a, b, rgb, strip, obj };
    }),
  );
  const ends = [-1, 1].map((side) => {
    const cap = sheet(6, 60);
    d.add("vessel", new T.Mesh(cap.g, tissue(0xffffff, "edge", 0.34, 19, 0.003)), parent);
    return { side, cap };
  });
  const back = sheet(192, 48);
  d.add("tissue", new T.Mesh(back.g, tissue(0xffffff, "mucosa", 0.36, 13, 0.007)), parent);
  // Flattened nuclei sit within the cut, below the air-facing surface.
  const lining = new T.MeshStandardMaterial({ color: 0xb26779, roughness: 0.42 });
  const blood = new T.MeshStandardMaterial({ color: 0x953451, roughness: 0.4 });
  const nuclei = Array.from({ length: 23 }, (_, i) => {
    const isLining = !!(i % 2),
      side = i % 4 < 2 ? 1 : -1;
    const x = -4.37 + 8.74 * ((i + noise(i + 1) * 0.45) / 22);
    const mesh = d.add(
      isLining ? "tissue" : "vessel",
      new T.Mesh(new T.SphereGeometry(1, 14, 9), isLining ? lining : blood),
      parent,
    );
    mesh.scale.set(0.12 + 0.061 * noise(i + 0.1), 0.036 + 0.016 * noise(i + 0.3), 0.032);
    return { x, side, mesh, isLining };
  });
  return (cut: number) => {
    const cross = (smooth(0.28, 1, cut) * pi) / 2;
    for (let i = 0; i <= 192; i++) {
      const x = (i / 96 - 1) * span,
        y = axis(x),
        r = bore(x);
      for (let j = 0; j <= 60; j++) {
        const a = cross + ((tau - 2 * cross) * j) / 60;
        const k = i * 61 + j;
        lumen.points.setXYZ(k, x, y - r * sin(a), r * cos(a));
        const shade = 0.8 + 0.12 * cos(a + 1.22) + 0.07 * cos(28 * x + a) + 0.055 * sin(8 * a - x * 0.43);
        lumen.color.setXYZ(k, 0.27 * shade, 0.019 * shade, 0.042 * shade);
        if (i === 0 || i === 192) {
          const cap = ends[Number(i > 0)].cap;
          for (let b = 0; b <= 6; b++) {
            const s = r + (barrier * b) / 6;
            cap.points.setXYZ(b * 61 + j, x, y - s * sin(a), s * cos(a));
            cap.color.setXYZ(b * 61 + j, 0.59, 0.127, 0.103);
          }
        }
      }
      for (let j = 0; j <= 48; j++) {
        const a = cross + ((tau - 2 * cross) * j) / 48;
        const k = i * 49 + j;
        back.points.setXYZ(k, x, y - (r + barrier) * sin(a), (r + barrier) * cos(a));
        back.color.setXYZ(k, 0.59, 0.12, 0.102);
      }
      for (const { strip, a, b, side, rgb } of lips)
        for (let j = 0; j <= 5; j++) {
          const k = i * 6 + j,
            depth = a + ((b - a) * j) / 5,
            s = r + depth;
          const grain =
            0.79 +
            0.094 * sin(36 * x + depth * 42) +
            0.054 * cos(18 * x + depth * 25) +
            0.105 * cos(41 * depth);
          strip.points.setXYZ(k, x, y + side * s * sin(cross), s * cos(cross));
          strip.color.setXYZ(k, rgb[0] * grain, rgb[1] * grain, rgb[2] * grain);
        }
    }
    for (const { x, side, mesh, isLining } of nuclei) {
      const r = bore(x) + (isLining ? 0.122 : 0.035);
      mesh.position.set(x, axis(x) + side * r * sin(cross), r * cos(cross) + 0.011);
      mesh.rotation.z = Math.atan(
        (axis(x + 0.001) - axis(x - 0.001) + side * (bore(x + 0.001) - bore(x - 0.001)) * sin(cross)) / 0.002,
      );
      mesh.visible = cross > 0.12;
    }
    lumen.finish();
    back.finish();
    for (const { strip } of lips) strip.finish();
    for (const { cap } of ends) cap.finish();
  };
}

// The pattern of small vessels underneath the surface is fixed in tissue
// coordinates. The irregular cell borders keep their position as the wall
// opens. They are texture cues and carry no modeled local flow.
const jitter = Float32Array.from({ length: 4096 }, (_, i) => 0.18 + 0.64 * noise(i + 0.77));
function weave(x: number, y: number, z: number) {
  const a = Math.floor(x),
    b = Math.floor(y),
    c = Math.floor(z);
  let first = 100,
    second = 100;
  for (let u = a - 1; u <= a + 1; u++)
    for (let v = b - 1; v <= b + 1; v++)
      for (let w = c - 1; w <= c + 1; w++) {
        const n = 151 * u + 1737 * v + 37 * w;
        const s = x - u - jitter[n & 4095],
          t = y - v - jitter[(n + 71) & 4095],
          l = z - w - jitter[(n + 544) & 4095];
        const q = s * s + t * t + l * l;
        if (q < first) {
          second = first;
          first = q;
        } else if (q < second) second = q;
      }
  return 1 - smooth(0.002, 0.185, Math.sqrt(second) - Math.sqrt(first));
}

// A slice of the two neighboring pockets. Each is a folded shell with a
// rounded roof, a flat attachment to the septum and a deep, closed back.
// The off-centre ridges have different positions in the two pockets.
function pocket(d: Scene, parent: T.Group, side: 1 | -1) {
  const rows = 142,
    cols = 220;
  const inside = sheet(rows, cols),
    outside = sheet(rows, cols),
    margin = sheet(9, cols);
  const wall = d.add("tissue", new T.Mesh(inside.g, tissue(0xffffff, "mucosa", 0.39, 14, 0.004)), parent);
  const casing = d.add("tissue", new T.Mesh(outside.g, tissue(0xffffff, "mucosa", 0.39, 16, 0.004)), parent);
  d.add("tissue", new T.Mesh(margin.g, tissue(0xffffff, "edge", 0.29, 24, 0.004)), parent);
  wall.material.side = side > 0 ? T.BackSide : T.FrontSide;
  casing.material.side = side > 0 ? T.FrontSide : T.BackSide;
  const upper = side > 0,
    width = upper ? 3.96 : 3.74,
    height = upper ? 3.22 : 1.94;
  const phase = upper ? 2 : 7;
  const dims = new T.Color(upper ? 0xe38a78 : 0xd17a72);
  for (let i = 0; i <= rows; i++) {
    const t = (pi * i) / rows,
      u = sin(t),
      v = cos(t),
      z = 2.4 * v;
    const floorBlend = smooth(0.05, 0.91, Math.abs(z));
    const offset = 0.113;
    for (let j = 0; j <= cols; j++) {
      const a = (tau * j) / cols,
        k = i * (cols + 1) + j;
      const w = cos(a),
        h = sin(a);
      const roof = smooth(-0.52, 0.35, h) * u;
      const lobe =
        1 +
        roof *
          (0.047 * sin(5 * a + phase + t) +
            0.034 * cos(3 * a - 2 * t + phase) +
            0.015 * sin(9 * a + phase - 0.41 * t));
      const arch = (h > 0 ? h * (1.68 - 0.68 * h) : 0.092 * h * floorBlend) * lobe;
      const x = width * w * u * lobe + 0.24 * sin(3 * t + phase) * u;
      const floor = surfaceHeight(x, side);
      const y = floor + side * height * (0.46 * (1 - u) + u * (arch + 0.116 * floorBlend * (1 - h)));
      const vein = weave(
        3.03 * x + 0.16 * cos(5 * y),
        3.2 * y + 0.14 * sin(x * 5),
        3.41 * z + 0.18 * cos(x * 4),
      );
      const base = roof + (1 - roof) * floorBlend;
      const lift =
        base *
        (0.029 * vein + 0.017 * sin(9 * x + 4 * z) * cos(7 * y + z * 12) + 0.017 * cos(10 * z + x * 8));
      const dx = w * u,
        dy = side * h * u * (h < 0 ? floorBlend : 1);
      inside.points.setXYZ(k, x - dx * lift, y - dy * lift, z - v * lift);
      outside.points.setXYZ(k, x + dx * (offset + lift), y + dy * (offset + lift), z + v * (offset + lift));
      const shadow = (0.53 + 0.39 * u + 0.071 * cos(9 * y + t * 7)) * (1 - (0.6 * i) / rows);
      inside.color.setXYZ(
        k,
        shadow * dims.r * (1 - 0.33 * vein),
        shadow * dims.g * (1 - 0.63 * vein),
        shadow * dims.b * (1 - 0.43 * vein),
      );
      const light = 0.91 + 0.083 * sin(z * 12 + 3 * x);
      outside.color.setXYZ(
        k,
        (0.49 - 0.28 * vein) * light,
        (0.141 - 0.125 * vein) * light,
        (0.123 - 0.085 * vein) * light,
      );
    }
  }
  inside.finish();
  outside.finish();
  // Preserve geometry while opening. Only interpolate the boundary ring
  // and advance the first visible row of triangles. No wall rebuild or
  // changing texture during a drag.
  const rings = [inside, outside].map((s) => ({ s, points: s.points.array.slice() }));
  let previous = 0;
  return (cut: number) => {
    const at = (sat(cut) * rows) / 2,
      row = Math.floor(at),
      f = at - row;
    const count = (cols + 1) * 3;
    for (const { s, points } of rings) {
      const a = s.points.array,
        start = row * count;
      if (previous !== row)
        a.set(points.subarray(previous * count, (previous + 1) * count), previous * count);
      for (let k = start; k < start + count; k++) a[k] = points[k] * (1 - f) + points[k + count] * f;
      s.points.needsUpdate = true;
      s.g.setDrawRange(row * cols * 6, (rows - row) * cols * 6);
      s.g.boundingSphere = null;
    }
    previous = row;
    for (let j = 0; j <= cols; j++) {
      const a = (tau * j) / cols,
        b = row * (cols + 1) + j,
        p = inside.points,
        q = outside.points;
      for (let n = 0; n <= 9; n++) {
        const l = n * (cols + 1) + j,
          f = n / 9;
        const glint = 0.86 + 0.15 * sin(f * 19) + 0.073 * cos(37 * a + f * 6);
        margin.points.setXYZ(
          l,
          p.getX(b) * (1 - f) + q.getX(b) * f,
          p.getY(b) * (1 - f) + q.getY(b) * f,
          p.getZ(b) * (1 - f) + q.getZ(b) * f + 0.015 * sin(f * pi),
        );
        margin.color.setXYZ(l, glint * 0.78, glint * 0.38, glint * 0.235);
      }
    }
    margin.finish();
  };
}
export function airSpaces(d: Scene, parent: T.Group) {
  const up = pocket(d, parent, 1),
    down = pocket(d, parent, -1);
  return (cut: number) => {
    up(cut);
    down(cut);
  };
}
