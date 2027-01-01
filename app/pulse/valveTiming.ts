import type { HeartCycle, Valve } from "../simulation/heart";

// Some high-rate cycles contain a second, brief opening at the end of the beat.
// Keep all open spans, including those that wrap through phase zero.
type Window = { start: number; count: number };
const cache = new WeakMap<Uint8Array, Window[]>();
export function openings(samples: Uint8Array) {
  const saved = cache.get(samples);
  if (saved) return saved;
  const n = samples.length,
    spans: Window[] = [];
  for (let i = 0; i < n; i++) {
    if (!samples[i] || samples[(i + n - 1) % n]) continue;
    let count = 1;
    while (count < n && samples[(i + count) % n]) count++;
    spans.push({ start: i, count });
  }
  if (!spans.length && samples[0]) spans.push({ start: 0, count: n });
  spans.sort((a, b) => b.count - a.count);
  cache.set(samples, spans);
  return spans;
}
// Follow the broadest opening, including a span crossing phase zero.
// Keep the two ends just inside the opening during an illustrated trip.
export function throughValve(cycle: HeartCycle, valve: Valve, progress: number) {
  const span = openings(cycle.open[valve])[0];
  if (!span) return;
  const u = Math.max(0, Math.min(1, progress));
  return ((span.start + span.count * (0.14 + 0.82 * u)) % cycle.samples) / cycle.samples;
}
export function midpoint(cycle: HeartCycle, valve: Valve) {
  const longest = openings(cycle.open[valve])[0];
  if (!longest) return null;
  return ((longest.start + longest.count / 2) % cycle.samples) / cycle.samples;
}
export function progress(cycle: HeartCycle, valve: Valve, phase: number) {
  const position = phase * cycle.samples;
  for (const span of openings(cycle.open[valve])) {
    let offset = position - span.start;
    if (offset < 0) offset += cycle.samples;
    if (offset < span.count) return offset / span.count;
  }
  return null;
}

// The ideal valve in the solver can already pass much of a stroke
// during a fixed time ramp. Let the growing stream lead the leaflets.
// Use the largest volume per equal interval so far, as a fraction of
// the peak in *this* opening. Its square root is a visual width cue,
// not a measured orifice or a second input to the circulation model.
const rises = new WeakMap<Window, Float32Array>();
function rise(span: Window, passed: Float32Array, x: number) {
  let width = rises.get(span);
  if (!width) {
    const n = passed.length - 1;
    width = new Float32Array(span.count + 1);
    for (let j = 0; j < span.count; j++) {
      const i = (span.start + j) % n;
      width[j + 1] = Math.max(width[j], passed[i + 1] - passed[i]);
    }
    const peak = width[span.count];
    if (peak > 0) for (let j = 1; j <= span.count; j++) width[j] = Math.sqrt(width[j] / peak);
    rises.set(span, width);
  }
  const i = Math.floor(x);
  return width[i] + (width[i + 1] - width[i]) * (x - i);
}
// Morph entirely within each opening. Keep the gentle trailing edge
// and a full pose at the middle even if the flow has a second peak.
export function swing(cycle: HeartCycle, valve: Valve, phase: number) {
  const n = cycle.samples;
  for (const span of openings(cycle.open[valve])) {
    const { start, count } = span;
    const x = (phase * n - start + n) % n;
    if (x >= count) continue;
    const ramp = Math.min(0.4 * count, (0.04 * cycle.point.heartRate * n) / 60);
    const u = Math.min(1, x / ramp, (count - x) / ramp);
    const timed = u * u * (3 - 2 * u);
    return x < ramp ? Math.max(timed, rise(span, cycle.passed[valve], x)) : timed;
  }
  return 0;
}
export const across = {
  mitral: ["la", "lv", "Left atrium", "Left ventricle"],
  aortic: ["lv", "aorta", "Left ventricle", "Aorta"],
  tricuspid: ["ra", "rv", "Right atrium", "Right ventricle"],
  pulmonary: ["rv", "pulmonaryArtery", "Right ventricle", "Pulmonary artery"],
} as const;
