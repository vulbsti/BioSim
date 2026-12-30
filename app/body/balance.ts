import { quantityLabel, type Case, type Metric, type Frame } from "./model";
import { usageNote, mealFuel } from "./mealUse";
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
  if (
    m.endsWith("Protein") ||
    m.startsWith("protein") ||
    m === "muscleAmino" ||
    m === "muscleAminoBlood" ||
    m === "gutPeptides" ||
    m === "protease"
  )
    return "Protein";
  return "Carbs";
}
export const routeReadings: Record<Portion, Metric[]> = {
  Carbs: ["absorption", "glucose", "insulin", "mealLiver"],
  Protein: ["stomachProtein", "gutProtein", "proteinUptake", "proteinStored"],
  Fat: ["stomachFat", "gutFat", "fatUptake", "lymphFat"],
};
// The third share is cumulative. It never measures fluid still in the bowel.
export function drinkIntake(metric?: Metric | null) {
  return metric === "water" || metric === "intestinalWater" || metric === "absorbed";
}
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
// One running total. Emptying changes the split, not production.
export const bladderAmounts: Share[] = [
  ["bladder", "Stored", "#ffc85e"],
  ["voided", "Emptied", "#83d9e8"],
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

export function intestinalBalance(drink: boolean, portion: Portion) {
  const fat = !drink && portion === "Fat",
    protein = !drink && portion === "Protein";
  const incoming: Metric = drink
    ? "drinkOutflow"
    : protein
      ? "proteinOutflow"
      : fat
        ? "fatOutflow"
        : "emptying";
  const held: Metric = drink ? "intestinalWater" : protein ? "gutProtein" : fat ? "gutFat" : "gut";
  const crossing: Metric = drink
    ? "waterUptake"
    : protein
      ? "proteinUptake"
      : fat
        ? "fatUptake"
        : "absorption";
  const element = drink ? "water" : protein ? "protein" : fat ? "fat" : "carbohydrate";
  const metrics: Metric[] = [
    held,
    incoming,
    crossing,
    drink ? "absorbed" : protein ? "proteinPortal" : fat ? "lymphFat" : "taggedPortal",
  ];
  return {
    metrics,
    incoming,
    held,
    crossing,
    element,
    describe(f: Frame, prior?: Frame) {
      if (!prior || !f.time) return "Choose a later time to compare what entered with what crossed the wall.";
      const delta = f[incoming] - f[crossing],
        step = drink ? 0.1 : 0.01;
      if (Math.abs(delta) < step)
        return !f[held]
          ? "No " + element + " from this " + (drink ? "drink" : "meal") + " remains in the intestine."
          : "The amount of " + element + " is nearly steady over this interval.";
      const why =
        delta > 0
          ? "More is arriving than crossing the lining."
          : "More is crossing the lining than arriving.";
      const length = f.time - prior.time;
      return (
        why +
        " The amount of " +
        element +
        " " +
        (delta > 0 ? "grew" : "fell") +
        " by " +
        Math.abs(f[held] - prior[held]).toFixed(drink ? 2 : 3) +
        " " +
        (drink ? "mL" : "g") +
        " over the last " +
        length +
        " seconds."
      );
    },
  };
}
// One selection drives the anatomy, the pin labels and the explanation.
// The venous route shows entry to the blood, not the location of every
// gram outside the stores. Keep combined pools as whole-body totals.
export function mealLocation(key?: Metric) {
  if (mealFuel(key)) return "used";
  switch (key) {
    case "fatCirculating":
      return "fatTransit";
    case "fatStored":
      return "fatStore";
    case "proteinStored":
      return "proteinStore";
    case "mealStored":
      return "glycogen";
    case "mealDigest":
    case "proteinDigest":
    case "fatDigest":
      return "digesting";
    case "mealCirculating":
    case "proteinCirculating":
      return "portal";
    case "lymphFat":
      return "lymph";
  }
}
export function mealLocationNote(key: Metric, f: Frame) {
  const place = mealLocation(key);
  if (place === "used") return usageNote(f, key);
  const part = tracing(f, key);
  const what = part === "Carbs" ? "carbs" : part.toLowerCase();
  if (place === "fatTransit")
    return {
      title: "Fat on the move",
      note:
        f.fatCirculating > 0
          ? "Open the capillary and the tissue beside it. The labels count meal fat across all blood and tissues. They exclude lymph and stored fat."
          : "No fat from the meal has passed from lymph into blood yet. Move the clock forward.",
    };
  if (place === "proteinStore")
    return {
      title: "Muscle builds protein",
      note:
        f.muscleAminoBlood >= 0.05
          ? "Gold marks amino acids from this meal. Follow them from the capillary into muscle, then open one ribosome. The rate covers all muscle."
          : "The ribosomes were already here. Move toward minute 90 to see gold amino acids in blood and in the growing chains.",
    };
  if (place === "fatStore")
    return {
      title: "Fat set aside",
      note:
        f.fatStored > 0
          ? "The left window shows fat arriving and how fast storage is changing. The orange rim on the right marks what is stored so far. Both readings cover all fat tissue."
          : "These droplets were already here. Drag toward minute 90 to see whether this meal contributes to the reserve.",
    };
  if (place === "glycogen")
    return {
      title: "Sugar set aside",
      note:
        f.mealStored > 0
          ? "Gold marks sugar from this meal stored as glycogen. Compare the liver with the muscles. The muscle reading covers all skeletal muscle. Open either sample to see the older reserves too."
          : "The muted stores were here before this meal. Move the clock forward to see the first gold deposits in liver and muscle.",
    };
  if (place === "digesting") {
    const a = part === "Carbs" ? f.stomach : part === "Fat" ? f.stomachFat : f.stomachProtein;
    const b = part === "Carbs" ? f.gut : part === "Fat" ? f.gutFat : f.gutProtein;
    return {
      title: "Still digesting",
      note:
        "This meal has " +
        a.toFixed(1) +
        " g of " +
        what +
        " left in the stomach and " +
        b.toFixed(1) +
        " g in the intestine. " +
        (f[key] ? "Open either organ to see it moving." : "Move back in time to find the remaining food."),
    };
  }
  if (place === "portal") {
    const food = part === "Protein" ? "Amino acids" : "Sugars";
    return {
      title: "From gut to blood",
      note:
        f[key] > 0
          ? food +
            " enter the liver in portal blood. Follow the route through the heart and lungs. The " +
            quantityLabel(f, key) +
            " count includes blood and tissues throughout the body, outside reserves."
          : food +
            " from the meal have yet to enter the blood. Move the clock forward to watch the veins fill.",
    };
  }
  if (place === "lymph")
    return {
      title: "Fat in lymph",
      note:
        f[key] > 0
          ? "The pale branches carry packaged fat. " +
            quantityLabel(f, key) +
            " remain in lymph. Choose Lymph duct to follow it to a vein near the collarbone."
          : "Meal fat has yet to enter these collectors. Move forward to watch the first packages leave the gut.",
    };
}
