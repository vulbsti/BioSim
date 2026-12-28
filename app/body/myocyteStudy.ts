import type { Site, Study } from "./depth";
import { reach } from "./coronaryProfile";
import { address } from "./studyAddress";
import { atPhase, type HeartCycle } from "../simulation/heart";

// An illustrative longitudinal slice of one ventricular myocyte.
// Take the changing fraction directly from the chamber we are showing.
// Keeping length * width * depth constant makes the bulge reversible.
export function myocyteShape(c: HeartCycle, t: number, right = false) {
  const side = right ? "rv" : "lv";
  const full = c.summary.endDiastolic[side];
  const fraction = atPhase(c.volume[side], t) / full;
  const length = Math.pow(Math.min(1, Math.max(0.18, fraction)), 0.205);
  return { length, width: 1 / Math.sqrt(length) };
}
export function supplyShare(output: number, narrow: boolean) {
  if (!narrow) return 1;
  const open = reach(output, false).supply;
  return open > 0 ? Math.min(1, reach(output, true).supply / open) : 1;
}
const sites: Site[] = [
  {
    id: "membrane",
    name: "Cell membrane",
    note: "This sleeve encloses one heart muscle cell. Slide it open. The striped strands underneath shorten as the chamber empties.",
  },
  {
    id: "neighbours",
    name: "Neighbouring cells",
    note: "The muscle forms a connected network. A shortening cell pulls on the cells on either side through the dark joints at its ends.",
  },
  {
    id: "junction",
    name: "Intercalated discs",
    note: "Look for the dark zigzags at each end. These joints hold neighbouring cells together and allow electrical signals to pass between them.",
  },
  {
    id: "fibrils",
    name: "Contracting strands",
    note: "Each striped strand is a myofibril. Watch neighbouring stripes come closer as the cell pulls on its neighbours. As the ventricle fills again, they separate.",
  },
  {
    id: "nucleus",
    name: "Nucleus",
    note: "The purple oval in the centre contains the cell’s DNA. Contracting strands pass around it.",
  },
  {
    id: "mitochondria",
    name: "Mitochondria",
    note: "These folded structures sit among the contracting strands. They use oxygen to help supply ATP for contraction and relaxation.",
  },
  {
    id: "capillary",
    name: "Capillary",
    note: "The small vessel beside the cell brings oxygen. Its flow changes as the surrounding muscle squeezes and releases.",
  },
  {
    id: "red",
    name: "Red blood cells",
    note: "These cells carry oxygen in haemoglobin. Watch them move as the chamber fills and empties. They stay in the vessel.",
  },
];
export function myocyteStudy(parent: string, target: string, narrow = false): Study {
  const supply = parent.startsWith("coronary-bed~");
  const right = supply && parent.includes("right-coronary");
  const part = sites.find((s) => s.id === target);
  return {
    kind: "myocyte",
    coronaryExample: supply && narrow,
    parent: supply || parent.startsWith("chambers~") ? parent : address("chambers", "", "wall"),
    title: part?.name ?? "One heart muscle cell",
    target: part?.id ?? "",
    scope: (right ? "Right" : "Left") + " ventricle · one cell",
    sites,
    back: supply ? "To blood supply" : "Back to section",
    opening: "Open the heart muscle cell",
    metrics: ["heartRate", "output"],
    note:
      part?.note ??
      "Watch the two dark joints move toward each other. Open the cell to see the strands that pull them together.",
    reading: (f) =>
      narrow
        ? "The narrowing example delivers " +
          Math.round(100 * supplyShare(f.output, true)) +
          "% of the open artery’s supply. Only the capillary flow changes here. The cell still follows the same heartbeat."
        : "The graph shows blood in the ventricle. This enlarged cell shortens with it. Cell size and motion are illustrative.",
  };
}

export function myocyteLabel(id: string, name: string) {
  switch (id) {
    case "neighbours":
      return "Neighbours";
    case "junction":
      return "Cell joints";
    case "fibrils":
      return "Strands";
    case "red":
      return "Red cells";
    case "membrane":
      return "Membrane";
    default:
      return name;
  }
}
