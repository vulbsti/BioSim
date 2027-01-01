import type { Study, Site } from "./depth";
import type { Frame } from "./model";
import type { Moment } from "./replaySteps";
import { bloodMapCargo } from "./sinusoidCargo";
import { runSample } from "./circuitStudy";

// Stay inside the open part of the same lung sample as the oxygen
// trip. Both ends lie on plateaus of the venous-to-arterial profile.
export const airPass = (t: number) => 0.019 + 0.092 * t;
export function mealInLung(f: Frame, amino: boolean) {
  return amino ? f.proteinPulmonary : f.taggedPulmonary;
}
export function mealGas(f: Frame, t: number) {
  return Math.round(runSample(f, airPass(t)).content);
}
export const mealLungSteps: Moment[] = [
  {
    start: 0,
    at: 0.045,
    name: "Into the lung",
    what: "The red cell arrives from the right heart. The liquid around it is plasma. Look for any nutrient from the meal beside the red cell.",
  },
  {
    start: 0.13,
    at: 0.32,
    name: "Across the wall",
    what: "The air space is above the thin wall. Watch blue oxygen pairs cross into the blood below.",
  },
  {
    start: 0.5,
    at: 0.64,
    name: "Onto the cell",
    what: "Hemoglobin inside the red cell takes up oxygen. Follow a meal marker alongside the cell. It stays on the blood side.",
  },
  {
    start: 0.86,
    at: 0.98,
    name: "To the left heart",
    what: "This sample leaves carrying more oxygen. Go back to the blood map and take one step forward to see the mitral valve.",
  },
];

export function mealLungStudy(parent: string, target: string): Study | null {
  const cargo = bloodMapCargo(parent);
  if (!cargo) return null;
  const amino = cargo === "amino";
  const food = amino ? "Amino acid" : "Glucose";
  const color = amino ? "#ff9376" : "#ffcd48";
  const label = amino
    ? "The peach ring marks an example of phenylalanine among the meal’s amino acids."
    : "The gold ring represents one glucose molecule.";
  const metric = amino ? "proteinPulmonary" : "taggedPulmonary";
  const sites: Site[] = [
    {
      id: "cargo",
      name: food,
      color,
      trace: metric,
      note:
        label +
        " This portion travels in plasma toward the left heart. The reading counts only the contribution from the meal.",
    },
    {
      id: "oxygen",
      name: "Oxygen",
      color: "#67daff",
      note: "Blue pairs cross from the air sac into blood. Watch oxygen per litre rise as hemoglobin picks it up. The symbols on the rim make binding inside the cell visible.",
    },
    {
      id: "cell",
      name: "Red cell",
      color: "#ff897b",
      note: "The red cell bends into a cup. It passes beneath the wall with oxygen bound to hemoglobin.",
    },
    {
      id: "wall",
      name: "Air sac wall",
      color: "#ffb995",
      note: "Air is above the wet lining. The flattened cells and the supporting layer separate air from blood. Oxygen crosses this barrier.",
    },
    {
      id: "stream",
      name: "Other cells",
      color: "#ea8170",
      note: "Other red cells line up on either side of this cell. The blue pairs show the change in one sample.",
    },
  ];
  const part = sites.find((s) => s.id === target);
  return {
    kind: "meal-lung",
    parent,
    target: part?.id ?? "",
    sites,
    bloodNutrient: amino ? "aminoAcids" : "glucose",
    title: part?.name ?? "Past an air sac",
    scope: "Lung · enlarged sample",
    back: "Back to blood map",
    metrics: [metric, "venousContent", "content"],
    note:
      part?.note ??
      label + " Follow it past the air sac. Which substance crosses the wall and which travels on in plasma?",
    reading: (f) =>
      mealInLung(f, amino) > 0
        ? "The meal reading is for lung blood at this minute. Blue pairs show oxygen per litre along one illustrated passage. The symbols follow different scales."
        : "No marker from this meal has reached lung blood. The red cell still carries oxygen.",
    replay: {
      name: "Lung blood passage",
      start: 0.32,
      span: 9,
      label: (t) => mealLungSteps.findLast((s) => s.start <= t)!.name,
    },
  };
}
