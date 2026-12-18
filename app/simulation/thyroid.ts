// A local eight-week teaching experiment. All three quantities are
// dimensionless ratios to their own resting values. No lab conversions.
// Assume unchanged binding and clearance, so the free T4 signal follows
// the circulating pool. 7 d T4 half-life (Endotext, NBK285558).
export type ThyroidCase = "steady" | "reduced";
export const thyroidDays = 56;
const perDay = 24;
const clearance = Math.LN2 / 7;
const reserve = (day: number, mode: ThyroidCase) => (mode === "reduced" && day >= 3 && day < 28 ? 0.5 : 1);
const release = (capacity: number, signal: number) => (capacity * 2 * signal) / (1 + signal);
function integrate(mode: ThyroidCase) {
  const samples = [];
  let hormone = 1,
    tsh = 1;
  for (let i = 0; i <= thyroidDays * perDay; i++) {
    const day = i / perDay,
      capacity = reserve(day, mode);
    const output = release(capacity, tsh);
    samples.push({ hormone, tsh });
    // Delayed change in pituitary drive, not the plasma lifetime of
    // TSH. Both the gain and the two-day response time are illustrative.
    const demand = Math.exp(4 * (1 - hormone));
    tsh += (demand - tsh) * -Math.expm1(-1 / (2 * perDay));
    hormone += (output - hormone) * -Math.expm1(-clearance / perDay);
  }
  return samples;
}
const runs = { steady: integrate("steady"), reduced: integrate("reduced") };
export function thyroidAt(t: number, mode: ThyroidCase = "reduced") {
  const day = Math.min(1, Math.max(0, t)) * thyroidDays;
  const time = day * perDay,
    i = Math.floor(time);
  const a = runs[mode][i],
    b = runs[mode][i + 1] ?? a;
  const hormone = a.hormone + (b.hormone - a.hormone) * (time - i);
  const tsh = a.tsh + (b.tsh - a.tsh) * (time - i);
  const capacity = reserve(day, mode);
  return { day, capacity, tsh, hormone, output: release(capacity, tsh) };
}
export type ThyroidState = ReturnType<typeof thyroidAt>;
