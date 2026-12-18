// Dimensionless sensory response to one sustained tone. The visible cycle
// is slowed, but the filter uses the input frequency in cycles per second.
// We show relative drive above rest, not individual vesicle or spike counts.
const tau = 2 * Math.PI;
const open = (tilt: number) => 1 / (1 + Math.exp(2.8 - 6.2 * tilt));
const rest = open(0);
export function transduction(hz: number, phase: number, envelope: number, release: boolean) {
  const angle = tau * phase;
  // Use local fluid motion to bend the free inner bundle. This simplified
  // quadrature relation is illustrative, not a model of cochlear micromechanics.
  const bend = envelope * Math.cos(angle);
  const gates = open(bend);
  // Exponential weighting over a repeated cycle. Normalizing the weights
  // sums the entire periodic history, including across a scrub to 0 degrees.
  // Representative 2 kHz low-pass corner (Fettiplace, 2017).
  let total = 0,
    charge = 0;
  const samples = 64,
    a = Math.exp((-tau * 2000) / (hz * samples));
  let w = 1;
  for (let i = 0; i < samples; i++) {
    total += w;
    charge += w * open(envelope * Math.cos(angle - (tau * i) / samples));
    w *= a;
  }
  const voltage = Math.max(0, (charge / total - rest) / (1 - rest));
  const calcium = voltage ** 1.35;
  const output = release ? calcium : 0;
  return { phase, envelope, bend, gates, voltage, calcium, output, release };
}
export type Transduction = ReturnType<typeof transduction>;
