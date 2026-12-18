import type { Portion } from "./balance";
import type { Case, Frame, Metric } from "./model";
import { organs, type Region } from "./organs";
type Stop = [Region, Metric, string];
export const routes: Record<Case, Stop[]> = {
  run: [
    ["lungs", "breaths", "Follow a breath"],
    ["heart", "output", "See the pump"],
    ["vessels", "muscleFlow", "Follow blood flow"],
    ["muscle", "muscleUse", "Inspect oxygen use"],
  ],
  meal: [
    ["stomach", "stomach", "Follow this meal"],
    ["gut", "gut", "Follow the carbohydrate"],
    ["liver", "mealLiver", "Check liver storage"],
    ["pancreas", "insulin", "Check the insulin signal"],
    ["muscle", "mealMuscle", "Check muscle storage"],
  ],
  drink: [
    ["stomach", "water", "Follow the water"],
    ["gut", "absorbed", "Check absorption"],
    ["vessels", "plasma", "Check blood plasma"],
    ["kidneys", "urine", "Compare kidney flows"],
    ["bladder", "bladder", "See what collects"],
  ],
  heat: [
    ["skin", "sweat", "Inspect the skin"],
    ["vessels", "plasma", "Check blood plasma"],
    ["kidneys", "adh", "Check the water signal"],
  ],
};
export function metricsFor(id: Case, r: Region): Metric[] {
  if (id === "meal" && r === "liver") return ["portal", "mealLiver", "stored"];
  if (id === "meal" && r === "muscle") return ["mealMuscle", "muscleStore", "glucose"];
  if ((id === "drink" || id === "heat") && r === "vessels") return ["plasma", "kidneyFlow", "skinFlow"];
  if (id === "drink" && r === "stomach") return ["water", "drinkOutflow", "intestinalWater", "absorbed"];
  if (id === "meal" && r === "stomach") return ["stomach", "emptying", "gut"];
  if (id === "drink" && r === "gut") return ["absorbed", "intestinalWater", "plasma"];
  if (id === "drink" && r === "kidneys") return ["urine", "gfr", "adh"];
  if (id === "meal" && r === "gut") return ["gut", "absorption", "portal"];
  if (id === "heat" && r === "skin") return ["sweat", "cooling", "skinFlow", "temp"];
  return organs[r][2];
}
export function nextStop(id: Case, focus: Region | null, nutrient: Portion = "Carbs"): Stop | undefined {
  if (id === "meal" && nutrient !== "Carbs") {
    const fat = nutrient === "Fat";
    if (!focus)
      return [
        "stomach",
        fat ? "stomachFat" : "stomachProtein",
        "Follow " + (fat ? "the fat" : "the protein"),
      ];
    if (focus === "stomach")
      return ["gut", fat ? "lymphFat" : "proteinUptake", fat ? "Follow into lymph" : "Follow absorption"];
    if (focus === "gut") return;
  }
  const path = routes[id],
    i = path.findIndex(([region]) => region === focus);
  return path[i + 1];
}
export function observation(id: Case, focus: Region | null, f: Frame, rest: Frame, dose: number) {
  if (focus === "bones") return "The readings follow the whole body.";
  if (id === "run") {
    if (focus === "lungs")
      return (
        "The lungs draw in about " +
        ((f.tidal * f.breaths) / 1000).toFixed(1) +
        " L of air per minute at this rate."
      );
    if (focus === "muscle")
      return f.time <= 1200
        ? "Drag past minute 20 to see what changes when exercise stops."
        : "Exercise has stopped. Compare oxygen use with the resting run.";
    return (
      "Muscles receive " +
      Math.round((f.muscleFlow / f.output) * 100) +
      "% of pump output here, compared with " +
      Math.round((rest.muscleFlow / rest.output) * 100) +
      "% at rest."
    );
  }
  if (id === "meal") {
    if (focus === "pancreas")
      return "The insulin signal is " + f.insulin.toFixed(2) + " times its starting level.";
    if (focus === "muscle" || focus === "liver")
      return (
        "Of this meal’s " +
        dose +
        " g, " +
        (f.mealLiver + f.mealMuscle).toFixed(1) +
        " g is now stored as glycogen in liver and muscle."
      );
    return (
      (f.stomach + f.gut).toFixed(1) + " of " + dose + " g of carbohydrate remains in the digestive tract."
    );
  }
  if (id === "drink") {
    if (focus === "kidneys")
      return ((100 * f.urine) / f.gfr).toFixed(1) + "% of the fluid filtered each minute leaves as urine.";
    if (focus === "bladder")
      return "The bladder also collects urine without the drink. Compare the two totals.";
    if (focus === "stomach")
      return Math.round(f.water) + " mL of the " + dose + " mL drink is still in the stomach.";
    return (
      Math.round(f.absorbed) +
      " mL has entered circulation so far. The model loses track of individual water molecules here."
    );
  }
  if (focus === "skin" || !focus) {
    const extra = f.evaporated - rest.evaporated;
    return "Sweat and vapor account for " + extra.toFixed(1) + " mL more water loss than at rest so far.";
  }
  return (
    "Sweat rate is " +
    f.sweat.toFixed(1) +
    " mL/min. Compare it with " +
    rest.sweat.toFixed(1) +
    " mL/min in the resting run."
  );
}
