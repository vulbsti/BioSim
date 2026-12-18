// Positions refer to the fractional length of the organ of Corti from
// the basal (high-frequency) end. Greenwood human frequency-place map.
// This is a steady tone at a single illustrative level, not an audiogram.
export const pitches = [125, 250, 500, 1000, 2000, 4000] as const;
export function fromBase(hz: number) {
  return Math.max(0, Math.min(1, 1 - Math.log10(hz / 165.4 + 0.88) / 2.1));
}
export function tunedTo(position: number) {
  return 165.4 * (10 ** (2.1 * (1 - position)) - 0.88);
}
export function hearAt(hz: number, phase: number, linked: boolean) {
  const peak = fromBase(hz),
    angle = 2 * Math.PI * phase;
  const drive = Math.sin(angle);
  const piston = linked ? drive : 0;
  // A broader approach from the base and a rapid decline past the peak.
  // Colour follows the envelope. Displacement follows a repeating slow cycle.
  function response(at: number) {
    if (!linked) return 0;
    const dx = at - peak;
    return Math.exp(-0.5 * (dx / (dx < 0 ? 0.121 : 0.043)) ** 2);
  }
  function displacement(at: number) {
    return response(at) * Math.sin(angle - 2 * Math.PI * (at * 1.1 + 1.2 * at * at));
  }
  return { hz, phase, linked, drive, piston, peak, response, displacement };
}
export type Hearing = ReturnType<typeof hearAt>;
