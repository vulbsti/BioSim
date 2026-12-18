import { type Metric, type Frame, display } from "./model";
import type { Region } from "./organs";

export type Stop = {
  name: string;
  heading: string;
  region: Region;
  note: string;
  metrics: Metric[];
  explain: (f: Frame, ref: Frame, label: string) => string;
};
export const journey: Stop[] = [
  {
    name: "Breathe",
    heading: "Air reaches the lungs",
    region: "lungs",
    note: "The diaphragm moves down as air flows in. Follow blue into the branches and amber back out. Scrub one breath or tap a branch.",
    metrics: ["ventilation", "tidal", "breaths"],
    explain: (f) =>
      display(f, "breaths") +
      " breaths per minute × " +
      display(f, "tidal") +
      " mL each gives about " +
      display(f, "ventilation") +
      " L of air per minute.",
  },
  {
    name: "Exchange",
    heading: "Into the blood",
    region: "lungs",
    note: "This air sac is an alveolus. Oxygen crosses its thin wall and binds to haemoglobin inside passing red blood cells.",
    metrics: ["uptake", "saturation", "content"],
    explain: (f) =>
      "The whole lung takes up about " +
      display(f, "uptake") +
      " mL of oxygen per minute over this interval. Some oxygen was already in the returning blood.",
  },
  {
    name: "Pump",
    heading: "Two pumps, one beat",
    region: "heart",
    note: "Oxygen-rich blood returns from the lungs to the left atrium. It fills the left ventricle, which pumps it into the aorta.",
    metrics: ["output", "heartRate", "carried"],
    explain: (f) =>
      "Each litre contains about " +
      display(f, "content") +
      " mL of oxygen. The heart moves " +
      display(f, "output") +
      " L of blood per minute.",
  },
  {
    name: "Deliver",
    heading: "What do muscles take from blood?",
    region: "vessels",
    note: "Follow red arteries to the thigh and blue veins back. The two samples show oxygen in blood entering and leaving skeletal muscle.",
    metrics: ["delivery", "muscleFlow", "content"],
    explain: (f) =>
      display(f, "muscleFlow") +
      " L of blood per minute × " +
      display(f, "content") +
      " mL of oxygen per litre gives about " +
      display(f, "delivery") +
      " mL of oxygen per minute.",
  },
  {
    name: "Use",
    heading: "Fuel for movement",
    region: "muscle",
    note: "Oxygen leaves the capillary and enters nearby muscle fibres. Cells use it to release energy from fuel. The blood carries the remaining oxygen away.",
    metrics: ["muscleUse", "delivery", "extraction"],
    explain: (f, r, label) =>
      "Muscles use " +
      display(f, "muscleUse") +
      " mL of oxygen per minute here, compared with " +
      display(r, "muscleUse") +
      " for " +
      label +
      ". Shortening illustrates one active fibre.",
  },
  {
    name: "Recover",
    heading: "After the effort",
    region: "muscle",
    note: "Exercise stops at minute 20. Scrub across the boundary. Muscle demand drops quickly while breathing and heart rate take longer to settle.",
    metrics: ["muscleUse", "breaths", "heartRate"],
    explain: (f, r, label) =>
      f.time <= 1200
        ? "Still exercising. Move the time marker just past 20 minutes."
        : "Heart rate is " +
          display(f, "heartRate") +
          " bpm. " +
          label +
          " is at " +
          display(r, "heartRate") +
          " bpm.",
  },
];
export function parseStage(query: URLSearchParams) {
  const name = query.get("oxygen");
  return journey.findIndex((s) => s.name.toLowerCase() === name);
}

// Preserve the step when opening a detail or reloading its link.
export function guidedStudy(stage: number, view: string) {
  const root = stage === 1 ? "air-sac" : stage === 4 ? "fibres" : null;
  if (!root) return null;
  const [name, source = ""] = view.split("~");
  if (
    stage === 4 &&
    (name === "mitochondrion" || name === "synthase" || name === "crista" || name === "sarcomere")
  )
    return view;
  if (name === root || (name === "hemoglobin" && source.split("!")[0] === root)) return view;
  return root;
}
