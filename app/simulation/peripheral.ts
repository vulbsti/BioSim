import type { BodyState } from "./types";

// A supplied example of insulin already arriving in venous blood.
// Time and height are chosen solely for a visible comparison. The
// tissue replay, readings and real-world doses do not set this input.
const begin = 6,
  crest = 24,
  end = 84;
export function exampleInputRate(minute: number) {
  if (!(minute > begin && minute < end)) return 0;
  return 0.5 * (minute <= crest ? (minute - begin) / (crest - begin) : (end - minute) / (end - crest));
}

// Integral of the two linear pieces, in minutes of resting secretion.
// Exact also when a solver step straddles an endpoint.
function total(t: number) {
  if (t <= begin) return 0;
  if (t < crest) return (0.25 * (t - begin) ** 2) / (crest - begin);
  const all = 0.25 * (end - begin);
  return t < end ? all - (0.25 * (end - t) ** 2) / (end - crest) : all;
}
export function inputDuring(start: number, minutes: number) {
  return total(start + minutes) - total(start);
}
export function addPeripheralExample(s: BodyState) {
  if (s.time !== 0 || s.peripheralInsulin) throw new Error("Begin peripheral comparison on a fresh body");
  s.peripheralInsulin = {
    initial: s.hormoneAmount.insulin.reduce((a, b) => a + b, 0),
    delivered: 0,
    pancreas: 0,
    cleared: 0,
  };
}
