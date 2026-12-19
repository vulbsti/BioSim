import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { patrolAt, type Patrol } from "../simulation/patrol";

const sites: Site[] = [
  {
    id: "shell",
    name: "Capsule",
    color: "#e2ac86",
    note: "A fibrous capsule surrounds the node. Open the near side to see the thin space for incoming lymph just under it.",
  },
  {
    id: "afferent",
    name: "Lymph in",
    color: "#afd5a0",
    note: "Several small vessels bring lymph from surrounding tissue. The fluid enters a sinus just below the capsule and flows toward the centre.",
  },
  {
    id: "follicle",
    name: "Follicles",
    color: "#e0b1e5",
    note: "B cells gather in the rounded follicles of the outer cortex. T cells usually patrol a deeper area.",
  },
  {
    id: "hev",
    name: "Blood",
    color: "#f37c82",
    note: "This is a high endothelial venule. Its plump lining cells let circulating lymphocytes slow down, hold on and squeeze into the node. The red cells keep moving in blood.",
  },
  {
    id: "zone",
    name: "T cell zone",
    color: "#d3a797",
    note: "In the paracortex, the T cell checks what nearby dendritic cells are displaying. In this example there is no match that activates it.",
  },
  {
    id: "sinus",
    name: "Lymph out",
    color: "#a0d2c1",
    note: "Lymph collects in channels near the centre. The outgoing vessel leaves at the indentation called the hilum. A T cell can leave the tissue with this fluid.",
  },
  {
    id: "patrol",
    name: "T cell",
    color: "#69ffd7",
    note: "The mint cell is now a mature T cell. It can keep travelling in blood or enter this node through the wall of the red vessel.",
  },
];
export function nodeStudy(parent: string, target: string, patrol: Patrol): Study {
  const site = sites.find((x) => x.id === target);
  return {
    kind: "node",
    parent,
    patrol,
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "How does a T cell enter a node?",
    scope: "Lymph node · one visit",
    metrics: [],
    opening: "Open lymph node",
    back: parent.startsWith("thymus") ? "Back to Thymus" : "Back to Vessels",
    note:
      site?.note ??
      "Follow the mint cell in the red vessel. Watch it meet the wall, then compare what happens if it passes by. Pale green channels carry lymph.",
    reading: () =>
      "A representative node later in circulation. Travel from the thymus is skipped. Cell sizes, paths and timing are enlarged or compressed. These two examples change whether one cell sticks. They do not predict an immune response.",
    replay: {
      name: "T cell visit",
      start: 0.27,
      span: 19,
      label(t) {
        const s = patrolAt(t, patrol);
        return {
          blood: "In blood",
          arrest: "Held at wall",
          wall: "Crossing wall",
          tissue: "In the node",
          sinus: "Entering lymph",
          lymph: "In lymph",
        }[s.where];
      },
    },
  };
}
export function patrolSteps(mode: Patrol): Moment[] {
  const enter = mode === "enter";
  return [
    {
      start: 0,
      at: 0.055,
      name: "In blood",
      what: "A mature T cell reaches a small blood vessel inside a lymph node. A different network brings lymph under the capsule.",
    },
    {
      start: 0.11,
      at: 0.171,
      name: enter ? "Hold on" : "Roll past",
      what: enter
        ? "The T cell slows and holds to the inner lining. The other blood cells pass it."
        : "The T cell touches the lining but does not stick firmly. Blood carries it on.",
    },
    {
      start: 0.194,
      at: 0.272,
      name: enter ? "Squeeze through" : "Stay in blood",
      what: enter
        ? "The T cell changes shape as it slips between two lining cells. Its nucleus follows through the narrow space."
        : "The mint cell remains in the blood vessel. Try the crossing at this same instant.",
    },
    {
      start: 0.351,
      at: 0.542,
      name: enter ? "Check the tissue" : "Past the junction",
      what: enter
        ? "The cell searches the T cell zone. In this visit it finds no matching display to activate it."
        : "The T cell travels along a vein. The node still receives lymph from surrounding tissue.",
    },
    {
      start: 0.652,
      at: 0.705,
      name: enter ? "Enter lymph" : "Venous return",
      what: enter
        ? "The T cell enters a lymph channel. Pale fluid arriving from around the node joins this outflow."
        : "The T cell stays with red blood cells. The separate lymph channel continues to drain.",
    },
    {
      start: 0.756,
      at: 0.946,
      name: enter ? "Leave the node" : "Two exits",
      what: enter
        ? "The T cell leaves in lymph. It can return to blood through larger lymph vessels and a duct."
        : "The mint cell leaves in venous blood. No mint cell enters the pale lymph vessel.",
    },
  ];
}
