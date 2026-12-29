import { display } from "./model";
import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
export const sinusoidSteps: Moment[] = [
  {
    start: 0,
    at: 0.11,
    name: "Along the vessel",
    what: "Red cells travel in blood. Insulin, in teal, is much smaller. It is dissolved in the liquid around them.",
  },
  {
    start: 0.27,
    at: 0.323,
    name: "At the lining",
    what: "The liver's smallest blood channels have groups of tiny windows in their walls. Try At the pores.",
  },
  {
    start: 0.405,
    at: 0.49,
    name: "Through a pore",
    what: "One insulin molecule moves through an opening in the wall. The red cells are too large to follow.",
  },
  {
    start: 0.56,
    at: 0.708,
    name: "Between cells",
    what: "There is a narrow, fluid-filled gap here. The liver cell reaches into this space with tiny projections.",
  },
  {
    start: 0.83,
    at: 0.972,
    name: "At a receptor",
    what: "Insulin has reached the arms of a receptor. Choose Insulin uptake to see how the surface folds around it.",
  },
];
export function sinusoidStudy(parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "red",
      name: "Red cells",
      color: "#e85559",
      note: "Red blood cells stay in the channel as they travel to a central vein. Watch the much smaller insulin leave through a window.",
    },
    {
      id: "pool",
      name: "In plasma",
      color: "#44caad",
      trace: "liverIn",
      note: "Insulin travels in plasma, the liquid part of blood. More teal folds are visible when the modeled inflow carries more insulin.",
    },
    {
      id: "insulin",
      name: "One insulin",
      color: "#42ffe1",
      trace: "liverIn",
      note: "The bright fold is one enlarged insulin molecule. Follow insulin holds it in the centre as you scrub. Its path through the fluid is illustrative.",
    },
    {
      id: "lining",
      name: "Lining",
      color: "#df9482",
      note: "Endothelial cells form a thin wall. Clusters of windows called sieve plates let smaller molecules pass through. Select At the pores for a cut through one opening.",
    },
    {
      id: "brush",
      name: "Microvilli",
      color: "#e7ab6c",
      note: "Tiny fingers of the liver cell increase the area in contact with fluid. They reach into the space of Disse, the gap between the liver cell and vessel.",
    },
    {
      id: "tip",
      name: "Binding site",
      color: "#ff9358",
      trace: "removedInsulin",
      note: "This receptor sits on a projection of a liver cell. The bright insulin joins three already bound here. This shows one possible arrangement. Choose Insulin uptake to see the surface fold.",
    },
    {
      id: "cell",
      name: "Liver cell",
      color: "#c96c47",
      trace: "removedInsulin",
      note: "A liver cell can respond to insulin and remove it from blood. The organ reading combines events across the entire liver.",
    },
  ];
  const site = sites.find((s) => s.id === target);
  return {
    kind: "sinusoid-wall",
    parent: parent || "sinusoids~body~blood",
    back: "Back to lobule",
    opening: "Open blood channel",
    target: site?.id ?? "",
    sites,
    title: site?.name ?? "How does insulin reach a liver cell?",
    note:
      site?.note ??
      "Follow the bright insulin fold through the lower wall of this sinusoid, a tiny liver vessel. Look for the red receptor just below it.",
    scope: "Whole liver · insulin",
    metrics: ["liverIn", "liverInsulin", "removedInsulin"],
    reading: (f) =>
      "Mixed blood enters at " +
      display(f, "liverIn") +
      "× resting insulin and leaves at " +
      display(f, "liverInsulin") +
      "×. The windows, gap and molecules are each enlarged by different amounts.",
    replay: {
      name: "Scrub sinusoid crossing",
      span: 11,
      start: 0.49,
      label: (t) => sinusoidSteps.reduce((name, m) => (t >= m.start ? m.name : name), sinusoidSteps[0].name),
    },
  };
}
