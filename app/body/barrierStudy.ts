import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
const sites: Site[] = [
  {
    id: "juice",
    name: "Juice",
    color: "#ffb047",
    note: "The same pulse of acid enters the gel from above in both runs. Amber marks the incoming pulse. If food is present, watch fragments drift along the surface.",
  },
  {
    id: "gel",
    name: "Mucus",
    color: "#8ddcd2",
    note: "Mucin strands hold a gel against the surface. Less stirring lets a gradient persist. Tap the layer or move the white probe. Amber shows acid and turquoise shows bicarbonate.",
  },
  {
    id: "secretion",
    name: "Secretion",
    color: "#abedb8",
    note: "Pale packets at the tops of the cells release mucus. Turquoise marks bicarbonate, which helps neutralize incoming acid. Compare the same mucus with less bicarbonate.",
  },
  {
    id: "cells",
    name: "Cells",
    color: "#efa69a",
    note: "The row of surface cells lies under the gel. The probe at Cells reads the liquid just outside them. Other defences include junctions, blood flow and repair.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#f3777e",
    note: "Capillaries carry oxygen and nutrients to the lining and help remove acid that enters tissue. Both examples use the same illustrative flow.",
  },
];
export function barrierStudy(parent: string, target: string, limited: boolean): Study {
  const choice = sites.find((s) => s.id === target);
  return {
    kind: "barrier",
    parent,
    back: parent.startsWith("gastric-fluid") ? "Back to juice" : "Back to gland",
    target: choice?.id ?? "",
    blocked: limited,
    sites,
    title: choice?.name ?? "Why is the wall protected?",
    note:
      choice?.note ??
      "Follow an amber acid pulse into a layer of mucus. Bicarbonate rises from below in turquoise. Where they meet a pale band marks neutralization. Tap the layer to sample it.",
    scope: "Stomach · surface lining",
    metrics: [],
    opening: "Sample depth in stomach mucus",
    reading: () =>
      limited
        ? "Only 12% of the example supply enters from below. At the last step, try the probe near the cells. This local test cannot show damage or diagnose a condition."
        : "Move the probe from Juice to Cells. Compare a lower supply of bicarbonate. These are relative signals in one gel layer. Meal pH stays fixed.",
    replay: {
      name: "Surface acid challenge",
      span: 14,
      start: 0.97,
      label: (t) =>
        t < 0.05
          ? "Before acid"
          : t < 0.26
            ? "Acid arrives"
            : t < 0.65
              ? "Neutralizing"
              : t < 0.92
                ? "Pulse ends"
                : limited
                  ? "Acid at cells"
                  : "Buffer at cells",
    },
  };
}
export function barrierSteps(low: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.03,
      name: "Coat",
      what: "The cells below supply bicarbonate, held in a layer of mucus.",
    },
    {
      start: 0.05,
      at: 0.21,
      name: "Challenge",
      what: "The same pulse of acid enters from the stomach above.",
    },
    {
      start: 0.26,
      at: 0.56,
      name: "Meet",
      what: "Acid and bicarbonate react. The pale band sits where they are being used up.",
    },
    {
      start: 0.65,
      at: 0.785,
      name: "Spread",
      what: low
        ? "The pale band moves down as the supply falls behind."
        : "The lining replenishes bicarbonate. The gel still holds a lower layer of buffer.",
    },
    {
      start: 0.92,
      at: 0.975,
      name: "At the wall",
      what: low
        ? "Acid now reaches the cell surface. Restore the supply at the same instant."
        : "Buffer remains next to the cells. Try less bicarbonate at this same instant.",
    },
  ];
}
