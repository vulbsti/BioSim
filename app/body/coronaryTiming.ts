import * as T from "three";
import { disc, scatter, type Section } from "./cells";
import { sinusPoint, stems } from "./coronaryPaths";
import { smooth, sat, cos, sin, tissue, pi } from "./tissue";
import { crossed } from "./beat";
import type { HeartCycle } from "../simulation/heart";

// Qualitative timing of the two streams. The wall of the left ventricle
// compresses its vessels most during systole. Accumulate a forward-only
// display weight from the two pressure traces, then normalize each side
// independently. No blood is subtracted a second time from systemic flow.
// https://www.ncbi.nlm.nih.gov/books/NBK482413/
const cache = new WeakMap<HeartCycle, Float32Array[]>();
export function coronaryMotion(c: HeartCycle, side: 0 | 1, phase: number) {
  let timing = cache.get(c);
  if (!timing) {
    timing = (["lv", "rv"] as const).map((key) => {
      const t = new Float32Array(c.samples + 1);
      for (let i = 0; i < c.samples; i++) {
        const arterial = c.pressure.aorta[i],
          ventricle = c.pressure[key][i];
        const weight = arterial * (1 - 0.9 * sat(ventricle / Math.max(1, arterial)));
        t[i + 1] = t[i] + Math.max(0, weight);
      }
      const sum = t[c.samples];
      if (sum > 0) for (let i = 1; i <= c.samples; i++) t[i] /= sum;
      return t;
    });
    cache.set(c, timing);
  }
  return crossed(timing[side], phase);
}
export function rootFlow(d: Section) {
  const branches = stems.map(({ p, line, motion }) => {
    const surface = tissue(0xc71d29, "vessel", 0.43, 1.34, 0.075);
    const cells = scatter(d, p.id, disc(22), surface, 14);
    const start = sinusPoint(p.angle, p.height, 0),
      inner = sinusPoint(p.angle, p.height, 0)
        .sub(sinusPoint(p.angle, p.height, 1))
        .normalize();
    const path = new T.CatmullRomCurve3([
      sinusPoint(p.angle - 0.41, p.height + 4, 0).addScaledVector(inner, 5.1),
      start.clone().addScaledVector(inner, 3.8),
      ...line.points,
    ]);
    const radial = path.computeFrenetFrames(42, false);
    return { cells, path, motion, radial };
  });
  return (cycle: HeartCycle, phase: number, stretch: number) => {
    for (const [i, { cells, path, motion, radial }] of branches.entries()) {
      const t = coronaryMotion(cycle, i === 0 ? 0 : 1, phase);
      for (let lane = 0; lane < 2; lane++) {
        const n = lane ? 4 : 5;
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.17 + lane * 0.44 + 3 * t) % n) / n;
          const width = (lane ? 0.404 : 0.498) * smooth(0, 0.11, u) * smooth(1, 0.89, u);
          if (width < 0.018) continue;
          const theta = lane * pi + u * 3.8;
          const index = Math.round(42 * u);
          const q = path
            .getPointAt(u)
            .addScaledVector(motion, stretch * (1 - smooth(0.4, 0.8, u)))
            .addScaledVector(radial.normals[index], 0.61 * cos(theta))
            .addScaledVector(radial.binormals[index], 0.61 * sin(theta));
          cells.put(q.x, q.y, q.z, width, width, width, theta, 1.33 + theta * 3, theta * 2);
        }
      }
      cells.end();
    }
  };
}
