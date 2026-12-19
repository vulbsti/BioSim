import * as T from "three";
import { station, atRadius, spiral } from "./archPath";
import { mouths, stems, mouthEdge, sinusPoint } from "./coronaryPaths";
import { pi, smooth, cos, sin } from "./tissue";
import type { WallPanel } from "./arteryWalls";

// The root joins the ascending wall at station 40. Split the sleeve at
// each ostium. Both adjoining sheets and the branch share its edge.
const n = 24;
const pieces = [0, 14, 36, 51, 75];
const top = Array.from({ length: n + 1 }, (_, i) => station(25.44 + (14.56 * i) / n));
const blend = T.MathUtils.lerp;
function seam(row: number, opening: number, id: number) {
  const port = id === 1 ? mouths[0] : id === 3 ? mouths[1] : null;
  const s = port?.height ?? 10.6;
  const r = port?.r ?? 1.84;
  const theta =
    port?.angle ?? ((id === 0 ? 20 + 47 * opening : id === 4 ? 380 - 47 * opening : 208) * pi) / 180;
  const u = -cos(pi * Math.min(1, Math.max(0, (row - n) / n)));
  const height =
    row < n ? blend(-13, s - r, row / n) : row > 2 * n ? blend(s + r, 27, (row - 2 * n) / n) : s + r * u;
  return { height, theta, port, u };
}
function rim(end: ReturnType<typeof seam>, side: number) {
  return end.port ? mouthEdge(end.port, end.u, side).theta : end.theta;
}
function rootPoint(row: number, sector: number, t: number, cut: number, pulse: number, w: number) {
  const a = seam(row, cut, sector),
    b = seam(row, cut, sector + 1);
  const z = blend(a.height, b.height, t);
  const theta = blend(rim(a, 1), rim(b, -1), t);
  const pt = sinusPoint(theta, z, pulse, w);
  if (z <= 14) return pt;
  // At the last ring use the same ordering and vertices as the two
  // panels on either side of the surgical opening in the arch.
  const col = blend(pieces[sector], pieces[sector + 1], t);
  const angle =
    col < 51 ? blend(2 * pi - 1.67 * cut, pi * 0.5, col / 51) : blend(pi * 0.5, 1.54 * cut, (col - 51) / 24);
  const loc = top[row - 2 * n];
  return pt.lerp(atRadius(loc, angle, spiral(loc, angle, pulse) + 1.68 * w), smooth(14, 27, z));
}
function shade(u: number, col: number) {
  return Math.exp(-((Math.hypot(u, col) - 1) ** 2) * 12);
}
export function coronarySleeve(panel: WallPanel) {
  for (let k = 0; k < 4; k++) {
    const cols = pieces[k + 1] - pieces[k],
      p = mouths[k < 2 ? 0 : 1],
      end = k % 2 === 0 ? cols : 0;
    for (const w of [0, 1]) {
      const ink = panel(
        "ascending",
        3 * n,
        cols,
        w ? 0xb63e39 : 0xa43c34,
        w ? "muscle" : "vessel",
        (i, j, cut, pulse) => rootPoint(i, k, j / cols, cut, pulse, w),
      );
      if (!w)
        for (let i = n - 4; i <= 2 * n + 4; i++) {
          const e = seam(i, 0, k < 2 ? 1 : 3);
          const u = (e.height - p.height) / p.r,
            edge = Math.sqrt(Math.max(0, 1 - u * u));
          for (let j = 0; j <= cols; j++) {
            const l = shade(u, edge + 0.7 * Math.abs(j - end));
            ink.setXYZ(i * (cols + 1) + j, 1 + 0.58 * l, 1 + 1.01 * l, 1 + 0.55 * l);
          }
        }
    }
    if (k === 0 || k === 3)
      panel(
        "ascending",
        3 * n,
        12,
        0xffbd93,
        "edge",
        (i, j, c, t) => rootPoint(i, k, k === 0 ? 0 : 1, c, t, j / 12),
        true,
      );
    panel("ascending", cols, 12, 0xffbd93, "edge", (i, j, c, t) => rootPoint(0, k, i / cols, c, t, j / 12));
  }
  for (const { p, mouth, frames, motion } of stems) {
    function branch(i: number, j: number, pulse: number, w: number) {
      const a = (pi * j) / n;
      const { theta, height } = mouthEdge(p, -cos(a), j <= n ? 1 : -1);
      const row = frames[i];
      // The proximal ring is part of the sinus. Transport the circular
      // sections around the first turn without losing the open lumen.
      const foot = sinusPoint(theta, height, pulse, w).add(row.c).sub(mouth);
      const r = p.r * (1 + 0.058 * pulse) + w * 0.57;
      const round = row.c
        .clone()
        .addScaledVector(row.u, sin(a) * r)
        .addScaledVector(row.v, -cos(a) * r)
        .addScaledVector(motion, pulse * (1 - smooth(0.08, 0.78, row.t)));
      return foot.lerp(round, smooth(0, 0.37, row.t));
    }
    const end = frames.length - 1;
    for (const w of [0, 1])
      panel(p.id, end, 2 * n, w ? 0xbc5346 : 0x99382d, w ? "muscle" : "vessel", (i, j, _c, t) =>
        branch(i, j, t, w),
      );
    panel(p.id, 2 * n, 9, 0xf4ae8b, "edge", (i, j, _c, t) => branch(end, i, t, j / 9));
  }
}
