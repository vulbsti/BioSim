import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";

export const depotMoments: Moment[] = [
  {
    start: 0,
    at: 0.06,
    name: "Six together",
    what: "Look under the skin. Six molecules of regular human insulin sit between fat cells. Follow the bright one.",
  },
  {
    start: 0.15,
    at: 0.286,
    name: "Pairs",
    what: "As the fluid dilutes the insulin, the group can come apart. Three pairs drift away from one another.",
  },
  {
    start: 0.33,
    at: 0.44,
    name: "One separates",
    what: "Watch the bright fold separate from its partner. Each fold is a whole insulin molecule.",
  },
  {
    start: 0.46,
    at: 0.57,
    name: "Through tissue",
    what: "The molecule wanders in the fluid outside the cells. This one reaches a capillary. Others can enter lymph.",
  },
  {
    start: 0.635,
    at: 0.7,
    name: "Across the wall",
    what: "The bright fold passes from tissue fluid to blood. The crossing is enlarged and the fine steps through the lining are omitted.",
  },
  {
    start: 0.775,
    at: 0.945,
    name: "In blood",
    what: "Blood carries insulin in its liquid part, the plasma. It joins the return to the heart before reaching the liver.",
  },
];
const sites: Site[] = [
  {
    id: "insulin",
    name: "Injected insulin",
    color: "#79ffe0",
    note: "The bright molecule is part of a group of six. This example uses regular human insulin. Other forms behave differently.",
  },
  {
    id: "cell",
    name: "Fat cells",
    color: "#ffca6f",
    note: "A gold droplet fills most of each cell. Its nucleus lies at the edge. Insulin spreads outside the stored fat.",
  },
  {
    id: "matrix",
    name: "Tissue fluid",
    color: "#e8bbaf",
    note: "Insulin spreads by diffusion in fluid between the cells. The pink strands are protein fibres in that space.",
  },
  {
    id: "wall",
    name: "Capillary wall",
    color: "#fb8c7b",
    note: "A thin layer of cells separates tissue fluid from blood. The cutaway lets you see both sides.",
  },
  {
    id: "blood",
    name: "Red cells",
    color: "#fc5361",
    note: "Red cells carry oxygen. Insulin travels in the surrounding plasma, alongside the cells. Follow both downstream.",
  },
];
export function depotStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "insulin-depot",
    parent: parent === "insulin-route" ? parent : "",
    back: "Back to skin",
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "Injected insulin",
    note:
      site?.note ??
      "Look between the gold fat cells. A bright fold leaves its group and enters a tiny blood vessel. The meal model stays unchanged.",
    scope: "Meal only · no added insulin",
    metrics: ["release", "insulin", "glucose"],
    reading: () =>
      "The readings describe the original meal. This separate illustration adds no insulin to it. Molecules are enlarged and replay time does not predict absorption.",
    replay: {
      name: "Scrub injected insulin",
      span: 16,
      start: 0.06,
      label: (t) => depotMoments.reduce((name, m) => (t >= m.start ? m.name : name), depotMoments[0].name),
    },
  };
}
