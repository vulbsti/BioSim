import { cos, sin, pi, smooth } from "./tissue";

// Number the twelve illustrated ridges once in the resting wall. The
// phase wraps where the two sides of the sheet meet in the cavity.
// Picking, emphasis and the deliberate visit all use that same phase.
function ridge(t: number, a: number) {
  const broad = smooth(-0.98, 0.38, cos(a) + 0.29 * sin(a));
  const slack = 0.34 + 0.66 * broad;
  const bend = 0.119 * sin(3 * a + 1.08 * t) + 0.058 * cos(5 * a - 1.64 * t) + 0.023 * sin(4.8 * t + 4 * a);
  const along = a + slack * bend;
  const spine =
    12 * along +
    1.22 * sin(3 * a + 0.96 * t) +
    slack * (0.79 * sin(3.26 * t + 5 * a) + 0.18 * sin(6.1 * t - 3 * a));
  return { broad, slack, along, spine };
}

export function fold(t: number, a: number, range: number) {
  // A stable address in the stomach wall. The greater curvature
  // (a=0) and back wall (a=pi/2) carry the deeper folds. Keep the
  // shorter route beside the lesser curvature relatively straight.
  const body = range * (1 - smooth(8.3, 11.6, t));
  const fine = 0.5 + 0.5 * sin(23 * a + 2 * sin(2.5 * t + 10 * a) + 1.76 * t);
  const cross = 0.5 + 0.5 * cos(t * 16 + 1.3 * sin(a * 4 + t));
  const base = (0.055 + 0.08 * fine) * (1 - smooth(12, 14, t)) + 0.55 * cross * smooth(14, 15, t);
  if (!body) return base;
  const { broad, slack, along, spine } = ridge(t, a);
  // Round shoulders rather than a stack of parallel corrugations.
  // Where a major crest fades a lower, offset one takes its place.
  const rise = 0.5 + 0.5 * cos(spine);
  const crest = rise * rise * (2.46 - 1.46 * rise);
  const divide = 0.5 + 0.5 * sin(5 * a + 1.91 * t + sin(4 * t + 2 * a));
  const second = 0.5 + 0.5 * cos(19 * along - 2.15 * sin(4 * a + 0.95 * t) - 1.85 * sin(2.28 * t + 2 * a));
  const seam = 0.5 + 0.5 * cos(29 * along + 1.75 * sin(3.1 * t + a) + 2.1 * cos(4 * a - 2 * t));
  const strength = (0.62 + 0.38 * broad) * (0.86 + 0.11 * cos(4 * a + t) + 0.07 * sin(7 * a - 3.5 * t));
  const shoulder = crest * (0.78 - 0.44 * slack * divide);
  const fork = 0.54 * slack * divide * second * second * (1 - 0.27 * crest);
  return base + body * (0.075 + strength * (shoulder + fork + 0.09 * seam + 0.047 * fine));
}

export function foldNumber(target: string) {
  const n = Number(target.slice(5));
  return Number.isInteger(n) && n >= 1 && n <= 12 && target === "fold-" + n ? n : 0;
}

export function foldAt(t: number, a: number) {
  if (t < 3 || t > 10.4) return 0;
  const turns = ridge(t, a).spine / (2 * pi);
  return 1 + (((Math.round(turns) % 12) + 12) % 12);
}

export function foldLight(t: number, a: number, n: number) {
  const body = smooth(2.6, 3.6, t) * (1 - smooth(9.6, 10.9, t));
  if (!body) return 0;
  const distance = Math.abs(ridge(t, a).spine / (2 * pi) - (n - 1));
  const delta = Math.abs(distance - 12 * Math.round(distance / 12));
  return body * (1 - smooth(0.33, 0.7, delta));
}

// Find the top of each fold at a common cross section through the
// reservoir. Work in the unwrapped angle so the seam is continuous.
export function foldAngle(t: number, n: number) {
  const goal = 2 * pi * (n - 1);
  let a = goal / 12 - 0.41,
    b = goal / 12 + 0.41;
  for (let i = 0; i < 12; i++) {
    const mid = (a + b) / 2;
    if (ridge(t, mid).spine < goal) a = mid;
    else b = mid;
  }
  return (a + b) / 2;
}
