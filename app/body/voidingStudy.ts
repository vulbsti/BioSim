import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { voidAt, type OutletMode } from "../simulation/voiding";

const sites: Site[] = [
  {
    id: "wall",
    name: "Bladder wall",
    color: "#ef856a",
    note: "The detrusor is the muscle that squeezes the bladder. A weak contraction can leave urine behind even if the route out is open.",
  },
  {
    id: "urine",
    name: "Urine",
    color: "#ffcc65",
    note: "The section shrinks around the remaining urine. Watch the gold channel below the neck. The amount that has left plus the amount inside always equals the start.",
  },
  {
    id: "neck",
    name: "Neck",
    color: "#efac83",
    note: "Smooth muscle at the bladder outlet relaxes to let urine enter the urethra. Scrub through the start of the squeeze to see the funnel widen.",
  },
  {
    id: "prostate",
    name: "Prostate",
    color: "#efa873",
    note: "This gland surrounds the first part of the urethra. The narrow example reduces the available opening here. It makes no assumption about the cause or size of the gland.",
  },
  {
    id: "sphincter",
    name: "Sphincter",
    color: "#ed7e69",
    note: "The external urethral sphincter helps keep the passage shut. It relaxes as the outlet opens. Watch the striped muscle below the prostate.",
  },
  {
    id: "urethra",
    name: "Urethra",
    color: "#f2c291",
    note: "The urethra takes urine out of the bladder. The curved passage here follows the proximal part of one male anatomical reference. It continues beyond this section.",
  },
];
export function voidStudy(parent: string, target: string, mode: OutletMode, volume = 0): Study {
  const site = sites.find((s) => s.id === target),
    s = voidAt(volume, 1, mode);
  return {
    kind: "voiding",
    parent,
    back: "Back to filling",
    target: site?.id ?? "",
    sites,
    outflow: { mode, volume },
    opening: "Open bladder outlet",
    title: site?.name ?? "Why is urine left behind?",
    note:
      site?.note ??
      "Compare the narrow passage with the weak squeeze. Both can leave the same amount inside. Look at the opening through the prostate and the strength of the bladder wall.",
    scope: "One emptying · male reference",
    metrics: [],
    reading: () =>
      !volume
        ? "There is no urine at this moment. Go back to Filling and choose a time with some stored urine."
        : mode === "open"
          ? "Starts with the urine stored in this run. The open example empties fully. Change the passage or squeeze to compare at the same instant."
          : s.residual.toFixed(1) +
            " mL stays behind. Flow alone cannot tell the two examples apart. Squeeze and passage size are separate assumptions.",
    replay: {
      name: "One bladder emptying",
      span: 16,
      start: 0.51,
      label: (t) => voidAt(volume, t, mode).seconds.toFixed(1) + " s · " + s.duration + " s",
    },
  };
}
export function voidSteps(mode: OutletMode): Moment[] {
  return [
    {
      start: 0,
      at: 0.014,
      name: "Store",
      what: "The outlet is closed. The bladder holds urine that has collected from both kidneys.",
    },
    {
      start: 0.036,
      at: 0.121,
      name: "Relax",
      what: "The external sphincter relaxes. The opening at the neck widens before the strongest squeeze.",
    },
    {
      start: 0.147,
      at: 0.296,
      name: "Squeeze",
      what:
        mode === "weak"
          ? "The wall squeezes less strongly. The opening itself is unchanged."
          : "The muscular wall squeezes, pushing urine into the urethra.",
    },
    {
      start: 0.37,
      at: 0.51,
      name: "Peak flow",
      what:
        mode === "narrow"
          ? "Look for the constriction through the prostate. The wall still squeezes as strongly as in the open example."
          : mode === "weak"
            ? "The passage is wide. Flow matches the narrow example because the squeeze is weaker."
            : "The passage is open. Flow is greatest here. Try the other two examples at this instant.",
    },
    {
      start: 0.71,
      at: 0.821,
      name: "Slow down",
      what: "As the squeeze subsides, flow slows. The folds in the lining deepen as volume falls.",
    },
    {
      start: 0.9,
      at: 1,
      name: "Close",
      what:
        mode === "open"
          ? "This example leaves no residual urine. The kidneys keep making urine when you return to the body."
          : "The outlet closes. Compare how much remains with the other example or apply the result in Filling.",
    },
  ];
}
