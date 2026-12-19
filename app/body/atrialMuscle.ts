import { activation, type HeartCycle } from "../simulation/heart";
import { smooth, v3 } from "./tissue";

// Illustrative relief anchored on the lateral aspect of the atrial cast.
// The terminal crest curves forward toward each end. The pectinate bundles
// fan forward from it. No individual bundle was resolved in this atlas.
function crestAt(y: number) {
  const along = (y + 22) / 31;
  return -12.8 + along * along * 12.1 + 0.48 * Math.sin(0.21 * y) + 0.28 * Math.cos(0.52 * y);
}
// origin on crest / run / drift / half-width / arch / branching
const fan = [
  [7, 19, -7, 1.8, 1.4, -1],
  [2, 23, -2, 1.06, 2, 1],
  [-2, 29, -3, 1.42, 1.2, -1],
  [-8.8, 34, -2, 2.3, 2.3, 1],
  [-13.6, 32, 1, 1.19, 1.4, 1],
  [-17.3, 35, 1, 1.61, 0.7, -1],
  [-22.1, 34, 1.9, 1.12, -1.4, 1],
  [-27.3, 32, 3.4, 1.82, -0.7, 1],
  [-31.4, 29, 4.5, 1.14, -0.35, -1],
  [-35.2, 26, 6.8, 1.44, -1, 1],
  [-40.1, 24, 8, 1.1, -1, -1],
  [-44.7, 16, 7, 1.5, -1, 1],
  [-49.2, 10, 6, 1.05, 0.4, 1],
].map(([y, span, drift, width, bow, side]) => ({ y, span, drift, width, bow, side, z: crestAt(y) }));

export const lateralSites = [
  { id: "crest", label: "Terminal crest", point: v3(-50.5, -14, crestAt(-14)) },
  { id: "pectinate", label: "Muscle ridges", point: v3(-49, -26, 6) },
];
function bump(d: number) {
  return d * d > 8 ? 0 : Math.exp(-d * d);
}
export function relief(x: number, y: number, z: number, nx: number) {
  if (x > -36 || z < -22 || y < -60 || y > 18 || nx >= 0) return { crest: 0, fan: 0 };
  const lateral = smooth(0.16, 0.64, -nx) * smooth(36, 45, -x);
  const end = smooth(-57, -47, y) * (1 - smooth(8, 17, y));
  const crest = lateral * end * bump((z - crestAt(y)) / (2.47 + 0.43 * Math.cos(0.22 * y)));
  let lift = 0;
  for (const [i, band] of fan.entries()) {
    if (Math.abs(y - band.y) > 14) continue;
    const t = (z - band.z) / band.span;
    if (t < -0.04 || t > 1) continue;
    const taper = smooth(-0.045, 0.1, t) * (1 - smooth(0.73, 1, t));
    const arch = band.bow * Math.sin(Math.PI * t);
    const course =
      band.y + band.drift * t + arch + 0.29 * Math.sin(13 * t + band.y) + 0.15 * Math.cos(21 * t + i);
    const width = band.width * (1 - 0.45 * t + 0.12 * Math.sin(i + 18 * t));
    const main = bump((y - course) / width) * Math.min(1.3, 0.8 * band.width);
    const split = t - (0.29 + 0.11 * Math.sin(7 * i));
    const join = course + band.side * 5.6 * smooth(0, 0.39, split);
    const branch = 0.67 * smooth(-0.04, 0.09, split) * bump((y - join) / (0.65 + 0.23 * width));
    lift = Math.max(lift, taper * Math.max(main, branch));
  }
  return { crest, fan: lateral * end * lift };
}

// Derive the two teaching stops from the actual activation function.
// Use the start of the beat as a relaxed reference. The atria are
// contracting late in this model beat, before the next ventricular squeeze.
export function atrialStrength(c: HeartCycle, phase: number) {
  const duration = 60 / c.point.heartRate;
  return activation(duration * phase, duration).atrium;
}
export function atrialPeak(c: HeartCycle) {
  let best = 0,
    peak = 0;
  for (let i = 0; i < c.samples; i++) {
    const t = i / c.samples;
    const strength = atrialStrength(c, t);
    if (strength > peak) {
      peak = strength;
      best = t;
    }
  }
  return Math.round(best * 1000) / 1000;
}
