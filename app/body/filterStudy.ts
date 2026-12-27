import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";

export const filtrationStages: Moment[] = [
  {
    start: 0,
    at: 0.12,
    name: "In blood",
    what: "Red cells travel along a tiny vessel. Pressure drives some water and small dissolved substances out through the lower wall.",
  },
  {
    start: 0.22,
    at: 0.315,
    name: "Through a pore",
    what: "The blue highlight follows fluid through one opening in the vessel lining. The much larger red cells stay in blood.",
  },
  {
    start: 0.385,
    at: 0.475,
    name: "Through the mesh",
    what: "Water crosses a layer of proteins called the basement membrane. The whole barrier helps retain most large blood proteins.",
  },
  {
    start: 0.565,
    at: 0.655,
    name: "Between feet",
    what: "Two neighboring cells wrap this vessel. A thin sheet with tiny openings bridges the slit between their interlocking feet.",
  },
  {
    start: 0.76,
    at: 0.87,
    name: "Into the cup",
    what: "Filtered fluid enters the space around the capillary. It goes into a tubule, where most of its water returns to blood.",
  },
];
const sites: Site[] = [
  {
    id: "blood",
    name: "Red cells",
    trace: "gfr",
    color: "#ed6966",
    note: "Blood flows along the capillary. The pores are enlarged here. A red cell is far too large to pass through the lining.",
  },
  {
    id: "lining",
    name: "Pores",
    trace: "gfr",
    note: "Flat cells with many small windows line the vessel. A delicate surface coat also helps regulate what leaves blood.",
  },
  {
    id: "matrix",
    name: "Mesh",
    trace: "gfr",
    note: "The basement membrane supports both layers of cells. Water and small solutes pass through this fine protein mesh.",
  },
  {
    id: "feet",
    name: "Feet",
    trace: "gfr",
    color: "#d9a6ef",
    note: "The branching cells are podocytes. Their feet interlock, leaving narrow slits bridged by a thin filter called a slit diaphragm.",
  },
  {
    id: "capsule",
    name: "Cup lining",
    trace: "gfr",
    color: "#dc9880",
    note: "Flat cells form the outer wall of Bowman’s capsule. The space between this lining and the filter fills with fluid on its way into the first tubule.",
  },
  {
    id: "water",
    name: "Filtrate",
    trace: "reclaimed",
    color: "#8feafa",
    note: "Fluid collects between the filter and the wall of Bowman’s capsule. This first filtrate still contains water and useful solutes. The tubule takes most of the water back.",
  },
];
export function filterStudy(parent: string, target: string): Study {
  const chosen = sites.find((s) => s.id === target);
  return {
    kind: "filter-wall",
    sites,
    parent: parent || "nephron~kidney~filter",
    target: chosen?.id ?? "",
    back: parent.split("~")[0] === "glomerulus" ? "Back to filter" : "Back to nephron",
    title: chosen?.name ?? "What gets through?",
    scope: "Both kidneys",
    opening: "Open filter vessel",
    note:
      chosen?.note ??
      "Follow the blue highlight across the lower wall. Red cells stay inside. The layers and openings are enlarged so you can see each step.",
    metrics: ["gfr", "reclaimed", "urine"],
    reading: (f) =>
      "Of " +
      display(f, "gfr") +
      " mL filtered per minute, " +
      display(f, "reclaimed") +
      " returns to blood and " +
      display(f, "urine") +
      " leaves as urine. The stream here shows the first step.",
    replay: {
      name: "Scrub filtration",
      span: 11,
      start: 0.49,
      label: (t) => filtrationStages.reduce((s, m) => (t >= m.start ? m.name : s), filtrationStages[0].name),
    },
  };
}
