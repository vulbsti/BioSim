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
