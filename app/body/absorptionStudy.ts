import type { Study } from "./depth";
import { display, type Case, type Frame, type Metric } from "./model";
import type { Moment } from "./replaySteps";

export const uptakeKinds = {
  glucose: { name: "Glucose", metric: "absorption", cue: "gold ring" },
  amino: { name: "Amino acid", metric: "proteinUptake", cue: "peach pair" },
  fat: { name: "Food fat", metric: "fatUptake", cue: "gold chains" },
  water: { name: "Water", metric: "waterUptake", cue: "blue cluster" },
} as const;
export type Crossing = keyof typeof uptakeKinds;
export function inTransit(f: Frame, k: Crossing) {
  return f[uptakeKinds[k].metric] > 0;
}
// Use the same material selected in the whole-meal balance. A zero
// uptake frame must not show a crossing of an unrelated nutrient.
export function mealCrossing(f: Frame, portion: "Carbs" | "Fat" | "Protein") {
  const kind = portion === "Fat" ? "fat" : portion === "Protein" ? "amino" : "glucose";
  return inTransit(f, kind) ? kind : undefined;
}
export function opportunities(f: Frame) {
  return (Object.keys(uptakeKinds) as Crossing[]).filter((k) => inTransit(f, k));
}
// Keep this cue and its shortcut in agreement. A vessel selection
// filters the incoming example. A goblet cell has a separate role.
export function tipCrossings(f: Frame, d: Study) {
  if (d.tipCell === "goblet") return [];
  const available = opportunities(f);
  return d.tipFlow ? available.filter((k) => (d.tipFlow === "lymph") === (k === "fat")) : available;
}
export const firstContact = 0.075;
export const crossingSeconds = 9;
export function crossingSteps(k: Crossing, edge = false): Moment[] {
  const fat = k === "fat",
    water = k === "water";
  const approach: Moment[] = fat
    ? [
        {
          start: 0,
          at: 0.075,
          name: "Mixed micelle",
          what: "Two fatty acids and a monoglyceride with a pink backbone travel with green bile salts. The imaginary cut in this tiny cluster lets you see inside.",
        },
        {
          start: 0.127,
          at: 0.195,
          name: "Leave the carrier",
          what: "The three products leave the cluster at the brush border. The green bile salts stay in the passage for reuse farther along the intestine.",
        },
      ]
    : [
        {
          start: 0,
          at: 0.08,
          name: "At the surface",
          what: edge
            ? "Find the " +
              uptakeKinds[k].cue +
              " beside this fold. The replay holds the lining still while liquid moves past."
            : water
              ? "The blue cluster represents some of the water bathing this cell. Water moves with the absorption of dissolved substances."
              : "Find the " +
                uptakeKinds[k].cue +
                " in the fluid beside the right edge. The short bristles belong to a lining cell.",
        },
      ];
  return [
    ...approach,
    {
      start: 0.21,
      at: fat ? 0.397 : 0.36,
      name: fat ? "Pack inside a cell" : "Across the lining",
      what: fat
        ? "The cell rebuilds fat and packs it with other lipids and proteins. Watch a new particle with a gold coat form inside. This is a chylomicron."
        : water
          ? "This example follows water through a lining cell. Water also moves between cells."
          : "The " +
            uptakeKinds[k].cue +
            " passes through the lining cell. Surface transport is condensed here.",
    },
    {
      start: 0.45,
      at: 0.585,
      name: "Into tissue fluid",
      what: fat
        ? "The new package leaves the cell and crosses the tissue toward the central lymph vessel."
        : "The cell releases material on the tissue side. It still has to enter a tiny blood vessel.",
    },
    {
      start: 0.685,
      at: 0.76,
      name: fat ? "Into lymph" : "Into blood",
      what: fat
        ? "The package enters the lacteal, the pale vessel with a closed tip. The red vessels remain separate."
        : "Look at the red vessel. The " +
          uptakeKinds[k].cue +
          " joins the flowing plasma between red blood cells.",
    },
    {
      start: 0.84,
      at: 0.98,
      name: fat ? "Down the lacteal" : "Out of the villus",
      what: fat
        ? "Lymph carries these packages away from the intestine. They reach circulating blood later."
        : water
          ? "Water mixes with plasma and contributes to the body's fluid. The cluster illustrates a route only."
          : "Blood takes absorbed nutrients from the small intestine toward the liver through the portal vein.",
    },
  ];
}
export function withCrossing(d: Study, id: Case, mixed: boolean, sample?: string): Study {
  const selectedTip = (d.kind === "bend" || d.kind === "tunnel") && d.atTip;
  const edge =
    selectedTip || (d.kind === "tunnel" && d.target === "uptake" && d.parent.split("~")[0] === "tunnel");
  if ((!edge && d.kind !== "villus") || !sample || !Object.hasOwn(uptakeKinds, sample)) return d;
  const k = sample as Crossing;
  if (id === "drink" ? k !== "water" : id !== "meal" || k === "water" || (!mixed && k !== "glucose"))
    return d;
  const { name, metric, cue } = uptakeKinds[k],
    fat = k === "fat",
    steps = crossingSteps(k, edge);
  const metrics: Metric[] = [metric, ...d.metrics.filter((key) => key !== metric)];
  return {
    ...d,
    transfer: k,
    back: selectedTip ? "Back to selected villus" : edge ? "Back to folds" : d.back,
    metrics,
    opening: undefined,
    title: edge
      ? name + " at the lining"
      : d.target && d.target !== "uptake"
        ? d.title
        : name + (fat ? " into lymph" : " into blood"),
    note: selectedTip
      ? "Follow the " +
        cue +
        " across a cell on this villus. A thin film shows a possible crossing here. Travel with it to see the enlarged " +
        (k === "fat" ? "fat package." : k === "glucose" ? "ring." : k === "water" ? "cluster." : "pair.")
      : edge
        ? "Track the " +
          cue +
          " from the liquid through the highlighted cell. Travel with it for a closer look. The symbol changes size to fit the view."
        : d.target && d.target !== "uptake"
          ? d.note
          : d.target === "uptake"
            ? fat
              ? "The green carrier stays outside. The pink backbone and gold chains enter the lining. A new gold coat forms inside the cell."
              : "The " +
                cue +
                " shows one enlarged example. Drag the replay to trace it from the lining to flowing blood."
            : "Tap the " +
              cue +
              " to pause and isolate this enlarged example. Drag the replay to follow each stage.",
    reading: (f) =>
      display(f, metric) +
      (k === "water" ? " mL/min" : " g/min") +
      " across the whole intestine. The replay illustrates one route at this minute.",
    sites: d.sites.map((s) =>
      s.id === "uptake" || (selectedTip && s.id === d.targetGroup) ? { ...s, trace: metric } : s,
    ),
    replay: {
      name: edge ? "Scrub contact" : "Scrub absorption",
      start: fat || selectedTip ? firstContact : 0.25,
      span: crossingSeconds,
      label: (t) => steps.reduce((name, step) => (t >= step.start ? step.name : name), steps[0].name),
    },
  };
}
