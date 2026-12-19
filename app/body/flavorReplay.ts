const ease = (a: number, b: number, t: number) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
// One illustrative bite containing sugar and volatile aroma compounds.
// Closing the nasal route removes only delivery by exhaled air. There is
// no calculation of detection thresholds or of the perceived flavor.
export function flavorAt(t: number, pinched = false) {
  const wet = ease(0.01, 0.29, t);
  const taste = wet * ease(0.1, 0.32, t);
  const release = ease(0.04, 0.27, t) * (1 - ease(0.71, 1, t));
  const breath = ease(0.21, 0.45, t) * (1 - ease(0.77, 0.97, t));
  const airflow = pinched ? 0 : breath;
  const roof = pinched ? 0 : ease(0.51, 0.68, t) * (1 - ease(0.8, 0.98, t));
  const smell = pinched ? 0 : ease(0.56, 0.75, t) * (1 - ease(0.9, 1, t) * 0.8);
  return { wet, taste, release, airflow, roof, smell, t, pinched };
}
export type FlavorState = ReturnType<typeof flavorAt>;
