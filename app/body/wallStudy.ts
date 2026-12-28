import type { Site, Study } from "./depth";
import { heldCircuit } from "./circuitStops";
import { unpackStudy } from "./studyAddress";
import { branchKey, type CircuitAtlas } from "./circuitNetwork";

const sites: Site[] = [
  {
    id: "outer",
    name: "Outer coat",
    color: "#edb58b",
    note: "Wavy collagen fibres wrap the vessel and limit how far its wall can stretch.",
  },
  {
    id: "media",
    name: "Muscle layer",
    color: "#d07d60",
    note: "Smooth muscle can tighten to narrow the passage. This coat is usually thicker in arteries.",
  },
  {
    id: "lining",
    name: "Inner lining",
    color: "#ffad89",
    note: "The endothelium is the thin sheet of cells in direct contact with the blood.",
  },
  {
    id: "traveller",
    name: "One cell",
    color: "#ffcb76",
    note: "The gold rim marks one enlarged cell. It travels with the blood and stays inside the lining.",
  },
  {
    id: "blood",
    name: "Red cells",
    color: "#ff6464",
    note: "Red cells carry oxygen on hemoglobin. Their size and speed here are illustrated.",
  },
];

export function wallStudy(parent: string, target: string, sample = ""): Study | null {
  const back = heldCircuit(parent);
  if (!back) return null;
  const id = unpackStudy(back.view).target;
  if (!branchKey(id)) return null;
  const lumen = sample === "inside" || sample.startsWith("inside-");
  const visible = lumen ? sites.slice(2) : sites;
  const wallReturn = lumen ? sites.find((s) => s.id === sample.slice(7))?.id : undefined;
  const picked = visible.find((s) => s.id === target);
  return {
    kind: "vessel-wall",
    parent,
    sites: visible,
    lumen,
    wallReturn,
    target: picked?.id ?? "",
    title: picked?.name ?? "Vessel wall",
    scope: "Magnified section · illustrated layers",
    note:
      picked?.note ??
      "Open the near wall. Tap a coat or a passing cell to see it in place. The selected stretch runs across the screen in the direction of the atlas route.",
    back: "Back to vessel",
    opening: lumen ? undefined : "Open vessel wall",
    metrics: ["output", "heartRate", "delivery"],
    reading: () =>
      "The outer shape follows the atlas. Wall thickness and cells are illustrated. This vessel has no individual flow or oxygen reading.",
    replay: {
      name: "Blood in the section",
      start: 0.46,
      span: 8,
      label: (t) => (t < 0.33 ? "Entering" : t < 0.67 ? "Midway" : "Leaving"),
    },
  };
}

export function showWall(d: Study, atlas: CircuitAtlas) {
  const id = unpackStudy(d.parent).target;
  const window = atlas.get(id)?.section?.();
  if (!window) return false;
  d.wallSample = window;
  d.title = d.target ? d.title : window.name;
  d.scope = d.target ? window.name : "Magnified section · illustrated layers";
  if (d.lumen && !d.target) {
    d.scope = "Inside the " + (window.vein ? "vein" : "artery") + " · cells enlarged";
    d.note =
      "Ride just behind the red cell with the gold rim. Drag to look at the inner lining, then tap a cell or the wall to inspect it. The red cells are enlarged.";
  } else if (!d.target)
    d.note =
      "The wall opens along a short stretch of this " +
      (window.vein ? "vein" : "artery") +
      ". Follow the cell with the gold rim as it passes through the opening. Tap a cell or one of the exposed layers.";
  return true;
}
