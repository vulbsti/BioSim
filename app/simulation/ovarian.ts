// One illustrative cycle over 28 days. Hormones are drawn on independent
// relative scales. No conversion from a calendar date or a patient's result.
// Endotext, The Normal Menstrual Cycle and the Control of Ovulation, NBK279054.
const ramp = (a: number, b: number, x: number) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
export function ovarianAt(time: number, noSurge = false) {
  const day = 1 + 27 * Math.max(0, Math.min(time, 1));
  const growth = ramp(2, 13.9, day);
  const peak = ramp(11.8, 13, day) * (1 - ramp(13, 14.25, day));
  const lh = 0.09 + (noSurge ? 0 : 0.91 * peak);
  const release = noSurge ? 0 : ramp(13.6, 14.7, day);
  // The egg leaves a rupturing follicle, whose remaining cells form
  // the progesterone-producing corpus luteum. This example ends without
  // pregnancy. In the alternative the follicle subsides without release.
  const collapse = noSurge ? ramp(14.8, 22, day) : ramp(14.35, 15.5, day);
  const luteal = noSurge ? 0 : ramp(14.3, 17.8, day) * (1 - ramp(23, 28, day));
  const progesterone = 0.044 + (noSurge ? 0 : 0.93 * ramp(14.3, 20.8, day) * (1 - ramp(22, 27.5, day)));
  const estrogen =
    0.114 +
    0.88 * ramp(2.6, 12.2, day) * (1 - ramp(12.4, 15.7, day)) +
    (noSurge
      ? 0.25 * ramp(12.7, 16, day) * (1 - ramp(17, 25, day))
      : 0.45 * ramp(15.4, 20.6, day) * (1 - ramp(21, 27.5, day)));
  // Distinguish tissue grown under earlier estrogen from its later
  // secretory response. The assumed alternative is one possible pattern.
  const coil = noSurge ? 0 : ramp(15.1, 20.8, day) * (1 - 0.44 * ramp(24.5, 28, day));
  const secretion = noSurge ? 0 : ramp(16, 21, day) * (1 - ramp(24, 27.9, day));
  const shed = 1 - ramp(1, 4.9, day);
  const lining =
    0.18 +
    0.72 * shed +
    0.522 * ramp(4.1, 15.35, day) +
    0.286 * ramp(15.4, 22, day) * (noSurge ? 0 : 1) -
    (noSurge ? 0.091 * ramp(20, 28, day) : 0.082 * ramp(26.1, 28, day));
  const scar = noSurge ? 0 : ramp(24, 28, day);
  return {
    day,
    lh,
    progesterone,
    estrogen,
    growth,
    release,
    collapse,
    luteal,
    scar,
    coil,
    secretion,
    lining,
    shed,
    noSurge,
  };
}
export type OvarianFrame = ReturnType<typeof ovarianAt>;
export const cycleDay = (day: number) => (day - 1) / 27;
