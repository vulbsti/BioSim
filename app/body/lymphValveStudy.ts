import type { Study, Site } from "./depth";
import { display } from "./model";
import type { Moment } from "./replaySteps";
export const lymphPulse: Moment[] = [
  {
    start: 0,
    at: 0.06,
    name: "Closed",
    what: "The two edges meet at the end of the pale duct. Blood continues past the opening in the larger vein.",
  },
  {
    start: 0.13,
    at: 0.264,
    name: "Open",
    what: "A forward pressure difference can spread the two thin flaps. In this example the flaps bend toward the vein.",
  },
  {
    start: 0.34,
    at: 0.47,
    name: "Join blood",
    what: "The gold package passes between the flaps. The intestinal cell built this chylomicron around fat from the meal.",
  },
  {
    start: 0.57,
    at: 0.71,
    name: "Close again",
    what: "The edges come back together behind the package, helping limit reverse flow.",
  },
  {
    start: 0.79,
    at: 0.89,
    name: "Toward the heart",
    what: "Blood carries the package to the right side of the heart. It will pass through the lungs and the left heart before reaching fat tissue.",
  },
];
const sites: Site[] = [
  {
    id: "duct",
    name: "Duct",
    color: "#78deb8",
    trace: "lymphFat",
    note: "The thoracic duct collects lymph from the intestine and other regions. Here one branch enters a vein near the left collarbone.",
  },
  {
    id: "near",
    name: "Left flap",
    color: "#ffcf9d",
    trace: "lymphOutflow",
    note: "This thin leaflet is attached along half the opening. Its free edge moves toward the opposite leaflet. Left and right describe this view.",
  },
  {
    id: "far",
    name: "Right flap",
    color: "#ffcf9d",
    trace: "lymphOutflow",
    note: "The second leaflet completes the seal in this example. Human junctions vary in number, shape and even the presence of a valve.",
  },
  {
    id: "fat",
    name: "Package",
    color: "#ffd347",
    trace: "lymphOutflow",
    note: "A chylomicron carries many fat molecules. Its enlarged gold shell represents the surface layer of lipids and proteins.",
  },
  {
    id: "vein",
    name: "Vein",
    color: "#ac8ec5",
    trace: "fatReturn",
    note: "Blood draining from the head and arm meets lymph here. The stream heads toward the superior vena cava.",
  },
  {
    id: "blood",
    name: "Red cells",
    color: "#fc6e5e",
    note: "Red cells pass the junction in the vein. The fat package travels in the surrounding plasma.",
  },
];
export function lymphValveStudy(parent: string, target: string): Study {
  const selected = sites.find((s) => s.id === target);
  return {
    kind: "lymph-valve",
    parent: parent === "fat-pair" || parent.startsWith("lymph~") ? parent : "lymph~fat-body~angle",
    back: parent === "fat-pair" ? "Back to absorption" : "Back to duct",
    sites,
    target: selected?.id ?? "",
    opening: "Open junction wall",
    title: selected?.name ?? "Where lymph enters blood",
    note:
      selected?.note ??
      "Watch a gold package cross from the duct to the vein. This enlarged example shows one possible two-flap valve. Timing, sizes and movement are illustrative.",
    scope: "Whole meal · lymph",
    metrics: ["lymphFat", "lymphOutflow", "fatReturn", "fatBlood"],
    reading: (f) =>
      display(f, "lymphOutflow") +
      " g/min of meal fat reaches blood across this route. " +
      (f.lymphOutflow > 0
        ? "One enlarged package shows a possible passage."
        : "No package is passing at this minute."),
    replay: {
      name: "One lymph pulse",
      start: 0.47,
      span: 9,
      label: (t) =>
        t < 0.13
          ? "Edges meet"
          : t < 0.34
            ? "Opening"
            : t < 0.57
              ? "Crossing"
              : t < 0.79
                ? "Closing"
                : "In the vein",
    },
  };
}
