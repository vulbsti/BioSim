import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
const sites: Site[] = [
  {
    id: "probe",
    name: "Rounded tip",
    color: "#b6d2e3",
    note: "The clear tip presses down, holds still and lifts away. The skin flattens where it touches the tip. Watch the two endings deform below.",
  },
  {
    id: "surface",
    name: "Epidermis",
    color: "#ffb77d",
    note: "The outer layer forms fingerprint ridges. Under the pale surface, living cells sit along a wavy border. Pressure moves this border.",
  },
  {
    id: "meissner",
    name: "Meissner corpuscle",
    color: "#ffc541",
    note: "A sensory fibre winds between layers of supporting cells in a bump of the dermis. It responds to changes in touch. Watch it quiet down during a steady hold, then respond again as the skin springs back.",
  },
  {
    id: "merkel",
    name: "Merkel cells",
    color: "#60e8e3",
    note: "A sensory fibre branches into small discs next to cells at the base of the epidermis. This complex keeps signalling while the skin stays indented. It helps us feel edges and fine shapes.",
  },
  {
    id: "dermis",
    name: "Dermis",
    color: "#df7669",
    note: "This connective tissue supports the outer skin. Small vessels loop into its raised folds. Sensory nerves pass through it toward the surface.",
  },
];
export const fingerSteps: Moment[] = [
  {
    start: 0,
    at: 0.02,
    name: "Before contact",
    what: "Look for the gold stack just below the skin and the turquoise cells along its wavy border.",
  },
  {
    start: 0.09,
    at: 0.225,
    name: "Press down",
    what: "Both endings bend with the skin. Electrical impulses travel down both fibres.",
  },
  {
    start: 0.311,
    at: 0.51,
    name: "Hold still",
    what: "The gold ending falls quiet. The turquoise ending keeps sending impulses while the dent remains.",
  },
  {
    start: 0.649,
    at: 0.81,
    name: "Let go",
    what: "The skin moves again. The gold ending responds as the finger pad springs back.",
  },
  {
    start: 0.896,
    at: 0.98,
    name: "After contact",
    what: "Both fibres are quiet. Follow a signal from this patch through the hand to the brain.",
  },
];
export function fingerStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "fingertip",
    parent: parent.split("~")[0] === "touch" ? parent : "touch",
    target: site?.id ?? "",
    sites,
    back: "Back to pathway",
    opening: "Open fingertip",
    metrics: ["brainFlow"],
    scope: "Enlarged fingertip",
    title: site?.name ?? "Can you still feel it?",
    note:
      site?.note ??
      "Compare the two endings during a steady press. One responds most to movement. The other keeps telling the brain that something is there.",
    reading: () =>
      "Representative patch. Each mark illustrates an impulse. Shape, timing and number of impulses are illustrative.",
    replay: {
      name: "Finger press",
      span: 10.7,
      start: 0.509,
      label: (t) =>
        t < 0.09
          ? "Approach"
          : t < 0.311
            ? "Press"
            : t < 0.649
              ? "Steady pressure"
              : t < 0.896
                ? "Release"
                : "Rest",
    },
  };
}
