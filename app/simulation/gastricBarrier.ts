// A local pulse across one section of adherent mucus. Adjacent bins
// transfer equal and opposite amounts. The buffer consumes one acid
// equivalent per bicarbonate equivalent. All units and times are relative.
// This is not a pH equation, tissue injury model or meal secretion rate.
// https://pubmed.ncbi.nlm.nih.gov/15591243/
// https://pubmed.ncbi.nlm.nih.gov/7076026/
export const bins = 36;
const count = 2400,
  stride = 6;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
function advance(x: Float64Array, d: number) {
  let last = 0;
  for (let i = 0; i < x.length; i++) {
    const next = i + 1 === x.length ? 0 : d * (x[i] - x[i + 1]);
    x[i] += last - next;
    last = next;
  }
}
// Envelope shared by the incoming color cue and the source term.
export const acidPulse = (t: number) => clamp((t - 0.045) * 12) * clamp((0.77 - t) * 13);
function response(low: boolean) {
  const series = [];
  const acid = new Float64Array(bins),
    base = Float64Array.from({ length: bins }, (_, i) => 0.92 * (i / (bins - 1)) ** 2);
  const reaction = new Float64Array(bins);
  let delivered = 0,
    supplied = base.reduce((a, b) => a + b),
    consumed = 0;
  for (let s = 0; s <= count; s++) {
    const t = s / count;
    if (s > 0) {
      const top = 0.019 * acidPulse(t);
      const bottom = 0.012 * (low ? 0.12 : 1);
      acid[0] += top;
      base[bins - 1] += bottom;
      delivered += top;
      supplied += bottom;
      advance(acid, 0.223);
      advance(base, 0.155);
      for (let j = 0; j < bins; j++) {
        const used = 0.23 * Math.min(acid[j], base[j]);
        reaction[j] = 0.91 * reaction[j] + used;
        acid[j] -= used;
        base[j] -= used;
        consumed += used;
      }
    }
    if (s % stride === 0)
      series.push({
        t,
        acid: acid.slice(),
        base: base.slice(),
        reaction: reaction.slice(),
        delivered,
        supplied,
        consumed,
      });
  }
  return series;
}
export type Barrier = ReturnType<typeof response>[number];
const runs: Array<Barrier[] | undefined> = [];
export function barrierAt(t: number, limited = false) {
  const a = (runs[+limited] ??= response(limited));
  return a[Math.round((a.length - 1) * clamp(t))];
}
export function sampleLayer(s: Barrier, z: number) {
  const i = Math.round(clamp(z) * (bins - 1));
  return { acid: s.acid[i], base: s.base[i], reaction: s.reaction[i] };
}
export function bufferReading(s: Barrier, depth: number) {
  const { acid, base, reaction } = sampleLayer(s, depth);
  return acid > 0.038
    ? "Acid present"
    : base > 0.038
      ? "Buffered"
      : reaction > 0.002
        ? "Reacting"
        : "Low signal";
}
