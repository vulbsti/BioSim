import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import type { Case } from "./model";
import { display } from "./model";

export const juiceSteps: Moment[] = [
  {
    start: 0,
    at: 0.07,
    name: "Into the current",
    what: "The blue-green shapes are two examples of microbes that can arrive with swallowed material. Their size and color are exaggerated.",
  },
  {
    start: 0.24,
    at: 0.36,
    name: "The fluid turns",
    what: "The upper microbe tumbles in moving juice. The lower pair stays closer to the gel. Compare the distance they travel.",
  },
  {
    start: 0.51,
    at: 0.62,
    name: "Across the surface",
    what: "Juice sweeps over the gel. The mucus covers the cells underneath. This example shows movement, not acid tolerance.",
  },
  {
    start: 0.78,
    at: 0.94,
    name: "Onward",
    what: "The moving fluid carries material along the wall. Seeing a microbe pass through the stomach cannot tell us whether it will stay.",
  },
];
export function juiceStudy(id: Case, parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "passing",
      name: "Drifting microbe",
      color: "#74dac9",
      note: "This enlarged bacterial cell turns as the surrounding fluid carries it along. Choose Follow drifter to follow the same cell.",
    },
    {
      id: "near",
      name: "Near the mucus",
      color: "#b2e5c3",
      note: "Watch the pair next to the gel. The fluid near this surface moves less in this illustration. A passing cell does not establish infection.",
    },
    {
      id: "gel",
      name: "Mucus",
      color: "#e68a89",
      note: "Slippery mucus covers the stomach lining. The strands move with the surface. The cells underneath release mucus and bicarbonate.",
    },
    {
      id: "juice",
      name: "Gastric juice",
      color: "#ffbb68",
      note: "Stomach contractions move liquid and suspended material. The fine streaks show the current. Acid itself has no visible color.",
    },
  ];
  if (id === "meal")
    sites.push({
      id: "crumb",
      name: "Meal fragment",
      color: "#ffc375",
      note: "Mixing loosens small pieces of an already chewed bite. Its appearance depends on how much of the meal remains and how far mixing has progressed.",
    });
  const chosen = sites.find((s) => s.id === target);
  return {
    kind: "gastric-fluid",
    parent: parent || "antrum~cutaway~juice",
    target: chosen?.id ?? "",
    sites,
    back: parent.startsWith("barrier") ? "Back to mucus" : "Back inside",
    title: chosen?.name ?? "Carried in gastric juice",
    note:
      chosen?.note ??
      "Look for a drifting microbe and a pair near the mucus. The cell higher in the liquid turns with the current. Tap either, or travel with the first.",
    scope: "Stomach · illustrated sample",
    metrics: [],
    reading: (f) =>
      (id === "meal"
        ? display(f, "stomach") + " g of carbohydrate remains in the stomach. "
        : id === "drink"
          ? display(f, "water") + " mL of this drink remains. "
          : "") + "Microbes are examples. No species, counts or infection are inferred.",
    replay: {
      name: "Scrub the current",
      span: 12,
      start: 0.39,
      label: (t) => juiceSteps.reduce((s, step) => (t >= step.start ? step.name : s), juiceSteps[0].name),
    },
  };
}
