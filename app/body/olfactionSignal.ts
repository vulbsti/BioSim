import { flavorAt } from "./flavorReplay";
function progress(a: number, b: number, t: number) {
  const n = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return n * n * (3 - 2 * n);
}
// Slow down the interval from exhalation to the odor response in the
// previous view. Both use the same switch and odor-delivery curve.
export function olfactionAt(t: number, pinched = false) {
  const breath = flavorAt(0.294 + 0.63 * t, pinched);
  const binding = breath.roof * progress(0.33, 0.5, t);
  const response = breath.smell * progress(0.415, 0.57, t);
  const signal = pinched ? -1 : 1.37 * progress(0.555, 1.025, t) - 0.16;
  return { t, pinched, breath, binding, response, signal };
}
export type OdorState = ReturnType<typeof olfactionAt>;
