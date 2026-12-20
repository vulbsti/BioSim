// One illustrative pulse spread through a blink. Time and the thickness
// of the liquid are exaggerated. Fractions below account for added water
// only. The pre-existing tear film is always present.
import { smooth } from "./tissue";

export function tearAt(phase: number, closed = false) {
  const t = Math.max(0, Math.min(1, phase));
  const blink = smooth(0.15, 0.32, t) * (1 - smooth(0.34, 0.53, t));
  const made = smooth(0.012, 0.23, t);
  const spread = smooth(0.14, 0.53, t);
  // Follow a single excess through the main surfaces. Transfer an amount
  // into the corner only after it has left the upper lid.
  const collected = 0.78 * smooth(0.29, 0.59, t);
  const entered = closed ? 0 : 0.74 * smooth(0.38, 0.71, t);
  const drained = closed ? 0 : 0.74 * smooth(0.57, 0.95, t);
  const spill = Math.max(0, collected - entered - 0.48);
  const corner = collected - entered - spill;
  return {
    t,
    closed,
    blink,
    made,
    spread,
    entered,
    drained,
    spill,
    corner,
    surface: made - collected,
    duct: entered - drained,
    // The excess gathers at the margin before moving down the cheek.
    slide: spill > 0 ? smooth(0.57, 0.99, t) : 0,
  };
}
export type TearState = ReturnType<typeof tearAt>;

// Local coordinates for one eye. Positive x is toward the temple.
// The two edges meet all the way across the curved front on closure.
export function lidY(x: number, upper: boolean, blink: number) {
  const u = Math.min(1, Math.max(0, (x + 10.7) / 23.6)),
    w = Math.pow(Math.sin(Math.PI * u), 0.71);
  const line = -2.36 + 2.8 * u;
  const travel = upper ? 6.25 : -4.52;
  return line + w * (travel * (1 - blink) - 2.65 * blink);
}
export function eyeZ(x: number, y: number) {
  const r = x * x + y * y;
  const socket = 10.12 - 0.014 * r;
  const white = Math.sqrt(Math.max(0.01, 12.63 * 12.63 - r));
  const cornea = 6.71 + Math.sqrt(Math.max(0.01, 7.67 * 7.67 - r));
  return Math.max(socket, white, cornea) + 4 * smooth(-6.6, -10.7, x);
}
