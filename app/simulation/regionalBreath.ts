// Two regional impedance traces from the same transverse chest plane.
// Samples are evenly spaced within one breath, relative to each side's
// own end-expiratory baseline and maximum. No absolute volumes or airflow.
export type BeltSample = {
  right: readonly number[];
  left: readonly number[];
};

export const exampleBelt: BeltSample = {
  right: [
    0, 0.06, 0.21, 0.46, 0.73, 0.92, 1, 0.96, 0.85, 0.72, 0.58, 0.44, 0.34, 0.26, 0.2, 0.14, 0.09, 0.05, 0.02,
    0.005, 0,
  ],
  left: [
    0, 0.008, 0.035, 0.08, 0.15, 0.24, 0.36, 0.51, 0.66, 0.82, 0.95, 1, 0.97, 0.86, 0.71, 0.54, 0.38, 0.24,
    0.12, 0.04, 0,
  ],
};

function at(trace: readonly number[], phase: number) {
  const pos = Math.max(0, Math.min(1, phase)) * (trace.length - 1);
  const i = Math.min(Math.floor(pos), trace.length - 2);
  const from = trace[i],
    delta = trace[i + 1] - from;
  return {
    height: from + (pos - i) * delta,
    trend: pos === 0 || pos === trace.length - 1 || (pos === i && from === 1) ? 0 : Math.sign(delta),
  };
}

export function beltAt(sample: BeltSample | undefined, phase: number) {
  if (!sample) return;
  return { right: at(sample.right, phase), left: at(sample.left, phase) };
}
