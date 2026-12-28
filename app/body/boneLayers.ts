import * as T from "three";
import { sheet, cos, sin, smooth, sat, tissue, noise, pi } from "./tissue";
import { scatter, spot, type Section, smallBall } from "./cells";
import type { boneAt } from "../simulation/remodel";

export type Turnover = ReturnType<typeof boneAt>;
export const surface = (x: number, z: number) =>
  1.6 +
  0.66 * cos(0.27 * x + 0.12 * z) +
  0.24 * sin(0.93 * x - 0.29 * z) +
  0.135 * sin(1.94 * x + 0.6 * z) +
  0.16 * sin(1.44 * z);
export const depth = (x: number, z: number) => {
  const p = x / 10.56,
    q = z / 7.43;
  return 7.97 * sat(1 - p * p - q * q) ** 1.62 * (1 + 0.022 * sin(x * 3 + z) * cos(0.8 * x - 1.5 * z));
};
export const bed = (x: number, z: number, s: Turnover) => surface(x, z) - depth(x, z) * s.cavity;
const bottom = (x: number, z: number) =>
  -12.4 + 0.78 * cos(0.25 * x + 0.18 * z) + 0.54 * cos(0.8 * x - 0.24 * z);
export const front = (u: number) => (1 - u) * 10;
const half = 21,
  back = -10;
