import { unpackStudy } from "./studyAddress";
import type { Portion } from "./balance";
import { display, type Frame, type Metric } from "./model";

export type Territory = "jejunum" | "ileum";
export const regionsOfBowel: readonly Territory[] = ["jejunum", "ileum"];
export const sectionName = { jejunum: "Jejunum", ileum: "Ileum" };
export function territoryIn(view: string) {
  return regionsOfBowel.find((v) => view === "absorption-route~" + v);
}
// The cell, the selected projection and its passage each hold a return
// address. A trip to the first bend starts another specimen. Never
// borrow the earlier wall merely because its name is in the address.
export function uptakeSource(view: string): Territory | undefined {
  while (view) {
    const { name, parent } = unpackStudy(view);
    if (name === "absorption-route") return territoryIn(view);
    if (name === "surface") return regionsOfBowel.find((site) => site === parent);
    if (name !== "villus" && name !== "passage" && name !== "tunnel") return;
    view = parent;
  }
}
export function branchView(site?: Territory) {
  return site ? "absorption-route~" + site : "absorption-route";
}

export function isDrainage(view: string) {
  return view === "absorption-route" || !!territoryIn(view);
}

// These are readings at the same instant. The transport solver tracks
// a meal separately from what was already in each compartment.
export type Intake = Portion | "Water";

export function mealRoute(portion: Intake, site?: Territory) {
  if (portion === "Water") {
    const trace: Metric = "waterUptake";
    const readings: Metric[] = [trace, "intestinalWater", "absorbed", "plasma"];
    return {
      fat: false,
      protein: false,
      trace,
      readings,
      pin: "Gut veins",
      title: site ? sectionName[site] : "Gut veins",
      action: "Enter one villus",
      shortAction: "Villus",
      label: (f: Frame) => display(f, "waterUptake") + " mL/min",
      view: "",
      note(f: Frame) {
        const where =
          site === "jejunum"
            ? "In the middle stretch, "
            : site === "ileum"
              ? "In the last stretch, "
              : "In the small intestine, ";
        if (f.waterUptake < 0.05)
          return f.absorbed < 0.05
            ? "Water is still upstream. Move ahead to see it cross the lining and join the blood that flows toward the liver."
            : "Almost all the drink has crossed the lining. Its water has mixed with body water. The kidneys continue to filter blood.";
        return (
          where +
          "water crosses the lining into blood. Green pulses travel along the veins that lead to the liver. After mixing, a particular sip can’t be traced."
        );
      },
      reading(f: Frame) {
        return display(f, trace) + " mL/min across the whole intestine. The kidneys filter the mixed supply.";
      },
    };
  }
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
    title: site ? sectionName[site] : pin,
    trace,
    readings,
    label(f: Frame) {
      if (!f[trace]) return f.time === 0 ? "No uptake yet" : "None from meal";
      if (fat) return f.lymphOutflow > 0 ? "Fat → vein" : "Fat in lymph";
      return protein ? "Amino acids → liver" : "Sugar → liver";
    },
    action: site ? "Enter one villus" : fat ? "Follow the duct" : "Open liver branches",
    shortAction: site ? "Villus" : fat ? "Duct" : "Liver",
    view: fat ? "lymph~fat-body" : protein ? "liver-cut~protein-body~portal" : "liver-cut~sugar-body~portal",
    note(f: Frame) {
      if (site) {
        const where =
          site === "jejunum"
            ? "Middle stretch of the small intestine."
            : "Last stretch of the small intestine.";
        const cargo = fat ? "packaged fat" : protein ? "amino acids" : "sugar";
        const vessel = fat ? "lymph toward the chest" : "blood toward the liver";
        return (
          where +
          " " +
          (!f[trace]
            ? "None of this meal has reached this route yet."
            : "Tiny vessels in the lining collect " + cargo + ". The branches carry it in " + vessel + ".") +
          " The readings cover the full route."
        );
      }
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
          ? "Peach pulses on the veins show amino acids from digested protein."
          : "Gold pulses on the veins show sugar moving from the intestine.") +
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
      if (protein)
        return display(f, trace) + " mg of amino acids from this meal per decilitre of portal blood.";
      return (
        "Each decilitre of portal blood contains " +
        display(f, "portal") +
        " mg of glucose. This meal accounts for " +
        display(f, "taggedPortal") +
        " mg of that total."
      );
    },
  };
}
