import type { Frame } from "./model";

// The clock covers one traverse of the *window*, in slowed illustration
// time. Four successive positions repeat across a wider field of 12 cells.
// One cell drops its load over the fold near x = -0.6 at phase 0.22.
export const samples = 12;
export const perWindow = 4;
export const middleRelease = 0.435;
export function transitFraction(phase: number, i: number) {
  return ((i + perWindow * (phase - 0.22)) / samples + middleRelease + 1) % 1;
}
export function passageSeconds(flow: number) {
  return 10.7 / (0.73 + 0.394 * Math.sqrt(Math.max(0, flow)));
}
export function passageLabel(phase: number) {
  return phase < 0.22
    ? "In blood"
    : phase < 0.46
      ? "At wall"
      : phase < 0.72
        ? "Into fibre"
        : phase < 0.9
          ? "In use"
          : "Leaving";
}

// Split the actual inlet into oxygen that stays in blood and oxygen
// that crosses into muscle. The last icon in each set is fractional.
// In recovery both ends may round to four whole icons.
export function oxygenShares(f: Pick<Frame, "content" | "muscleOutlet">) {
  const inlet = Math.max(0, f.content),
    outlet = Math.max(0, Math.min(f.muscleOutlet, inlet));
  const step = Math.max(201 / 4, inlet / 5);
  const packets = (amount: number) => {
    const units = amount / step;
    return Array.from({ length: Math.ceil(units) }, (_, i) => Math.min(1, units - i));
  };
  return { bound: packets(outlet), offload: packets(inlet - outlet), step };
}
