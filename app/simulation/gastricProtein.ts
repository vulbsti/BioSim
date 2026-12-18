import type { BodyState } from "./types";

// An optional, explicitly clamped lumen condition for the teaching view.
// 40% is a rounded scenario coefficient near one human pepsin activity
// comparison at 37°C, pH 4 vs 2. The assay substrate and temperature matter.
// It is not a universal pH curve or a way to infer secretion from symptoms.
// https://pmc.ncbi.nlm.nih.gov/articles/PMC12996343/
export function activePepsin(s: BodyState) {
  return s.enzymes.pepsin * (s.gastric.fixedPH === 4 ? 0.4 : 1);
}

// These subsets keep the original protein-equivalent mass. No nutrient
// enters blood when a protein strand is split within the stomach.
// The exposure times are illustrative. Some fragments reach the
// intestine in this intermediate state. Further cleavage happens there.
export function cleave(s: BodyState, dt: number, mixing: number) {
  const g = s.gastric;
  const intact = Math.max(0, s.stomach.protein - g.short);
  const cut = intact * -Math.expm1((-dt * activePepsin(s) * mixing) / 80);
  g.short += cut;
  g.cleaved += cut;
}
export function passProtein(s: BodyState, leaving: number) {
  if (!s.stomach.protein) return;
  const g = s.gastric;
  const peptides = g.short * (leaving / s.stomach.protein);
  g.short -= peptides;
  g.intestinalShort += peptides;
}

// Three disjoint pools in one intestinal lumen. The source of an
// intermediate fragment may be gastric or intestinal. The endpoint
// combines single amino acids and di/tripeptides. Enterocyte processing
// is included in uptake. Only amino acid equivalents enter portal blood.
// https://pmc.ncbi.nlm.nih.gov/articles/PMC6900003/
export function intestinalProtease(s: BodyState) {
  return s.enzymes.protease * s.gastric.pancreaticActivity;
}
export function longInGut(s: BodyState) {
  return Math.max(0, s.gut.protein - s.gastric.intestinalShort - s.gastric.ready);
}
export function processProtein(s: BodyState, dt: number) {
  const g = s.gastric;
  const activity = intestinalProtease(s);
  // Assumed minutes for preliminary cuts and final hydrolysis. Pepsin
  // affects the mixture entering here. It is not active in this step.
  const fragments = longInGut(s) * -Math.expm1((-dt * activity) / 8);
  const products = g.intestinalShort * -Math.expm1((-dt * activity) / 7);
  // Use only products present at the start of the interval. Preserve the
  // previous nominal maximum and half-saturation for wall uptake.
  const taken = Math.min(g.ready, (dt * 0.45 * g.ready) / (12 + g.ready));
  g.intestinalShort += fragments - products;
  g.ready += products - taken;
  g.processed += products;
  return taken;
}
