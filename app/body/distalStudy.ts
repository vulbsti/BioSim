import type { Study, Site } from "./depth";
import { calciumStudy } from "./calciumStudy";
import type { CalciumMode } from "../simulation/mineral";
import type { Moment } from "./replaySteps";
const sites: Site[] = [
  {
    id: "lumen",
    name: "Filtrate",
    color: "#ffc46b",
    note: "Fluid runs left to right. The gold band represents the calcium left in the fluid. It thins as calcium crosses the lining. Follow its right end toward urine.",
  },
  {
    id: "entry",
    name: "TRPV5",
    color: "#7de4e1",
    note: "These pores face the fluid. Parathyroid hormone (PTH) acts from the blood side and can raise the chance that a pore opens. Watch the cyan gates and the gold calcium between them.",
  },
  {
    id: "cell",
    name: "Calbindin",
    color: "#af91f2",
    note: "This protein binds calcium inside a lining cell, buffering the free calcium there. Purple arms follow one bound ion across the cell. The path is illustrative.",
  },
  {
    id: "exit",
    name: "Exit",
    color: "#78dba4",
    note: "At the folded base of the cells, a sodium–calcium exchanger and a calcium pump move calcium into the surrounding fluid. Both are represented by the green folds.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#de6c78",
    note: "Look between the red cells. Calcium that crossed the lining returns to blood here. This vessel runs beside the tubule.",
  },
  {
    id: "wall",
    name: "Wall",
    color: "#ebaf91",
    note: "In the late distal tubule, a single layer of cells separates filtered fluid from tissue. Open the near wall to see the folded edge facing blood.",
  },
];
export function distalStudy(parent: string, target: string, mode: CalciumMode): Study {
  const site = sites.find((s) => s.id === target);
  return {
    ...calciumStudy(parent, "", mode),
    kind: "distal",
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "Which calcium gets back?",
    note:
      site?.note ??
      "Trace the gold calcium from fluid into a lining cell and out toward blood. Choose Across the wall to see what carries it. The shrinking band continues toward urine.",
    scope: "Kidney · late distal tubule",
    opening: "Open distal tubule",
    back: parent.startsWith("nephron") ? "Back to nephron" : "Back to glands",
    reading: () =>
      "For every 100 parts filtered, our example returns 92 earlier. The last 8 reach this view. Gold shows calcium, with the loss shown at the right edge. Sizes and speed are illustrative.",
  };
}
export function distalSteps(mode: CalciumMode): Moment[] {
  const on = mode === "responsive";
  return [
    {
      start: 0,
      at: 2 / 60,
      name: "Eight reach this turn",
      what: "Out of every 100 parts of filtered calcium, 92 have already returned to blood. Another six cross here. Two continue toward urine.",
    },
    {
      start: 4 / 60,
      at: 8 / 60,
      name: "A message arrives",
      what: on
        ? "Ionized calcium falls. PTH begins to rise in blood. The kidney response takes longer."
        : "Ionized calcium falls. PTH in blood stays at its starting level. Watch the gold band at the right.",
    },
    {
      start: 10 / 60,
      at: 12 / 60,
      name: "Cross the lining",
      what: "Choose Across the wall. Follow the gold calcium through a cyan pore, into purple calbindin and out through the folded base of a cell.",
    },
    {
      start: 15 / 60,
      at: 21 / 60,
      name: "What reaches urine?",
      what: on
        ? "Less calcium reaches urine. Hold PTH at this same moment. Watch the gold band widen at the outlet."
        : "Two parts still reach urine. Choose Allow PTH at the same instant. Compare the outlet with the unchanged inlet.",
    },
    {
      start: 24 / 60,
      at: 31 / 60,
      name: "A delayed response",
      what: on
        ? "PTH release has nearly returned to its starting rate. The kidney is still conserving more calcium. Compare the end of the band to minute 12."
        : "The calcium input starts to recover, but the circulating hormone and response stay level.",
    },
    {
      start: 35 / 60,
      at: 48 / 60,
      name: "Return to the glands",
      what: "Follow the signal back to the neck. The same one-hour calcium input drives both scenes. We compare fractions of the filtered calcium, without estimating a urine volume.",
    },
  ];
}
