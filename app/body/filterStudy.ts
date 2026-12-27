import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";

export const filtrationStages: Moment[] = [
  {
    start: 0,
    at: 0.12,
    name: "In blood",
    what: "Look for the gold glucose ring and pale purple albumin in the blood. Pressure drives water and small dissolved substances toward the wall.",
  },
  {
    start: 0.22,
    at: 0.315,
    name: "Through a pore",
    what: "Glucose crosses the lining with fluid. Albumin travels on in blood. The particles and openings are enlarged separately.",
  },
  {
    start: 0.385,
    at: 0.475,
    name: "Through the mesh",
    what: "Glucose passes through the basement membrane. The surface coat, mesh and slits together help retain most albumin in blood.",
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
    what: "The gold ring joins the filtrate. It moves toward the first tubule, where the kidney can take glucose back into blood.",
  },
];
const glucosePath = [
  "The gold ring is one glucose molecule dissolved in the plasma. It starts beside a protein called albumin.",
  "The ring enters a pore in the vessel lining. Glucose normally filters freely with water.",
  "The gold ring passes among strands of the basement membrane. The drawing enlarges it so you can follow it.",
  "The ring turns through the slit between the feet of two podocytes. Water moves through these gaps too.",
  "The ring has entered the fluid inside Bowman’s capsule. Choose Recover glucose to see how the first coil takes it back.",
];
const albuminPath = [
  [
    "In plasma",
    "Albumin is a protein dissolved in blood. Follow the purple surface past the wall of the capillary.",
  ],
  [
    "Near the coat",
    "A coat on the blood side covers the openings. It helps limit the passage of large plasma proteins.",
  ],
  [
    "Along the wall",
    "Most albumin stays in blood. The cell coat, basement membrane and slits all contribute to this selectivity.",
  ],
  [
    "Past the slit",
    "The highlighted protein travels along the vessel. At this instant the glucose has nearly crossed the wall.",
  ],
  [
    "Still in blood",
    "This albumin remains in the capillary. The example illustrates a possible path and does not estimate protein loss.",
  ],
];
const sugarSteps = filtrationStages.map((step, i) => ({ ...step, what: glucosePath[i] }));
const proteinSteps = filtrationStages.map((step, i) => ({
  ...step,
  name: albuminPath[i][0],
  what: albuminPath[i][1],
}));
export function filterSteps(target: string) {
  return target === "glucose" ? sugarSteps : target === "albumin" ? proteinSteps : filtrationStages;
}
const sites: Site[] = [
  {
    id: "blood",
    name: "Red cells",
    trace: "gfr",
    color: "#ed6966",
    note: "Blood flows along the capillary. The pores are enlarged here. A red cell is far too large to pass through the lining.",
  },
  {
    id: "glucose",
    name: "Glucose",
    trace: "filteredGlucose",
    color: "#ffcf40",
    note: "This gold ring travels with water into the cup. Glucose can pass through the filter. The first coil of the tubule reclaims it.",
  },
  {
    id: "albumin",
    name: "Albumin",
    color: "#c0aeff",
    note: "This protein travels along the blood side. The combined filter normally keeps most albumin in blood. The shapes are enlarged at different scales.",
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
export function filterStudy(parent: string, target: string, sample?: string): Study {
  const filterTrack = sample === "albumin" || sample === "glucose" ? sample : undefined;
  const chosen = sites.find((s) => s.id === target);
  const subject = chosen ?? sites.find((s) => s.id === filterTrack);
  return {
    kind: "filter-wall",
    filterTrack,
    sites,
    parent: parent || "nephron~kidney~filter",
    target: chosen?.id ?? "",
    back: parent.split("~")[0] === "glomerulus" ? "Back to filter" : "Back to nephron",
    title:
      chosen?.name ??
      (filterTrack === "glucose"
        ? "With glucose"
        : filterTrack === "albumin"
          ? "With albumin"
          : "What gets through?"),
    scope: "Both kidneys",
    opening: "Open filter vessel",
    note:
      subject?.note ??
      "Follow the blue highlight across the lower wall. Red cells stay inside. The layers and openings are enlarged so you can see each step.",
    metrics: ["gfr", "reclaimed", "urine", "filteredGlucose"],
    reading: (f) =>
      subject?.id === "glucose"
        ? display(f, "filteredGlucose") +
          " mg/min of glucose enters both kidneys’ tubules in this example. The estimate uses blood glucose and the volume filtered each minute."
        : subject?.id === "albumin"
          ? "This is a reference shape. The experiment estimates fluid filtration, without measuring or predicting protein loss."
          : "Of " +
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
      label: (t) => filterSteps(filterTrack ?? target).findLast((m) => t >= m.start)!.name,
    },
  };
}
