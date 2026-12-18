import type { Case, Frame } from "./model";
import type { Meal } from "../simulation/types";

export type Recipe = "carbs" | "mixed";
// Fictional amounts allow the same carbohydrate input to be followed with
// and without accompanying protein and long-chain dietary fat.
export const additions = { protein: 24, fat: 18 } as const;
export function recipeFor(id: Case, query: URLSearchParams): Recipe {
  return id === "meal" && query.get("food") === "mixed" ? "mixed" : "carbs";
}
export function portion(id: "meal" | "drink", dose: number, recipe: Recipe): Meal {
  return {
    carbs: id === "meal" ? dose : 0,
    water: id === "drink" ? dose : 0,
    sodium: 0,
    ...(id === "meal" && recipe === "mixed" ? additions : { protein: 0, fat: 0 }),
  };
}
// Digestive views share the same inventories. Absorption across a blood
// capillary is kept separate from the lipid route through a lacteal.
export const foodLoad = (f: Frame) => ({
  stomach: f.stomach + f.stomachProtein + f.stomachFat,
  leaving: f.emptying + f.proteinOutflow + f.fatOutflow,
  gut: f.gut + f.gutProtein + f.gutFat,
  blood: f.absorption + f.proteinUptake,
  lymph: f.fatUptake,
});
