import type { Site, Study } from "./depth";
import { display, type Frame } from "./model";
const sites: Site[] = [
  {
    id: "wall",
    name: "Muscle wall",
    color: "#abaf62",
    trace: "bileStore",
    note: "Smooth muscle in the wall squeezes the pouch. In a meal, fat and protein reaching the small intestine stimulate release of a hormone called CCK. It helps trigger this contraction.",
  },
  {
    id: "folds",
    name: "Lining folds",
    color: "#de984c",
    trace: "bileStore",
    note: "The soft lining folds over itself as the pouch contracts. Its cells absorb water and salts, concentrating the bile between meals.",
  },
  {
    id: "bile",
    name: "Stored bile",
    color: "#d8dc65",
    trace: "bileStore",
    note: "The liver makes bile. This pouch stores some of it for later. Watch the surface of the liquid as the walls close around it.",
  },
  {
    id: "neck",
    name: "Neck",
    color: "#deaf64",
    trace: "bileRelease",
    note: "The broad pouch narrows here. Bile from the squeezing pouch passes through the neck into the cystic duct.",
  },
  {
    id: "cystic",
    name: "Cystic duct",
    color: "#94c459",
    trace: "bileRelease",
    note: "This short duct connects the pouch to the larger bile duct. Bile can enter the pouch between meals and leave it when food reaches the intestine.",
  },
];
export function dischargePeak(frames: Frame[]) {
  return frames.reduce((best, f, i) => (f.bileRelease > frames[best].bileRelease ? i : best), 0);
}
export function pouchStudy(parent: string, target: string, mixed: boolean): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "bile-pouch",
    parent: parent === "surface" || parent.startsWith("biliary") ? parent : "biliary~~reservoir",
    title: site?.name ?? "How does bile leave storage?",
    scope: "Gallbladder · illustrated section",
    opening: "Open the gallbladder",
    back: parent === "surface" ? "Back to gallbladder" : "Back to ducts",
    sites,
    target: site?.id ?? "",
    note:
      site?.note ??
      "Bile collects here between meals. Open the front and watch the folds gather as the muscle wall squeezes bile toward the neck.",
    metrics: ["bileStore", "bileRelease", "gutFat", "gutProtein"],
    reading: (f) =>
      mixed
        ? (f.bileRelease > 0.005
            ? display(f, "bileStore") +
              "% remains. Release is " +
              display(f, "bileRelease") +
              "% of the starting store per minute."
            : "The store starts full. Advance the meal to see it empty.") +
          " The section shows an example shape."
        : "The pouch starts full. Try a mixed meal to see stored bile leave. The liver also delivers bile directly.",
  };
}
