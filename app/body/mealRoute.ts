import type { Portion } from "./balance";
import { display, type Frame, type Metric } from "./model";

// These are readings at the same instant. The transport solver tracks
// a meal separately from what was already in each compartment.
export function mealRoute(portion: Portion) {
  const fat = portion === "Fat",
    protein = portion === "Protein";
  const pin = fat ? "Lymph duct" : "Portal vein";
  const trace: Metric = fat ? "lymphFat" : protein ? "proteinPortal" : "taggedPortal";
  const readings: Metric[] = fat
    ? ["lymphFat", "fatUptake", "lymphOutflow", "fatReturn"]
    : protein
      ? ["proteinPortal", "proteinUptake", "proteinLiver", "proteinCirculating"]
      : ["taggedPortal", "absorption", "mealLiver", "mealMuscle"];
  return {
    fat,
    protein,
    pin,
    trace,
    readings,
    destination: fat ? "Fat → vein" : protein ? "Amino acids → liver" : "Sugar → liver",
    action: fat ? "Follow the duct" : "Open liver branches",
    view: fat ? "lymph~fat-body" : protein ? "liver-cut~protein-body~portal" : "liver-cut~sugar-body~portal",
    note(f: Frame) {
      if (!f[trace])
        return (
          "None of this meal has reached the " +
          (fat ? "lymph duct" : "portal vein") +
          " yet. Move the clock forward to see what enters from the intestine."
        );
      if (fat)
        return "The pale branches collect packaged fat from the intestinal lining. The duct empties into a vein near the left collarbone. The readings cover all the intestinal lymph in the model.";
      return (
        (protein
          ? "The peach branches carry amino acids from digested protein."
          : "The gold branches carry sugar from the intestine.") +
        " The portal vein takes them to the liver. The concentration counts only this meal."
      );
    },
    reading(f: Frame) {
      if (fat)
        return (
          display(f, "lymphFat") +
          " g remain in lymph. " +
          display(f, "fatReturn") +
          " g have reached blood so far."
        );
      return (
        display(f, trace) +
        " mg of " +
        (protein ? "amino acids" : "sugar") +
        " from this meal per decilitre of portal blood."
      );
    },
  };
}
