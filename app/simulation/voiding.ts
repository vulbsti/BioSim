// Teaching comparison, not a fitted pressure-flow relation.
// Same starting volume, same duration. Two different mechanisms are
// deliberately chosen to yield the same flow and residual volume.
export type OutletMode = "open" | "narrow" | "weak";
export const outletMode = (key: string | null | undefined): OutletMode =>
  key === "narrow" || key === "weak" ? key : "open";
const limit = (n: number) => Math.max(0, Math.min(1, n));
const integral = (u: number) => u * u * (3 - 2 * u);
const ramp = (lo: number, hi: number, x: number) => integral(limit((x - lo) / (hi - lo)));
export function voidAt(amount: number, time: number, mode: OutletMode) {
  const start = Math.max(0, amount),
    t = limit(time);
  const area = mode === "narrow" ? 0.62 : 1;
  const drive = mode === "weak" ? 0.62 ** 2 : 1;
  const fraction = area * Math.sqrt(drive);
  const duration = Math.max(9, Math.round(start / 11.65));
  const u = limit((t - 0.13) / 0.76),
    peak = 6 * u * (1 - u);
  const passed = start * fraction * integral(u);
  const flow = (start * fraction * peak) / (duration * 0.76);
  const relaxed = ramp(0.035, 0.145, t) * (1 - ramp(0.88, 0.998, t));
  const neck = ramp(0.07, 0.152, t) * (1 - ramp(0.89, 0.975, t));
  const squeeze = drive * ramp(0.113, 0.32, t) * (1 - ramp(0.68, 0.916, t));
  return {
    mode,
    start,
    area,
    drive,
    duration,
    seconds: duration * t,
    passed,
    remaining: start - passed,
    residual: start * (1 - fraction),
    flow,
    squeeze,
    relaxed,
    neck,
    amount: integral(u),
    phase: t,
  };
}
export type Outflow = ReturnType<typeof voidAt>;
