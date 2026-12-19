// One local acquisition aligned to release, independent of the exercise
// clock. Positive is toward the heart. No personal records are loaded.
export const traceSeconds = 2.5;
export const releaseAt = 0.8;
type Reading = readonly [second: number, velocity: number | null];
export type LocalDuplex = {
  site: "right popliteal vein";
  unit: "cm/s";
  source: "fictional";
  uncertainty: null;
  protocol: "standing, release after calf compression";
  release: number;
  values: readonly Reading[];
};
export type ValveView = "paired" | "a" | "b" | "missing";
export function valveView(id?: string): ValveView {
  return id === "a" || id === "b" || id === "missing" ? id : "paired";
}
export function checkDuplex(s: LocalDuplex) {
  if (
    s.unit !== "cm/s" ||
    s.site !== "right popliteal vein" ||
    s.release !== releaseAt ||
    s.protocol !== "standing, release after calf compression"
  )
    throw Error("Incompatible local recording");
  if (
    s.values[0]?.[0] !== 0 ||
    s.values.at(-1)?.[0] !== traceSeconds ||
    !s.values.some(([sec]) => sec === s.release)
  )
    throw Error("Unaligned recording");
  let last = -1;
  for (const [t, v] of s.values) {
    if (!Number.isFinite(t) || t <= last || (v !== null && !Number.isFinite(v)))
      throw Error("Invalid local sample");
    last = t;
  }
  return s;
}
const before: Reading[] = [
  [0, 1.6],
  [0.15, 1.4],
  [0.25, 6.9],
  [0.36, 13.1],
  [0.48, 11.7],
  [0.61, 8.1],
  [0.74, 2.3],
  [releaseAt, 0],
];
const example = (after: Reading[]) =>
  checkDuplex({
    site: "right popliteal vein",
    source: "fictional",
    unit: "cm/s",
    uncertainty: null,
    protocol: "standing, release after calf compression",
    release: releaseAt,
    values: [...before, ...after],
  });
export const shortTrace = example([
  [0.845, -2.6],
  [0.89, -3.3],
  [0.95, -1.8],
  [1, 0],
  [1.4, 0],
  [1.9, 0],
  [2.5, 0],
]);
export const longTrace = example([
  [0.845, -2.6],
  [0.89, -3.3],
  [1.08, -5.2],
  [1.28, -4.1],
  [1.75, -3.2],
  [1.96, -1.3],
  [2.1, 0],
  [2.5, 0],
]);
export const interrupted = example([
  [0.845, null],
  [2.5, null],
]);
export function pairFor(mode: ValveView) {
  return [shortTrace, mode === "missing" ? interrupted : longTrace] as const;
}

// Integrate the piecewise linear samples only where observed. Distance
// is used as a visual displacement cue. A local Doppler velocity is not
// the cross-sectional average and cannot give volume flow on its own.
export function sampleDuplex(trace: LocalDuplex, at: number) {
  const t = Math.max(0, Math.min(at, traceSeconds)),
    v = trace.values;
  let distance = 0,
    backward = 0;
  for (let i = 1; i < v.length; i++) {
    const [a, p] = v[i - 1],
      [b, q] = v[i];
    if (t <= a) break;
    if (p === null || q === null) return null;
    const dt = Math.min(t, b) - a;
    const speed = p + ((q - p) * dt) / (b - a);
    distance += (dt * (p + speed)) / 2;
    if (a >= trace.release) {
      if ((p < 0 && speed <= 0) || (p <= 0 && speed < 0)) backward += dt;
      else if (speed * p < 0) backward += (dt * -Math.min(speed, p)) / Math.abs(speed - p);
    }
    if (t <= b) return { speed, distance, backward };
  }
  return { speed: v[0][1]!, distance, backward };
}
export function duplexAt(mode: ValveView, t: number) {
  const seconds = Math.max(0, Math.min(1, t)) * traceSeconds;
  const traces = pairFor(mode);
  function read(row: LocalDuplex) {
    const sample = sampleDuplex(row, seconds);
    if (!sample) return null;
    // The report supplies direction and timing. Leaflet positions are
    // one illustration consistent with those cues, never ultrasound geometry.
    const magnitude = Math.min(1, Math.abs(sample.speed) / 10);
    const reverse = seconds > row.release;
    const seal = sample.speed === 0 && seconds > row.release;
    const opening = seal
      ? 0
      : reverse
        ? seconds < 0.89
          ? 0.24 + 0.12 * Math.sqrt(magnitude)
          : 0.54 * Math.sqrt(magnitude)
        : 0.24 + 0.62 * Math.sqrt(magnitude);
    return { ...sample, opening };
  }
  return { seconds, a: read(traces[0])!, b: read(traces[1]) };
}
