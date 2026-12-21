import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";

export const juicePathSteps: Moment[] = [
  {
    start: 0,
    at: 0.067,
    name: "Collect",
    what: "Find the pale streak in a small canal. Cells upstream have released digestive proteins. Duct cells add fluid rich in bicarbonate.",
  },
  {
    start: 0.16,
    at: 0.205,
    name: "Join",
    what: "Follow that streak into the wider duct. Other branches empty into it along the way. The juice carries trypsinogen, still inactive.",
  },
  {
    start: 0.327,
    at: 0.43,
    name: "Travel",
    what: "The juice moves through the gland toward its broad end. Try With juice to stay beside it, or turn the gland to see the bend ahead.",
  },
  {
    start: 0.545,
    at: 0.615,
    name: "Turn",
    what: "This pancreas has another outlet higher on the gut wall. Our sample takes the descending route through the main duct.",
  },
  {
    start: 0.76,
    at: 0.844,
    name: "Approach",
    what: "The duct curves toward the first bend of the small intestine. The yellow bile duct comes from above. Bile has a different source.",
  },
  {
    start: 0.93,
    at: 0.982,
    name: "Arrive",
    what: "Both ducts reach the same small mound in the gut wall. The final join is reconstructed. Choose At opening to see the intestinal side.",
  },
];
const sites: Site[] = [
  {
    id: "sample",
    name: "Juice",
    color: "#a3fce5",
    note: "One highlighted stretch of fluid carries proteins from the pancreas and bicarbonate from the duct lining. Mint intensity follows the modeled lipase supply.",
  },
  {
    id: "juice",
    name: "Main duct",
    color: "#5bbaa9",
    note: "Small ducts collect the fluid from groups of secreting cells. The main duct takes it through the head of the pancreas. The channel and contents are widened for visibility.",
  },
  {
    id: "accessory",
    name: "Second duct",
    color: "#85ced3",
    note: "This smaller channel leads to a separate opening higher in the intestine. The replay follows only the main outlet. The model assigns no flow split.",
  },
  {
    id: "gland",
    name: "Gland",
    color: "#dc9656",
    note: "The pancreatic tissue around these ducts contains clusters of enzyme-making cells called acini. A magnified acinus represents one such cluster.",
  },
  {
    id: "bile",
    name: "Bile duct",
    color: "#d3d867",
    note: "Bile comes from the liver. The yellow duct descends past the pancreas toward the same opening, separate from our sample.",
  },
  {
    id: "gut",
    name: "Gut wall",
    color: "#df8067",
    note: "This is the duodenum. Juice enters through a small opening in its wall called the major papilla. At opening looks inside.",
  },
];

export function juicePathStudy(parent: string, target: string): Study {
  const picked = sites.find((s) => s.id === target);
  return {
    kind: "juice-path",
    parent: parent || "biliary~~juice",
    target: picked?.id ?? "",
    back: parent.startsWith("acinus")
      ? "Back to acinus"
      : parent.startsWith("pancreas-cut")
        ? "Back to section"
        : "Back to ducts",
    sites,
    title: picked?.name ?? "Where does the juice go?",
    note:
      picked?.note ??
      "Follow the pale streak through the branching duct to the intestinal wall. Choose With juice for a closer moving view. Tap the fluid or a wall to inspect it.",
    scope: "Illustration · enlarged ducts",
    metrics: ["lipaseSupply", "lipase", "protease", "bileRelease"],
    reading: (f) =>
      "Lipase supply is " +
      display(f, "lipaseSupply") +
      "× baseline. This replay illustrates a route. The model gives no transit time or flow rate in a single duct.",
    replay: {
      name: "Pancreatic juice journey",
      start: 0.2,
      span: 18,
      label: (t) => juicePathSteps.filter((s) => s.start <= t).at(-1)?.name ?? "Collect",
    },
  };
}
