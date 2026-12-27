import type { Site, Study } from "./depth";
import { display, type Frame } from "./model";
import type { Moment } from "./replaySteps";
import { unpackStudy, address } from "./studyAddress";

export const neckSteps: Moment[] = [
  {
    start: 0,
    at: 0.055,
    name: "Inside the pouch",
    what: "Look through the yellow-green liquid. Here the wall curves around the widest part of the store.",
  },
  {
    start: 0.187,
    at: 0.269,
    name: "Lining folds",
    what: "The ridges are folds of the lining. Cells on this surface draw water out, concentrating the bile.",
  },
  {
    start: 0.365,
    at: 0.448,
    name: "Into the neck",
    what: "Ahead the space narrows. As the muscle contracts it drives bile through this neck.",
  },
  {
    start: 0.565,
    at: 0.636,
    name: "The turn",
    what: "Follow the bend. The neck connects the pouch to a much narrower duct.",
  },
  {
    start: 0.758,
    at: 0.823,
    name: "Cystic duct",
    what: "Oblique folds line the short duct. Bile can pass either way, depending on whether the pouch is releasing bile or refilling.",
  },
  {
    start: 0.916,
    at: 0.994,
    name: "At the junction",
    what: "Here bile from storage joins bile from the liver. Look ahead into the common duct that leads to the intestine.",
  },
];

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
  const origin = unpackStudy(parent);
  if (origin.name === "bile-pouch") {
    const base = section(origin.parent, origin.target, mixed);
    const lining = sites.filter((s) => s.id !== "wall" && s.id !== "bile");
    lining.push({
      id: "common",
      name: "Bile duct",
      color: "#b1c65a",
      trace: "bileRelease",
      note: "Bile runs down from the liver. This opening connects the cystic duct to that stream. The common bile duct carries both onward to the intestine.",
    });
    const chosen = lining.find((s) => s.id === target);
    return {
      kind: "bile-pouch",
      lumen: true,
      parent: address(base.kind, base.parent, base.target),
      back: "Back to pouch",
      title: chosen?.name ?? "From the pouch into the duct",
      note:
        chosen?.note ??
        "Drag to look around. Move along the folded lining to the narrow turn where the cystic duct begins.",
      sites: lining,
      target: chosen?.id ?? "",
      scope: "Gallbladder · inside the bile",
      metrics: base.metrics,
      reading: (f) =>
        (f.bileRelease > 0.005
          ? display(f, "bileStore") + "% of the starting store remains. "
          : "No release from storage here. ") + "Travel is magnified. The meal stays at the same time.",
      replay: {
        name: "Through the neck",
        span: 19,
        start: 0.055,
        label: (t) => neckSteps.filter((s) => s.start <= t).at(-1)!.name,
      },
    };
  }
  return section(parent, target, mixed);
}
function section(parent: string, target: string, mixed: boolean): Study {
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
