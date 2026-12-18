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
// The exposure time is illustrative. The intestinal transport model
// continues to take up a well-mixed share of total protein.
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
