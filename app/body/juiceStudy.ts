import { trackedPit } from "./gastricPits";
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
    what: "The upper microbe tumbles. The pair stays closer to the mucus. Slide toward Wall to see acid meet bicarbonate below them.",
  },
  {
    start: 0.51,
    at: 0.62,
    name: "Across the surface",
    what: "Juice sweeps over the gel. In the cut wall the pale band shows amber acid meeting turquoise bicarbonate.",
  },
  {
    start: 0.78,
    at: 0.94,
    name: "Onward",
    what: "The moving fluid carries material along the wall. Seeing a microbe pass through the stomach cannot tell us whether it will stay.",
  },
];
const foodSteps: Moment[] = [
  {
    start: 0,
    at: 0.06,
    name: "One piece",
    what: "Look along the wet edge. This piece has already been chewed. Small chips still sit on its surface.",
  },
  {
    start: 0.24,
    at: 0.39,
    name: "The edge loosens",
    what: "The current pulls on a weak spot. Watch for a pale seam and small flakes peeling away.",
  },
  {
    start: 0.51,
    at: 0.62,
    name: "The piece tears",
    what: "The exposed faces fit together. Rewind to see them meet. This physical tear happens at a much larger scale than a cut in a protein.",
  },
  {
    start: 0.78,
    at: 0.91,
    name: "Separate pieces",
    what: "The smaller piece turns in the current. Both parts are still in the stomach. Follow the meal clock to see how much leaves.",
  },
];
export const sampleSteps = (target: string) =>
  target === "flake" || target === "crumb" ? foodSteps : juiceSteps;
// A surface selection remains in place until the visitor explicitly
// enters. Only offer a solid-food sample when that meal is present.
export function wetSample(d?: Study | null): "juice" | "lining" | "" {
  if (!(d?.kind === "cutaway" && d.arrival === undefined) && !(d?.kind === "antrum" && !d.submerged))
    return "";
  return d.target === "juice" || d.target === "lining" ? d.target : "";
}

export const currentSpan = 12;

export function stomachSample(target: string, meal: boolean) {
  if (target === "juice") return { name: "In the juice", focus: "", opening: 0 };
  if (target === "lining") return { name: "Acid in mucus", focus: "", opening: 100 };
  if (target === "meal" && meal) return { name: "Watch food tear", focus: "flake", opening: 0 };
}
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
      note: "Mucus holds bicarbonate near the cells. Slide toward Wall. Amber shows acid and turquoise shows bicarbonate. The pale band is where they react.",
    },
    {
      id: "juice",
      name: "Gastric juice",
      color: "#ffbb68",
      note: "Stomach contractions move liquid and suspended material. The fine streaks show the current. Acid itself has no visible color.",
    },
  ];
  if (id === "meal")
    sites.push(
      {
        id: "crumb",
        name: "Meal fragment",
        color: "#ffc375",
        note: "Juice wets this porous piece. The current pulls a softer edge away and carries small flakes from the surface. A piece breaking apart is different from an enzyme cutting a protein.",
      },
      {
        id: "flake",
        name: "Loose edge",
        color: "#f8e0a7",
        note: "Rewind and watch the pale torn face fit back into the larger piece. Choose Follow edge to travel with it. This replay moves one example inside the stomach.",
      },
    );
  sites.push(
    {
      id: "lining",
      name: "Surface cells",
      color: "#e7817c",
      note: "The pale packets at the cell tops hold mucus. These cells also supply bicarbonate. Follow the turquoise going up into the gel and the amber acid coming down.",
    },
    {
      id: "blood",
      name: "Blood supply",
      color: "#d74858",
      note: "Blood passes below the surface cells. It supplies oxygen and nutrients. The red cells stay on this side of the lining.",
    },
  );
  const chosen = sites.find((s) => s.id === target);
  return {
    kind: "gastric-fluid",
    parent: parent || "antrum~cutaway~juice",
    target: chosen?.id ?? "",
    sites,
    opening: "Open the mucus layer",
    back: parent.startsWith("barrier")
      ? "Back to mucus"
      : trackedPit(parent.split("~")[3])
        ? "Back to stream"
        : parent.startsWith("cutaway")
          ? "Back to cutaway"
          : "Back inside",
    title: chosen?.name ?? "Carried in gastric juice",
    note:
      chosen?.note ??
      "Look for a drifting microbe and a pair near the mucus. The cell higher in the liquid turns with the current. Tap either, or travel with the first.",
    scope: "Stomach · illustrated sample",
    metrics: [],
    reading: (f) =>
      id === "meal" && (target === "crumb" || target === "flake")
        ? f.stomachProtein > 0.025
          ? display(f, "stomachPeptides") +
            " g of the " +
            display(f, "stomachProtein") +
            " g of protein still in the stomach is in shorter chains. Rewinding a tear leaves that amount unchanged."
          : display(f, "stomach") + " g of carbohydrate remains. This replay does not empty the stomach."
        : (id === "meal"
            ? display(f, "stomach") + " g of carbohydrate remains in the stomach. "
            : id === "drink"
              ? display(f, "water") + " mL of this drink remains. "
              : "") + "Microbes are examples. No species, counts or infection are inferred.",
    replay: {
      name: "Scrub the current",
      span: currentSpan,
      start: 0.39,
      label: (t) =>
        sampleSteps(target).reduce(
          (s, step) => (t >= step.start ? step.name : s),
          sampleSteps(target)[0].name,
        ),
    },
  };
}
