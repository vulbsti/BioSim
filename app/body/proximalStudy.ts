import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";

export const proximalStages: Moment[] = [
  {
    start: 0,
    at: 0.12,
    name: "In the tubule",
    what: "The filter lets glucose into this fluid. The gold rings show what arrives. Follow the large one to the brush at the bottom.",
  },
  {
    start: 0.21,
    at: 0.3,
    name: "With sodium",
    what: "The teal carrier SGLT2 binds a glucose and a sodium ion. Sodium moving down its gradient helps carry glucose into the cell.",
  },
  {
    start: 0.395,
    at: 0.51,
    name: "Inside the cell",
    what: "The two separate here. The blue sodium ion goes to the orange pump. This pump spends energy to keep sodium low inside the cell.",
  },
  {
    start: 0.585,
    at: 0.665,
    name: "Out through GLUT2",
    what: "The purple carrier faces the tissue. Glucose moves down its own concentration gradient. Sodium does not ride along with it.",
  },
  {
    start: 0.76,
    at: 0.9,
    name: "Back in blood",
    what: "Glucose crosses the tissue space and enters a nearby capillary. Filtration delivers it to the tubule. Recovery returns it to blood.",
  },
];
const sites: Site[] = [
  {
    id: "glucose",
    name: "Glucose",
    trace: "filteredGlucose",
    color: "#ffd668",
    note: "One enlarged ring follows a possible route back into blood. The smaller rings show the relative glucose load entering both kidneys’ tubules.",
  },
  {
    id: "brush",
    name: "Brush",
    trace: "filteredGlucose",
    note: "Thousands of tiny projections called microvilli give these cells more surface for taking up solutes. They form the brush border.",
  },
  {
    id: "entry",
    name: "SGLT2",
    trace: "filteredGlucose",
    color: "#66e8dc",
    note: "A sodium ion and glucose enter together from the tubule. SGLT2 handles much of this uptake in the first coil. The moving carrier here is schematic.",
  },
  {
    id: "sodium",
    name: "Sodium",
    trace: "filteredSodium",
    color: "#8ae3ff",
    note: "The blue sodium ion arrives with glucose, then leaves through a pump on the blood side. This simplified view leaves out the coupled movement of potassium.",
  },
  {
    id: "cell",
    name: "Cell",
    trace: "glucose",
    note: "This folded lining separates filtered fluid from blood. Its cells spend energy pumping sodium out. That maintains the gradient used by SGLT2.",
  },
  {
    id: "export",
    name: "GLUT2",
    trace: "glucose",
    color: "#d6acfa",
    note: "Glucose can leave this cell through GLUT2 without sodium. The space beyond leads to a small blood vessel.",
  },
  {
    id: "capillary",
    name: "Blood",
    trace: "glucose",
    color: "#f98075",
    note: "These capillaries collect water and solutes that leave the tubule. Watch the large gold ring pass between the red cells.",
  },
];

export function proximalStudy(parent: string, target: string): Study {
  const chosen = sites.find((s) => s.id === target);
  const filtered = parent.split("~")[0] === "filter-wall";
  return {
    kind: "proximal",
    sites,
    parent: filtered || parent.split("~")[0] === "nephron" ? parent : "nephron~kidney~proximal",
    target: chosen?.id ?? "",
    title: chosen?.name ?? "Recovering glucose",
    back: filtered ? "Back to filter wall" : "Back to nephron",
    opening: "Open the first coil",
    scope: "Both kidneys · estimate",
    note:
      chosen?.note ??
      "Look across the first coil of the tubule. A glucose ring starts in blue fluid. Two different carriers bring it back to blood.",
    metrics: ["filteredGlucose", "glucose", "gfr", "filteredSodium"],
    reading: (f) =>
      display(f, "glucose") +
      " mg/dL in blood × " +
      display(f, "gfr") +
      " mL/min filtered ÷ 100 gives the estimated glucose entering all tubules. The model doesn’t estimate glucose lost in urine.",
    replay: {
      name: "Follow filtered glucose",
      start: 0.1,
      span: 13,
      label: (t) => proximalStages.reduce((s, m) => (t >= m.start ? m.name : s), proximalStages[0].name),
    },
  };
}
