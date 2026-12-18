import type { Study, Site } from "./depth";
const parts: Site[] = [
  {
    id: "muscle",
    name: "Muscle",
    color: "#f17f74",
    note: "Bands of smooth muscle wrap around the airway. Tighten them and the lining folds inward, leaving less room for air to pass.",
  },
  {
    id: "lining",
    name: "Lining",
    color: "#f5b28f",
    note: "This layer of cells separates inhaled air from deeper tissue. Its folds grow more pronounced as the muscle closes around it.",
  },
  {
    id: "mucus",
    name: "Mucus",
    color: "#bde2cb",
    note: "A thin film of mucus traps dust. Follow the brown flecks as the film carries them toward the throat, even when air enters the lung.",
  },
  {
    id: "cilia",
    name: "Cilia",
    color: "#f6dca4",
    note: "These fine hairs beat together. Their stronger stroke pushes the film toward the throat. Choose Lining view to see the sweep up close.",
  },
  {
    id: "stream",
    name: "Air",
    color: "#78deff",
    note: "Air moves in and out. Blue shows entry and amber shows exit. The moving haze marks flow through this passage. Watch it lag when you tighten the wall.",
  },
  {
    id: "sacs",
    name: "Air sacs",
    color: "#e796a5",
    note: "The sacs beyond this branch need time to fill and empty. A narrower tube slows both. Try a faster breathing rate by increasing exercise effort.",
  },
];
export function airwayStudy(parent: string, target: string): Study {
  const s = parts.find((p) => p.id === target);
  return {
    kind: "bronchiole",
    parent: parent || "activity",
    target: s?.id ?? "",
    title: s?.name ?? "Inside a small airway",
    note:
      s?.note ??
      "Narrow the opening. Watch the folds push inward and the air sacs change size less with each breath. Look down the passage or inspect the cilia clearing dust.",
    back: "Back to lungs",
    metrics: ["breaths", "tidal", "ventilation"],
    scope: "Both lungs",
    sites: parts,
    reading: () =>
      "Narrowing changes only this small airway example. Both lungs keep the original experiment’s readings.",
  };
}
