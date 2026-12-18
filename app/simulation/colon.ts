/** A later, local pulse experiment, with time in hours after a synthetic meal.
 * Follow a sample of material leaving the stomach during the simulated window.
 * The carrier fluid and the optional fermentable tag are additional assay inputs.
 * They never enter the dietary glucose inventory or the short body water balance.
 */
export const carrier = 150; // mL of ileal fluid
export const fibreDose = 8; // g of fermentable tracer
export const smallBowelDelay = 4; // hours from gastric exit to caecum, assumed
export const residence = [20, 8] as const;

type Arrival = { hour: number; share: number };
type Sample = { time: number; stomach: number };
// The same emptying fraction applies to all three solid nutrients. Use the
// carbohydrate inventory as the time distribution, without consuming it.
export function arrivals(frames: readonly Sample[]): Arrival[] {
  const total = frames.length && frames[0].stomach - frames[frames.length - 1].stomach;
  if (!(total > 0)) return [];
  const aliquots: Arrival[] = [];
  for (let i = 1; i < frames.length; i++) {
    const loss = frames[i - 1].stomach - frames[i].stomach;
    if (loss > 0) aliquots.push({ hour: smallBowelDelay + frames[i].time / 3600, share: loss / total });
  }
  return aliquots;
}

export function colonAt(pulses: readonly Arrival[], hour: number, fast: boolean, withFibre: boolean) {
  const duration = residence[fast ? 1 : 0];
  let filled = 0,
    passed = 0,
    distance = 0;
  let water = 0,
    recovered = 0,
    retained = 0;
  let fibre = 0,
    fermented = 0,
    residue = 0;
  let breakdown = 0,
    uptake = 0;
  for (const a of pulses) {
    if (hour < a.hour) break;
    const age = Math.min(duration, hour - a.hour),
      atEnd = age >= duration;
    const incoming = carrier * a.share,
      dose = withFibre ? fibreDose * a.share : 0;
    // First-order removal during contact with the colon. Analytical so that
    // going backwards or changing playback speed cannot add another transfer.
    const fluid = incoming * Math.exp(-age / 9);
    const remaining = dose * Math.exp(-age / 12);
    filled += a.share;
    distance += (a.share * age) / duration;
    recovered += incoming - fluid;
    fermented += dose - remaining;
    if (atEnd) {
      passed += a.share;
      retained += fluid;
      residue += remaining;
    } else {
      water += fluid;
      fibre += remaining;
      breakdown += remaining / 12;
      uptake += fluid / 9;
    }
  }
  return {
    hour,
    fast,
    withFibre,
    duration,
    filled,
    passed,
    progress: filled > 0 ? distance / filled : 0,
    water,
    recovered,
    retained,
    uptake,
    fibre,
    fermented,
    residue,
    breakdown,
  };
}
export type ColonState = ReturnType<typeof colonAt>;
