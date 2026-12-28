import type { Study, Site } from "./depth";
import { bandStudy } from "./contraction";
import { myocyteShape } from "./myocyteStudy";
import { smooth, sat } from "./tissue";
import type { HeartCycle } from "../simulation/heart";

export const bandSteps = ["Signal", "Release", "Pull", "Recover"] as const;

// The millisecond timing of free calcium is not available as a body input.
// Make the order visible in the same replay as ejection. The chamber fixes
// the strip length, independently of the illustrative activation envelope.
function windowIn(c: HeartCycle, right: boolean) {
  const { opens, closes } = c.events[right ? "pulmonary" : "aortic"];
  return opens > 0 && closes > opens ? { opens, closes } : { opens: 0.1, closes: 0.39 };
}

export function bandStop(c: HeartCycle, step: (typeof bandSteps)[number], right = false) {
  const { opens, closes } = windowIn(c, right);
  switch (step) {
    case "Signal":
      return opens * 0.27;
    case "Release":
      return opens * 0.78;
    case "Pull":
      return opens + (closes - opens) * 0.52;
    case "Recover":
      return closes + 0.065 * (1 - closes);
  }
}

export function heartBandAt(c: HeartCycle, t: number, right = false) {
  const { opens, closes } = windowIn(c, right);
  const { length } = myocyteShape(c, t, right);
  const early = t / opens;
  const e = (t - opens) / (closes - opens);
  const wave = early / 0.54;
  const entry = smooth(0.1, 0.38, early) * (1 - smooth(0.64, 1.4, early));
  const release = smooth(0.33, 0.72, early) * (1 - smooth(0.04, 0.54, e));
  const uptake = smooth(0.5, 0.96, e) * (1 - smooth(0.06, 0.52, (t - closes) / (1 - closes)));
  const calcium = smooth(0.43, 1.18, early) * (1 - smooth(0.62, 1.4, e));
  const span = 2.85 * length;
  return {
    phase: sat(0.11 + 0.36 * e),
    span,
    thick: 1.6,
    thin: 1.1,
    shorten: 1 - length,
    overlap: 1.9 - span / 2,
    calcium,
    entry,
    release,
    uptake,
    wave,
    early,
    e,
  };
}
const detail: Site[] = [
  {
    id: "tubule",
    name: "T-tubule",
    color: "#5dc1fc",
    note: "The blue tube is a fold of the cell surface. The yellow flash shows an electrical signal reaching deep inside the cell. Choose Signal to catch it.",
  },
  {
    id: "trigger",
    name: "Calcium entry",
    note: "During the signal, L-type channels open in the tube wall. A little calcium enters the narrow gap next to the internal store. It triggers a much larger release.",
  },
  {
    id: "store",
    name: "Calcium store",
    color: "#8ddab4",
    note: "The green network wraps around the filaments. Its full name is the sarcoplasmic reticulum. It stores calcium between beats. Compare Release and Recover.",
  },
  {
    id: "gate",
    name: "Release channels",
    note: "Calcium entering through the blue tube opens nearby channels called RyR2. Watch the green flash spread from the store to the filaments.",
  },
  {
    id: "pump",
    name: "Calcium pumps",
    note: "During recovery these pumps use ATP to move calcium back into the store. Less calcium stays on troponin, so the muscle can relax. The cell also sends some calcium outside.",
  },
];
const sites = [
  ...detail,
  ...bandStudy("", "").sites.map((s) =>
    s.id === "atp"
      ? {
          ...s,
          note: "Choose Pull. The gold markers show ATP reaching myosin. Binding ATP frees a head from actin. Splitting ATP helps prepare another stroke. Calcium pumps also use ATP.",
        }
      : s,
  ),
];
export function heartBandStudy(parent: string, target: string): Study {
  const from = parent.startsWith("myocyte~") ? parent : "myocyte~chambers!!wall";
  const site = sites.find((s) => s.id === target);
  return {
    kind: "heart-band",
    parent: from,
    target: site?.id ?? "",
    sites,
    back: "Back to cell",
    title: site?.name ?? "What makes a cell pull?",
    scope: (from.includes("right-coronary") ? "Right" : "Left") + " ventricle · one sarcomere",
    metrics: ["heartRate", "output"],
    note:
      site?.note ??
      "Choose Signal, then Release. Green calcium reaches the coral strands. At Pull, blue heads draw them inward. Watch calcium return to storage during recovery.",
    reading: () =>
      "One repeat of a striped strand. The graph tracks blood in the ventricle. Colours and timing illustrate the sequence inside the cell.",
  };
}
