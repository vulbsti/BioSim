// Stimulation recruits tubulovesicular membrane and its H+/K+ pumps to
// the canaliculus. The two operations are separable in the illustration.
// https://doi.org/10.1152/physrev.00016.2019
// https://pubmed.ncbi.nlm.nih.gov/8386569/
//
// Dimensionless progress and colour weights, with deliberately staggered
// onsets. No conversion to acid volume, meal pH or pepsin activity.
function ease(a: number, b: number, t: number) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
export function parietalAt(time: number, blocked = false) {
  const t = Math.max(0, Math.min(1, time));
  const delivery = ease(0.06, 0.58, t);
  const membrane = ease(0.2, 0.63, t);
  const acid = blocked ? 0 : membrane * ease(0.35, 0.72, t);
  return { t, delivery, membrane, acid, outlet: acid * ease(0.65, 0.86, t) };
}
