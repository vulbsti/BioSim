import type { Case, Metric, Frame } from "./model";
import type { Region } from "./organs";

export type Share = [Metric, string, string];
const food: Share[] = [
  ["mealDigest", "Digesting", "#ffad68"],
  ["mealCirculating", "Blood + tissue", "#ffd872"],
  ["mealStored", "Stored", "#68dec4"],
  ["mealUsed", "Used", "#bb9cff"],
];
const drink: Share[] = [
  ["water", "Stomach", "#a5caff"],
  ["intestinalWater", "Intestine", "#57dbff"],
  ["absorbed", "Absorbed", "#64dfb0"],
];
const heat: Share[] = [
  ["vapor", "Evaporated", "#8ef4ee"],
  ["runoff", "Runoff", "#5cb4f5"],
  ["otherVapor", "Other vapor", "#b49feb"],
  ["urineTotal", "Urine", "#ffd07b"],
];
const filtered: Share[] = [
  ["reclaimed", "Reabsorbed", "#67dcff"],
  ["urine", "Urine", "#ffd07b"],
];
export function balance(id: Case, focus: Region | null, f: Frame): Share[] {
  if (id === "drink" && focus === "kidneys") return filtered;
  if (focus) return [];
  if (id === "meal") return f.mealLost > 0 ? [...food, ["mealLost", "Lost", "#f99aab"]] : food;
  return id === "heat" ? heat : id === "drink" ? drink : [];
}
