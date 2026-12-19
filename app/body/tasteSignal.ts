function ramp(a: number, b: number, t: number) {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}
// A slowed explanation of one Type II cell response. The interval is a
// replay fraction, unrelated to absolute concentrations or neural latency.
export function tasteAt(t: number, held = false) {
  const contact = ramp(0.135, 0.259, t);
  const receptor = contact * ramp(0.23, 0.355, t);
  const cell = receptor * ramp(0.34, 0.515, t);
  const atp = held ? 0 : cell * ramp(0.49, 0.686, t);
  const nerve = atp * ramp(0.64, 0.75, t);
  return { t, contact, receptor, cell, atp, nerve, held };
}
export type TastePulse = ReturnType<typeof tasteAt>;
