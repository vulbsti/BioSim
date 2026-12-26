// Fictional timed collections from one stimulated duct. A whole-mouth
// value would include the other glands and cannot substitute here.
export type SalivaSample = "example" | "a" | "b";
export type DuctCollection = {
  source: "left parotid" | "right parotid" | "whole mouth";
  stimulated: boolean;
  volumeMl: number;
  minutes: number;
};
export const parotidSamples: Record<SalivaSample, DuctCollection | undefined> = {
  example: undefined,
  a: { source: "left parotid", stimulated: true, volumeMl: 0.72, minutes: 2 },
  b: { source: "left parotid", stimulated: true, volumeMl: 0.18, minutes: 2 },
};
export function flowRate(sample?: DuctCollection) {
  if (
    !sample ||
    sample.source !== "left parotid" ||
    !sample.stimulated ||
    !Number.isFinite(sample.volumeMl) ||
    !Number.isFinite(sample.minutes) ||
    sample.minutes <= 0 ||
    sample.volumeMl < 0
  )
    return;
  return sample.volumeMl / sample.minutes;
}
export function indicator(mode: SalivaSample) {
  const value = flowRate(parotidSamples[mode]);
  const label = value === undefined ? "No sample" : mode.toUpperCase() + " · " + value.toFixed(2) + " mL/min";
  // Hold the replay speed constant. Strand area and local patch area
  // represent relative output. The unmeasured view is only illustrative.
  const width = value === undefined ? 1 : Math.sqrt(value / 0.36);
  return { value, label, width };
}
export function sampleOf(key: string): SalivaSample {
  return key === "a" || key === "b" ? key : "example";
}
