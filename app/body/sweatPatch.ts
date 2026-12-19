// Two fictional collections from the same area of forearm. The third
// example preserves B's volume and chloride when sodium was not reported.
export type PatchId = "a" | "b" | "incomplete";
export type Solute = "sodium" | "chloride";
export const primary: Record<Solute, number> = { sodium: 140, chloride: 120 };
interface Collection {
  ml: number;
  sodium: number | null;
  chloride: number | null;
}
const examples: Record<PatchId, Collection> = {
  a: { ml: 0.1, sodium: 25, chloride: 20 },
  b: { ml: 0.25, sodium: 50, chloride: 45 },
  incomplete: { ml: 0.25, sodium: null, chloride: 45 },
};
export function patchId(id?: string): PatchId {
  return id === "b" || id === "incomplete" ? id : "a";
}
export function saltBalance(ion: Solute, sample: Collection) {
  const concentration = sample[ion];
  if (concentration == null) return null;
  const source = primary[ion];
  // Concentration in mmol/L multiplied by volume in mL gives micromoles.
  // The schematic duct assumes little water exchange and no collection loss.
  const entered = source * sample.ml,
    exited = concentration * sample.ml;
  return {
    source,
    concentration,
    entered,
    exited,
    returned: entered - exited,
    retained: 1 - concentration / source,
  };
}
export function localSweat(id: PatchId) {
  const sample = examples[id],
    minutes = 15,
    areaCm2 = 25;
  return {
    minutes,
    areaCm2,
    ml: sample.ml,
    ulPerMin: (sample.ml * 1000) / minutes,
    sodium: saltBalance("sodium", sample),
    chloride: saltBalance("chloride", sample),
  };
}
