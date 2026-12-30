import type { Study, Site } from "./depth";
import type { KneePose } from "../simulation/knee";
import { smooth, sat } from "./tissue";

export const repeatSeconds = 5.2;
// An illustrative sliding-filament example in micrometres. The knee only
// supplies normalized displacement. No joint angle is turned into a personal
// length, motor-unit recruitment, muscle force or ATP consumption.
export function sarcomereAt(phase: number, knee?: KneePose) {
  const u = sat(phase);
  const shorten = knee ? knee.extension : smooth(0.11, 0.47, u) * (1 - smooth(0.6, 0.91, u));
  const calcium = knee ? undefined : smooth(0.025, 0.135, u) * (1 - smooth(0.49, 0.63, u));
  const thick = 1.6,
    thin = 1.1,
    span = 2.85 * (1 - 0.142 * shorten);
  const overlap = thin + thick / 2 - span / 2;
  return { phase: u, span, thick, thin, shorten, overlap, calcium };
}
export type Band = ReturnType<typeof sarcomereAt>;
export function pullLabel(u: number) {
  return u < 0.025 || u >= 0.91
    ? "Rest"
    : u < 0.11
      ? "Calcium rises"
      : u < 0.47
        ? "Pull"
        : u < 0.6
          ? "Release"
          : "Lengthen";
}
const sites: Site[] = [
  {
    id: "disc",
    name: "Z discs",
    note: "The two end plates mark the boundaries of one sarcomere. They come closer as the filaments slide past one another.",
  },
  {
    id: "actin",
    name: "Actin",
    color: "#f6a07a",
    note: "Thin filaments are anchored to the Z discs. The whole filament moves inward. It keeps its length.",
  },
  {
    id: "myosin",
    name: "Myosin",
    color: "#7fcce5",
    note: "The thick filament stays centred. Its projecting heads pull on actin. A new ATP lets a head detach. Splitting ATP prepares the head for another pull.",
  },
  {
    id: "titin",
    name: "Titin",
    note: "This elastic protein links a thick filament to a Z disc. Its flexible region is stretched as the sarcomere lengthens.",
  },
  {
    id: "mid",
    name: "M line",
    note: "Cross-links keep the thick filaments aligned at the middle. Measure from here to either Z disc as the muscle shortens.",
  },
  {
    id: "calcium",
    name: "Calcium",
    color: "#6bffcb",
    note: "Calcium binds to troponin. The covering strand moves off binding sites on actin so myosin can attach. Calcium is pumped back into storage during relaxation.",
  },
  {
    id: "atp",
    name: "ATP",
    color: "#ffdf70",
    note: "Choose Show ATP to see the gold markers reach the heads. Binding frees a head from actin and splitting ATP helps reset it. The muscle also spends ATP to move calcium back into storage.",
  },
];
export function bandStudy(parent: string, target: string): Study {
  const knee = fromKnee(parent);
  const shown = knee ? sites.slice(0, 5) : sites;
  const site = shown.find((s) => s.id === target);
  return {
    kind: "sarcomere",
    parent: parent || "fibres~~contractile",
    target: site?.id ?? "",
    sites: shown,
    back: knee
      ? "Back to knee"
      : parent.startsWith("reserve~")
        ? "Back to muscle fibre"
        : parent.startsWith("synthase")
          ? "Back to motor"
          : "Back to fibres",
    title: site?.name ?? "How muscle shortens",
    note:
      site?.note ??
      (knee
        ? "Straighten the knee. In this sample, the two end plates move together. The blue and coral filaments overlap more while keeping their own lengths."
        : "Watch the coral strands slide along blue myosin. The ends move together. Each strand keeps its length. Drag through one slow contraction to see how it works."),
    metrics: ["muscleUse", "delivery", "extraction"],
    scope: "All skeletal muscles",
    reading: () =>
      "One enlarged contraction. The spacing is illustrative. Blood oxygen use covers the whole muscle bed and cannot identify which fibre contracts.",
  };
}
export const fromKnee = (parent: string) => /^(knee|joint)(~|$)/.test(parent);
