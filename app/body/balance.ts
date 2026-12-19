import type { Case, Metric, Frame } from "./model";
import type { Region } from "./organs";

export type Share = [Metric, string, string];
const food: Share[] = [
  ["mealDigest", "Digesting", "#ffad68"],
  ["mealCirculating", "Blood + tissue", "#ffd872"],
  ["mealStored", "Stored", "#68dec4"],
  ["mealUsed", "Used", "#bb9cff"],
];
const protein: Share[] = [
  ["proteinDigest", "Digesting", "#ef9c93"],
  ["proteinCirculating", "Blood + tissue", "#ffdcad"],
  ["proteinStored", "Stored", "#68dec4"],
  ["proteinUsed", "Used", "#bb9cff"],
];
const fat: Share[] = [
  ["fatDigest", "Digesting", "#ffce7a"],
  ["lymphFat", "Lymph", "#aae6c1"],
  ["fatCirculating", "In transit", "#ffddac"],
  ["fatStored", "Stored", "#69d8e9"],
  ["fatUsed", "Used", "#bb9cff"],
];
export type Portion = "Carbs" | "Protein" | "Fat";
export function tracing(f: Frame, m: Metric | null): Portion {
  if (!f.fatIn || !m) return "Carbs";
  if (m.endsWith("Fat") || m.startsWith("fat") || m === "lymphOutflow") return "Fat";
  if (m.endsWith("Protein") || m.startsWith("protein") || m === "gutPeptides" || m === "protease")
    return "Protein";
  return "Carbs";
}
export const routeReadings: Record<Portion, Metric[]> = {
  Carbs: ["absorption", "glucose", "insulin", "mealLiver"],
  Protein: ["stomachProtein", "gutProtein", "proteinUptake", "proteinStored"],
  Fat: ["stomachFat", "gutFat", "fatUptake", "lymphFat"],
};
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
export function balance(id: Case, focus: Region | null, f: Frame, m: Metric | null = null): Share[] {
  if (id === "drink" && focus === "kidneys") return filtered;
  if (focus) return [];
  if (id === "meal" && tracing(f, m) === "Protein") return protein;
  if (id === "meal" && tracing(f, m) === "Fat") return fat;
  if (id === "meal") return f.mealLost > 0 ? [...food, ["mealLost", "Lost", "#f99aab"]] : food;
  return id === "heat" ? heat : id === "drink" ? drink : [];
}
