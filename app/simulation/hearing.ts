import { transduction } from "./hairCell";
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
// Read the hit on the traced seam, rather than projecting the input tone
// to every hit. A narrow target at the centre of the driven band selects
// that exact example. Elsewhere use the same continuous place map.
export function placeHz(u: number) {
  return Math.round(tunedTo(Math.max(0, Math.min(1, u))));
}
export function readSite(raw: string | null) {
  const value = Number(raw);
  return Number.isInteger(value) && value >= placeHz(1) && value <= placeHz(0) ? value : undefined;
}
const delay = (u: number) => u * 1.1 + 1.2 * u * u;
export function hearAt(hz: number, phase: number, linked: boolean, siteHz = hz, release = true) {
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
    return response(at) * Math.sin(angle - 2 * Math.PI * delay(at));
  }
  const site = fromBase(siteHz),
    at = delay(site);
  const hair = transduction(hz, phase - at, response(site), release);
  const openAngle = Math.round(360 * (at % 1)) % 360;
  return { hz, phase, linked, drive, piston, peak, response, displacement, site, siteHz, openAngle, hair };
}
export type Hearing = ReturnType<typeof hearAt>;