// At the broad scale continue both ends into the adjacent junctions.
// The cell-scale surface and measured pit in the middle do not change.
function endDepth(x: number, z: number, joined: boolean) {
  return joined ? z - (z - back) * 0.73 * smooth(14.85, 21, Math.abs(x)) : z;
}
export function beam(d: Section) {
  const roof = sheet(132, 68);
  const face = sheet(145, 54),
    fill = sheet(145, 29),
    soft = sheet(145, 11);
  d.add("bone", new T.Mesh(roof.g, tissue(0xf1ca96, "edge", 0.49, 3.61, 0.047)));
  d.add("bone", new T.Mesh(face.g, tissue(0xedc597, "edge", 0.58, 4.16, 0.03)));
  const newer = d.add("bone", new T.Mesh(fill.g, tissue(0xffe6b4, "edge", 0.53, 3.6, 0.036)));
  const matrix = d.add("osteoid", new T.Mesh(soft.g, tissue(0xe87e5c, "muscle", 0.38, 4.8, 0.051)));
  // Original surface at the very front of the advancing cut, only
  // where a visible hollow remains. Dashes distinguish this reference
  // from layers that are still present.
  const line = scatter(d, "", new T.CylinderGeometry(1, 1, 1, 10), spot(0x8ee9e3, 0.71), 42);
  const missing = sheet(122, 6);
  const cutGuide = new T.MeshBasicMaterial({
    color: 0x101c30,
    opacity: 0.49,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const reference = d.add("", new T.Mesh(missing.g, cutGuide));
  const base = sheet(132, 32);
  const side = sheet(42, 28),
    left = sheet(42, 28),
    far = sheet(132, 28);
  for (const q of [base, side, left, far])
    d.add("bone", new T.Mesh(q.g, tissue(0xe2b586, "edge", 0.55, 4.1)));
  let prior = -1,
    last = -1,
    lastFill = -1,
    wasJoined = false;
  return (s: Turnover, u: number, joined = false) => {
    if (prior === s.day && u === last && lastFill === s.formed && wasJoined === joined) return;
    lastFill = s.formed;
    const edge = front(u);
    if (last !== u || wasJoined !== joined) {
      wasJoined = joined;
      for (const q of [base, side, left, far]) {
        for (let i = 0, k = 0; i <= q.rows; i++) {
          const a = i / q.rows;
          for (let j = 0; j <= q.columns; j++, k++) {
            const f = j / q.columns;
            const x = q === left ? -half : q === side ? half : half * (2 * a - 1);
            const z = endDepth(x, q === far ? back : back + (edge - back) * (q === base ? f : a), joined);
            const y = bottom(x, z);
            q.points.setXYZ(k, x, q === base ? y : y + (surface(x, z) - y) * f, z);
            const w = 0.84 + 0.1 * sin(y * 6 + z + 0.51 * x) + 0.075 * cos(1.67 * y + z);
            q.color.setXYZ(k, w, w, w);
          }
        }
        q.finish();
      }
    }
    last = u;
    prior = s.day;
    reference.visible = s.day >= 17 && s.cavity > 0.002 && edge < 7.42;
    if (reference.visible) {
      for (let i = 0, k = 0; i <= missing.rows; i++) {
        const x = 11 * ((i * 2) / missing.rows - 1);
        const original = surface(x, edge),
          h = bed(x, edge, s);
        for (let j = 0; j <= missing.columns; j++, k++)
          missing.points.setXYZ(k, x, h + ((original - h) * j) / missing.columns, edge + 0.215);
      }
      missing.finish();
      for (let j = -16; j <= 16; j++) {
        const x = j * 0.65;
        if (s.cavity * depth(x, edge) < 0.13) continue;
        const dy = surface(x + 0.188, edge) - surface(x - 0.188, edge);
        line.put(
          x,
          surface(x, edge),
          edge + 0.335,
          0.078,
          Math.hypot(0.39, dy),
          0.078,
          Math.atan2(dy, 0.39) - pi * 0.5,
        );
      }
    }
    line.end();
    for (let i = 0, k = 0; i <= roof.rows; i++) {
      const x = half * ((i * 2) / roof.rows - 1);
      for (let j = 0; j <= roof.columns; j++, k++) {
        const z = endDepth(x, edge - ((edge - back) * j) / roof.columns, joined),
          dx = depth(x, z);
        const f = dx / 8;
        const mark =
          (1 - 0.68 * f * s.cavity) *
          (0.71 +
            0.15 * noise(k) +
            0.12 * sin(x * 2.65 - 1.15 * z + sin(z * 3)) +
            0.1 * cos(4.9 * z + 0.23 * x));
        const pink = smooth(0.01, 0.42, s.osteoid * dx);
        roof.points.setXYZ(k, x, bed(x, z, s), z);
        roof.color.setXYZ(
          k,
          mark + 0.26 * pink,
          mark * (1 - 0.61 * pink - 0.14 * f * s.cavity),
          mark * (1 - 0.6 * pink - 0.17 * f * s.cavity),
        );
      }
    }
    roof.finish();
    for (const q of [face, fill, soft]) {
      if ((q === fill && s.hardened <= 0) || (q === soft && s.osteoid <= 0)) continue;
      for (let i = 0, k = 0; i <= q.rows; i++) {
        const x = half * ((i * 2) / q.rows - 1);
        const frontAtX = endDepth(x, edge, joined);
        const r = depth(x, frontAtX),
          pit = surface(x, frontAtX) - s.removed * r;
        const low = q === face ? bottom(x, frontAtX) : q === fill ? pit : pit + s.hardened * r;
        const high = q === face ? pit : q === fill ? pit + s.hardened * r : pit + s.formed * r;
        for (let j = 0; j <= q.columns; j++, k++) {
          const a = j / q.columns,
            y = low + (high - low) * a;
          const fibre = 0.061 * cos(2.9 * y + x + 0.66 * sin(0.39 * x)) + 0.027 * sin(4.33 * x - y * 2);
          const line =
            q === face ? (y - surface(x, edge) * 0.51) * 3.91 + fibre + y * 0.08 : a * 11.4 + fibre;
          const ruffle =
            0.62 + 0.095 * sin(line * 2) + 0.15 * sin(line) + 0.08 * cos(line * 3.11) + 0.11 * noise(k);
          const shade =
            q === face ? ruffle + 0.12 : q === fill ? 0.69 + 0.34 * ruffle : sat(0.5 + 0.5 * ruffle);
          q.points.setXYZ(k, x, y, frontAtX + 0.042 * sin(pi * a) * cos(line));
          q.color.setXYZ(k, shade, 0.96 * shade, 0.89 * shade);
        }
      }
      q.finish();
    }
    newer.visible = s.hardened > 0 && edge < 7.42;
    matrix.visible = s.osteoid > 0.00001 && edge < 7.42;
  };
}

// Flattened osteocytes and their fine canaliculi on the cut face.
export function network(d: Section) {
  const bodies = scatter(
    d,
    "sensor",
    new T.SphereGeometry(1, 19, 11),
    tissue(0x995160, "mucosa", 0.42, 5.8),
    24,
  );
  const nuclei = scatter(d, "sensor", smallBall(), spot(0x4d253d, 0.065), 24);
  const arms = scatter(d, "sensor", new T.CylinderGeometry(1, 1, 1, 6), spot(0xb27063, 0.035), 660);
  function reach(x: number, y: number, z: number, q: number, r: number, w: number) {
    arms.put(0.5 * (x + q), 0.5 * (y + r), z, w, Math.hypot(r - y, q - x), w, -Math.atan2(q - x, r - y));
  }
  return (s: Turnover, u: number, joined = false) => {
    let i = 0;
    for (const y of [-9.27, -5.52, -1.93]) {
      for (let j = 0; j < 7; j++, i++) {
        const x = (j - 3) * 5.9 + 1.76 * noise(32 + i) - 0.91;
        const b = y + 1.14 * sin(i * 3.94) + 0.41 * cos(9.1 * i);
        if (joined && Math.abs(x) > 15) continue;
        const z = front(u);
        if (b > bed(x, z, s) - 0.68) continue;
        if (
          b > surface(x, z) - depth(x, z) &&
          i > 6 &&
          s.removed === 1 &&
          b > bed(x, z, s) - depth(x, z) * s.osteoid - 0.8
        )
          continue;
        const a = 0.28 * sin(i * 13.1);
        bodies.put(x, b, z + 0.085, 0.96, 0.36, 0.18, a);
        nuclei.put(x, b, z + 0.235, 0.397, 0.219, 0.091, a);
        for (let l = 0; l < 10; l++) {
          const k = 10 * i + l,
            theta = ((l + 0.64 * noise(k)) * 2 * pi) / 10;
          const q = x + 1.26 * cos(theta),
            r = b + 0.83 * sin(theta) + 0.06 * sin(k);
          if (r > bed(q, z, s) - 0.21) continue;
          reach(x, b, z + 0.082, q, r, 0.051);
          const xx = q + 1.4 * cos(theta + 0.4 * sin(k)),
            yy = r + 0.94 * sin(theta + 0.67 * cos(2 * k));
          if (yy > bed(xx, z, s) - 0.14 || Math.abs(xx) >= half || yy < bottom(xx, z) + 0.14) continue;
          reach(q, r, z + 0.082, xx, yy, 0.033);
          reach(q, r, z + 0.082, xx - 0.42 * sin(theta), yy + 0.27 * cos(theta), 0.024);
        }
      }
    }
    bodies.end();
    nuclei.end();
    arms.end();
  };
}
