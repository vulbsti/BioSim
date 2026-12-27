import type { Study } from "./depth";
import type { Frame } from "./model";
import { circuitAt, circuitStudy } from "./circuitStudy";
import type { Moment } from "./replaySteps";

// Keep one anatomical path. This replay starts at the thigh and slows
// down again as the sample reaches pulmonary capillaries.
const points = [
  [0, 0.46],
  [0.25, 0.626],
  [0.5, 0.79],
  [0.68, 0.93],
  [0.76, 1],
  [1, 1.123],
] as const;
export function returnTime(position: number) {
  const t = Math.max(0, Math.min(1, position));
  let i = 1;
  while (i < points.length - 1 && points[i][0] < t) i++;
  const [a, x] = points[i - 1],
    [b, y] = points[i];
  const out = t === b ? y : x + ((y - x) * (t - a)) / (b - a);
  return out >= 1 ? out - 1 : out;
}
export function carbonForm(t: number) {
  if (t < 0.104) return "CO₂";
  if (t < 0.15) return "CO₂ → HCO₃⁻";
  if (t < 0.843) return "HCO₃⁻";
  if (t < 0.896) return "HCO₃⁻ → CO₂";
  return "CO₂";
}
export const carbonSteps = [
  {
    start: 0,
    at: 0.071,
    name: "From muscle",
    what: "As muscle uses fuel, it makes CO₂. Watch the amber molecules cross from the striped fibre into blood.",
  },
  {
    start: 0.104,
    at: 0.125,
    name: "Inside a red cell",
    what: "In a red cell, an enzyme helps CO₂ react with water. Most of this carbon travels as bicarbonate.",
  },
  {
    start: 0.15,
    at: 0.21,
    name: "Into plasma",
    what: "Bicarbonate leaves the cell in exchange for chloride. The amber centre marks carbon in the liquid around the cells.",
  },
  {
    start: 0.25,
    at: 0.36,
    name: "Through the veins",
    what: "The thigh vein joins larger veins. This carbon travels with blood returning to the heart.",
  },
  {
    start: 0.5,
    at: 0.586,
    name: "Right heart",
    what: "Blood from other organs joins the return. The right ventricle pumps it through the pulmonary valve.",
  },
  {
    start: 0.68,
    at: 0.715,
    name: "Toward the lung",
    what: "The pulmonary artery branches in the lung. The small vessels bring blood close to an air sac.",
  },
  {
    start: 0.76,
    at: 0.814,
    name: "Back into the cell",
    what: "In the lung, bicarbonate moves back into the red cell as chloride leaves. The chemistry now runs in reverse.",
  },
  {
    start: 0.843,
    at: 0.941,
    name: "Into the air sac",
    what: "Bicarbonate becomes CO₂ again. Watch it cross the wall into air above the blood. Breathing out removes it.",
  },
] satisfies Moment[];

export function carbonBalance(f: Frame) {
  if (!f.time) return "The first rates appear after ten seconds of exercise.";
  const gap = Math.round(f.carbonMade - f.clearance);
  if (Math.abs(gap) < 3)
    return "Production and release are nearly equal. Muscle accounts for part of whole-body production.";
  return (
    Math.abs(gap) +
    " mL/min more CO₂ " +
    (gap > 0
      ? "is made than leaves. The body holds the difference."
      : "leaves than is made. The body is releasing earlier stores.")
  );
}

export function carbonStudy(parent: string, target: string): Study {
  const base = circuitStudy("exercise", target);
  const descriptions: Record<string, string> = {
    lung: "Carbon dioxide passes from the capillary into the air sac. Exhalation carries it out.",
    right: "The right side pumps the combined return from muscles and other organs toward both lungs.",
    muscle: "Cells in active muscle break down fuel. Carbon dioxide leaves the tissue and enters the blood.",
    pulmonary:
      "Pulmonary arteries carry returning blood out to the lungs, where carbon dioxide can leave it.",
    vein: "Bicarbonate in the plasma travels with returning blood. Some carbon dioxide also travels dissolved or bound to proteins.",
  };
  const sites = base.sites.map((s) => ({ ...s, note: descriptions[s.id] ?? s.note }));
  const site = sites.find((s) => s.id === base.target);
  return {
    ...base,
    parent,
    sites,
    carbonLoop: true,
    scope: "Muscle to lung · illustrated timing",
    metrics: ["muscleCarbon", "carbonMade", "clearance"],
    title: site?.name ?? "How CO₂ leaves muscle",
    note:
      site?.note ??
      "Follow the amber carbon from muscle into a red cell, out into plasma and back to the lung. This follows one common route. The readings cover the last ten seconds of the experiment.",
    reading: () =>
      "The same carbon changes form. Counts and travel time are illustrated. Some CO₂ also travels dissolved or bound to proteins.",
    back: "Back to oxygen trip",
    replay: {
      name: "Carbon dioxide return",
      span: 20,
      start: 0.071,
      label(t) {
        const { id, part } = circuitAt(returnTime(t));
        if (id === "right")
          return part < 0.29 ? "Right atrium" : part < 0.85 ? "Right ventricle" : "Pulmonary valve";
        if (id === "vein") return part < 0.13 ? "Thigh vein" : part < 0.546 ? "Iliac vein" : "Vena cava";
        if (id === "pulmonary") return "Pulmonary artery";
        if (id === "muscle") return t < 0.104 ? "From muscle" : t < 0.15 ? "Inside red cell" : "Into plasma";
        return t < 0.843 ? "Into red cell" : t < 0.896 ? "Forming CO₂" : "Into air";
      },
    },
  };
}
