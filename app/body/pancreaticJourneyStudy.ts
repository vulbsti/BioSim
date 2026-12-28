import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";
import { unpackStudy } from "./studyAddress";

export function fromSmallDuct(view: string) {
  const origin = unpackStudy(view);
  return origin.name === "pancreas-cut" && origin.target === "ductule";
}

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
    id: "ductule",
    name: "Small ducts",
    color: "#b0ebcd",
    note: "These enlarged branches collect fluid from the clusters of digestive cells at their ends. The bright fork empties into the side duct. Acinus opens one group of cells.",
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
  const small = parent.startsWith("acinus") || fromSmallDuct(parent);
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
      start: small ? 0.033 : 0.2,
      span: 18,
      label: (t) => juicePathSteps.filter((s) => s.start <= t).at(-1)?.name ?? "Collect",
    },
  };
}

export const bileSteps: Moment[] = [
  {
    start: 0,
    at: 0.069,
    name: "At the neck",
    what: "A bright yellow band marks bile leaving the pouch. Compare the start of the meal with peak release.",
  },
  {
    start: 0.163,
    at: 0.218,
    name: "At the junction",
    what: "Bile from the pouch joins the larger stream coming down from the liver.",
  },
  {
    start: 0.304,
    at: 0.418,
    name: "Past the bowel",
    what: "The common bile duct descends behind the first part of the intestine. Drag to see the passage from the side.",
  },
  {
    start: 0.527,
    at: 0.629,
    name: "Past the pancreas",
    what: "The bile duct passes close to the head of the pancreas. The green and mint passages carry different fluids.",
  },
  {
    start: 0.72,
    at: 0.827,
    name: "Side by side",
    what: "The pale pancreatic duct curves toward the same outlet. Digestive enzymes travel in that juice.",
  },
  {
    start: 0.924,
    at: 0.989,
    name: "Through the wall",
    what: "Both reach the mound on the gut lining. The final join is reconstructed. Choose At opening to watch the two fluids enter food.",
  },
];
export function storedSteps(quiet = false): Moment[] {
  if (!quiet) return bileSteps;
  const resting = [
    "The pouch is full. No bile is leaving it now. Change meal time to peak release to see the bright band.",
    "The liver can still supply bile directly to the intestine. The neck is quiet at this time.",
    "The route passes behind the first part of the intestine. No bright band is moving from storage.",
    "The bile duct descends past the pancreas. The mint duct is a separate route for pancreatic juice.",
    "Both ducts turn toward the same part of the gut. Scrubbing changes your position along this route.",
    "This is the outlet. Move the meal to peak release to see stored bile reach the intestine.",
  ];
  return bileSteps.map((s, i) => ({ ...s, what: resting[i] }));
}
const storageSites: Site[] = [
  {
    id: "sample",
    name: "Bile inside",
    color: "#fafc79",
    trace: "bileRelease",
    note: "The filled passage holds bile. When bile leaves storage, a bright band follows the route. The liver can also supply bile directly.",
  },
  {
    id: "reservoir",
    name: "Gallbladder",
    color: "#a6c754",
    trace: "bileStore",
    note: "Some of the bile made by the liver is held here between meals. The pouch shrinks as its contents leave.",
  },
  {
    id: "cystic",
    name: "Cystic duct",
    color: "#b8ce50",
    trace: "bileRelease",
    note: "The short duct links the gallbladder to the rest of the biliary tree. During release, bile travels away from the pouch.",
  },
  {
    id: "bile",
    name: "Bile duct",
    color: "#d3d867",
    note: "Above the junction this is the common hepatic duct. Below it the common bile duct carries bile toward the intestine.",
  },
  {
    id: "juice",
    name: "Pancreatic duct",
    color: "#83e0c8",
    note: "The pale ducts collect digestive juice from the pancreas. Their main branch carries it toward the intestinal opening beside the bile.",
  },
  {
    id: "hepatic",
    name: "Liver branches",
    color: "#b7bf56",
    note: "Smaller ducts in the liver feed the common hepatic duct. The junction with the cystic duct is just below them.",
  },
  ...sites.filter((x) => x.id === "gland" || x.id === "gut"),
];
export function bilePathStudy(parent: string, target: string): Study {
  const chosen = storageSites.find((s) => s.id === target);
  const home = parent.startsWith("bile-pouch") || parent.startsWith("biliary") ? parent : "biliary~~bile";
  return {
    kind: "bile-route",
    parent: home,
    back: home.startsWith("bile-pouch~bile-pouch")
      ? "Back inside gallbladder"
      : home.startsWith("bile-pouch")
        ? "Back to pouch"
        : "Back to ducts",
    sites: storageSites,
    target: chosen?.id ?? "",
    title: chosen?.name ?? "Where does stored bile go?",
    scope: "Illustrated duct route",
    note:
      chosen?.note ??
      "Follow one stretch of bile from the neck, through the larger duct and into the intestine. With bile moves the camera alongside it.",
    metrics: ["bileRelease", "bileStore", "lipaseSupply", "fatUptake"],
    reading: (f) =>
      (f.bileRelease > 0.005
        ? display(f, "bileRelease") + "% of the starting store is leaving per minute. "
        : "No bile is leaving storage now. ") +
      "The route is shown at one meal time. Travel speed and colours are illustrative.",
    replay: {
      name: "Bile journey",
      start: 0.069,
      span: 19,
      label: (t) => bileSteps.filter((s) => s.start <= t).at(-1)!.name,
    },
  };
}
