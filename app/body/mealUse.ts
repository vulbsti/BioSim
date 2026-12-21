import type { Frame, Metric } from "./model";
import type { Organ, Nutrient } from "../simulation/types";

// These six beds have corresponding surfaces on the overview. Skin,
// adipose and the combined endocrine/other bed remain in the total.
export const mappedBeds = [
  "brain",
  "heart",
  "liver",
  "kidneys",
  "gut",
  "muscle",
] as const satisfies readonly Organ[];
export type MappedBed = (typeof mappedBeds)[number];
export function mappedBed(k: string): k is MappedBed {
  return (mappedBeds as readonly string[]).includes(k);
}
export function mealFuel(key?: Metric): Nutrient | undefined {
  if (key === "mealUsed") return "glucose";
  if (key === "proteinUsed") return "aminoAcids";
  if (key === "fatUsed") return "lipids";
}
export function used(f: Frame, bed: Organ, fuel: Nutrient) {
  return f.usedBy[bed]?.[fuel] ?? 0;
}
export function amount(g: number) {
  if (!(g > 0)) return "0 g";
  if (g < 0.001) return "<1 mg";
  return g < 1 ? Math.round(g * 1000) + " mg" : g.toFixed(2) + " g";
}

export function usageNote(f: Frame, key: Metric) {
  const fuel = mealFuel(key);
  if (!fuel) return;
  const total = f[key];
  if (fuel === "aminoAcids")
    return {
      title: "Making sugar",
      note:
        total > 0
          ? "The liver has used " +
            amount(total) +
            " of this meal’s amino acids to make sugar. This counts the starting material."
          : "The liver has yet to draw on amino acids from this meal to make sugar. Try adding a walk.",
    };
  const other = used(f, "skin", fuel) + used(f, "adipose", fuel) + used(f, "endocrine", fuel);
  const name = fuel === "lipids" ? "fat" : "sugar";
  return {
    title: "Who used the " + name + "?",
    note:
      total > 0
        ? "The labels show how much each tissue has burned. Violet marks a larger share. Skin, fat tissue and other organs used " +
          amount(other) +
          ". Choose Full body to see all six together."
        : "No tissue has burned " +
          name +
          " from this meal yet. Move the clock forward to see the first amounts.",
  };
}
