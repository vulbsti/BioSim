import type { BodyState } from "./types";

// The meal tracer stays in 'intestinal lumen' through all three forms.
// These are subsets measured as original dietary lipid equivalent in grams.
// The reservoir is a separate dimensionless teaching example. The clocks
// below describe a fictional response, not measured bile or enzyme doses.
// https://pmc.ncbi.nlm.nih.gov/articles/PMC2692399/
export function startDigestion() {
  return { reserve: 1, discharging: 0, dispersed: 0, products: 0, split: 0, activity: 1 };
}
export function lipaseActivity(s: BodyState) {
  return s.enzymes.lipase * s.duodenum.activity;
}
export function coarseFat(s: BodyState) {
  return Math.max(0, s.gut.fat - s.duodenum.dispersed - s.duodenum.products);
}
// dt in minutes. Return the portion ready to cross into the wall this step.
// The caller removes just that mass from the gut and accounts for transport.
export function processFat(s: BodyState, dt: number) {
  const pool = s.duodenum;
  const load = s.gut.fat + s.gut.protein;
  const response = load / (load + 5);
  // A loaded gut favors gallbladder discharge. At low stimulation bile
  // can replenish the store. There is background delivery from the liver.
  const delivered = pool.reserve * -Math.expm1((-response * dt) / 38);
  const refill = (1 - pool.reserve) * -Math.expm1((-(1 - response) * dt) / 100);
  pool.reserve += refill - delivered;
  pool.discharging = dt > 0 ? delivered / dt : 0;
  const bile = 0.45 + 38 * pool.discharging;
  const dispersed = coarseFat(s) * -Math.expm1((-dt * bile) / 2.8);
  pool.dispersed += dispersed;
  // Lipase acts on the surface. Keep the previous aggregate maximum
  // and half-saturation as assumptions for accessible triglycerides.
  const split = Math.min(
    pool.dispersed,
    ((0.3 * lipaseActivity(s) * pool.dispersed) / (10 + pool.dispersed)) * dt,
  );
  pool.dispersed -= split;
  pool.split += split;
  pool.products += split;
  // Transit of products to the surface, uptake and packaging are lumped.
  const uptake = pool.products * -Math.expm1((-dt * bile) / 1.8);
  pool.products -= uptake;
  return uptake;
}
