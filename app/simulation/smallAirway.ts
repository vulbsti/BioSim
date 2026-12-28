// One representative expandable unit fed by a single small airway.
// Fractional volumes are relative to its open-branch tidal excursion.
// The host model supplies the rhythm. This what-if does not change
// either lung's measured or simulated aggregate gas transfer.
export const inhaleShare = 0.42;
export const limitNarrowing = 50;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};
export function diameterFraction(u: number, narrow: number) {
  return 1 - 0.01 * narrow * ease((u - 0.13) / 0.28) * ease((0.89 - u) / 0.26);
}
export function inspiration(p: number) {
  const angle = Math.PI * (p < inhaleShare ? p / inhaleShare : (1 - p) / (1 - inhaleShare));
  return (1 - Math.cos(angle)) * 0.5;
}
export function chamber(rate: number, narrowing: number) {
  const narrow = Number.isFinite(narrowing) ? Math.min(limitNarrowing, Math.max(0, narrowing)) : 0;
  const breaths = Number.isFinite(rate) && rate > 0 ? rate : 12;
  // Idealized laminar tube. Add short slices in series. The minimum
  // diameter and throat length match the illustration before corrugation.
  let relative = 0;
  const steps = 300;
  for (let i = 0; i < steps; i++) relative += 1 / diameterFraction((i + 0.5) / steps, narrow) ** 4 / steps;
  const base = 0.12,
    tau = base * relative,
    dt = 60 / (steps * breaths);
  const decay = Math.exp(-dt / tau);
  const target = Array.from({ length: steps + 1 }, (_, i) => inspiration(i / steps));
  // V + tau V' = Vopen + tauOpen Vopen'. Hold the same driving
  // pressure and compliance. Solve the error, with V(0) = V(1 cycle).
  function integrate(start: number) {
    let delta = start;
    const result = [delta];
    for (let i = 0; i < steps; i++) {
      const slope = (target[i + 1] - target[i]) / dt;
      delta = delta * decay + (base - tau) * slope * (1 - decay);
      result.push(target[i + 1] + delta);
    }
    return result;
  }
  const first = integrate(0)[steps] / (1 - Math.exp((-steps * dt) / tau));
  const volume = integrate(first);
  const max = Math.max(...volume),
    min = Math.min(...volume);
  return {
    narrow,
    breaths,
    relative,
    tau,
    volume,
    excursion: max - min,
    minimum: min,
    peak: volume.indexOf(max) / steps,
  };
}
export type Airway = ReturnType<typeof chamber>;
export function regionAt(unit: Airway, phase: number) {
  // The open reference has an exact turning point at both ends of
  // inspiration. A forward difference would show exhalation at the
  // peak and a little inhalation while the chest is still.
  if (!unit.narrow) {
    const p = clamp(phase);
    const duration = p < inhaleShare ? inhaleShare : 1 - inhaleShare;
    const t = p < inhaleShare ? p : p - 1;
    const flow =
      p === 0 || p === inhaleShare || p === 1
        ? 0
        : (Math.sin((Math.PI * t) / duration) * Math.PI) / (2 * duration);
    return { fill: inspiration(p), flow };
  }
  const last = unit.volume.length - 1;
  const x = clamp(phase) * last;
  const i = Math.min(last - 1, Math.floor(x));
  const d = unit.volume[i + 1] - unit.volume[i];
  return { fill: unit.volume[i] + (x - i) * d, flow: d * last };
}
