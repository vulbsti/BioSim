import { isDrainage } from "./mealRoute";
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
    note: "Look for the curved attachment inside the duct. A thin flap extends from that arch toward the vein. Its free edge meets the other flap as the valve closes.",
  },
  {
    id: "far",
    name: "Right flap",
    color: "#ffcf9d",
    trace: "lymphOutflow",
    note: "A pocket lies behind this flap. Look from the vein to see the two edges meet. Some human junctions have a different arrangement or no valve.",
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
export const clearLymph: Moment[] = [
  lymphPulse[0],
  lymphPulse[1],
  {
    ...lymphPulse[2],
    name: "Open passage",
    what: "Lymph can still reach blood between meals. No fat from this meal is arriving at this minute.",
  },
  { ...lymphPulse[3], what: "The two free edges move together as the forward pulse subsides." },
  {
    ...lymphPulse[4],
    what: "The blood moves toward the heart. There is no new fat from this meal in the returning lymph.",
  },
];

export function lymphValveStudy(parent: string, target: string, arriving = true): Study {
  const parts = arriving ? sites : sites.filter((s) => s.id !== "fat");
  const selected = parts.find((s) => s.id === target);
  return {
    kind: "lymph-valve",
    parent:
      isDrainage(parent) || parent === "fat-pair" || parent.startsWith("lymph~")
        ? parent
        : "lymph~fat-body~angle",
    back: isDrainage(parent)
      ? "Back to route"
      : parent === "fat-pair"
        ? "Back to absorption"
        : "Back to duct",
    sites: parts,
    target: selected?.id ?? "",
    opening: "Open junction wall",
    title: selected?.name ?? "Where lymph enters blood",
    note:
      selected?.note ??
      (arriving
        ? "Look up from the vein. The two edges separate, a gold package passes through and the opening closes again. This is one possible valve. Sizes and timing are illustrative."
        : "Lymph can still flow without fat from this meal. Watch how the leaflets open and meet again during an illustrated pulse."),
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
              ? arriving
                ? "Crossing"
                : "Open passage"
              : t < 0.79
                ? "Closing"
                : "In the vein",
    },
  };
}
