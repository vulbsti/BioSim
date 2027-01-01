import { portalParent, portalSection, portalVeinId } from "./insulinRoute";
import type { Moment } from "./replaySteps";
import { bloodSaturation, boundSites } from "./bloodStudy";
import type { Site, Study } from "./depth";
import { heldCircuit } from "./circuitStops";
import { address, unpackStudy } from "./studyAddress";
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
    note: "These flat cells form the endothelium. Here they stretch along the flow. The darker ovals mark their nuclei.",
  },
  {
    id: "traveller",
    name: "One cell",
    color: "#ffcb76",
    note: "Look at the pale centre as the gold rim turns. The disc dips inward on both sides. Hemoglobin inside carries oxygen.",
  },
  {
    id: "blood",
    name: "Red cells",
    color: "#ff6464",
    note: "Red cells carry oxygen on hemoglobin. Their size and speed here are illustrated.",
  },
];

const portalSites: Site[] = sites.map((site) =>
  site.id === "traveller"
    ? {
        id: "insulin",
        name: "Insulin",
        color: "#69e9d5",
        note: "The folded teal protein is insulin. It travels in the liquid between red cells. The large example is magnified again.",
      }
    : site.id === "lining"
      ? {
          ...site,
          note: "These cells line the portal vein. Farther on, tiny liver channels have openings that insulin can pass through.",
        }
      : site,
);
export const portalSteps: Moment[] = [
  {
    start: 0,
    at: 0.12,
    name: "From the pancreas",
    what: "Insulin released by the pancreas joins blood flowing to the liver. Find the large teal fold.",
  },
  {
    start: 0.33,
    at: 0.5,
    name: "In the plasma",
    what: "Insulin moves in the liquid around red cells. More teal folds indicate a higher portal insulin level.",
  },
  {
    start: 0.67,
    at: 0.89,
    name: "Toward the liver",
    what: "The portal vein divides inside the liver. Some insulin will reach receptors on liver cells.",
  },
];
// A lobule is a local enlargement, so its replay must not replace the
// position in the upstream vessel, the body route or the meal clock.
export function intoLiver(view: string, phase: number, cut: number) {
  const held = view + "~held-" + Math.round(phase * 1e6) + "-" + Math.round(cut);
  return address("sinusoids", held, "portal") + "~inflow";
}

// The protein and vessel have independent cuts. Keep the blood replay
// at its own instant while the visitor switches oxygen samples.
export function insideDisc(view: string, phase: number, cut: number, rich: boolean) {
  const held = view + "~held-" + Math.round(phase * 1e6) + "-" + Math.round(cut);
  return address("hemoglobin", held) + (rich ? "" : "~~return");
}
export function discReturn(parent: string) {
  const match = /^(vessel-wall~[^~]+~traveller~inside(?:-[a-z]+)?)~held-(\d{1,7})-(\d{1,3})$/.exec(parent);
  if (!match || +match[2] > 1e6 || +match[3] > 100) return;
  const view = match[1],
    { parent: source, target, sample } = unpackStudy(view);
  const d = wallStudy(source, target, sample);
  if (
    !d?.lumen ||
    d.portalSignal ||
    d.target !== "traveller" ||
    sample !== "inside" + (d.wallReturn ? "-" + d.wallReturn : "")
  )
    return;
  return { view, phase: +match[2] / 1e6, cut: +match[3], source };
}

export function portalReturn(parent: string) {
  if (!parent.startsWith(portalSection)) return;
  const match = /^(.*)~held-(\d{1,7})-(\d{1,3})$/.exec(parent);
  if (!match || +match[2] > 1e6 || +match[3] > 100) return;
  const view = match[1];
  const { parent: source, target, sample } = unpackStudy(view);
  if (source !== portalParent || view.split("~").length > 4) return;
  const d = wallStudy(source, target, sample);
  if (!d || target !== d.target || (sample && sample !== "inside" + (d.wallReturn ? "-" + d.wallReturn : "")))
    return;
  return { view, phase: +match[2] / 1e6, cut: +match[3] };
}

export function viaPortalVein(view: string) {
  // The lobule, a pore and the receptor can each be linked directly.
  for (let i = 0; i < 3; i++) {
    const { name, parent } = unpackStudy(view);
    if (name === "sinusoids") return !!portalReturn(parent);
    if (name !== "sinusoid-wall" && name !== "insulin-capture") return false;
    view = parent;
  }
  return false;
}

// Keep the original body selection as the parent of the wall and
// its ride so either one can return to that vessel.
export function heartWallId(view: string) {
  return /^(?:surface|activity)~route~(FJ\d{1,5}M?)$/.exec(view)?.[1];
}

export function wallStudy(parent: string, target: string, sample = ""): Study | null {
  const bodyWall = heartWallId(parent);
  const back = heldCircuit(parent);
  const portal = parent === portalParent;
  if (!portal && !bodyWall && (!back || !branchKey(unpackStudy(back.view).target))) return null;
  const lumen = sample === "inside" || sample.startsWith("inside-");
  const options = portal ? portalSites : sites;
  const visible = lumen ? options.slice(2) : options;
  const wallReturn = lumen ? options.find((s) => s.id === sample.slice(7))?.id : undefined;
  const picked = visible.find((s) => s.id === target);
  return {
    kind: "vessel-wall",
    parent,
    sites: visible,
    lumen,
    wallReturn,
    portalSignal: portal,
    target: picked?.id ?? "",
    title: picked?.name ?? "Vessel wall",
    scope: "Magnified section · illustrated layers",
    note:
      picked?.note ??
      "Open the near wall. Tap a coat or a passing cell to see it in place. The selected stretch runs across the screen in the direction of the atlas route.",
    back: bodyWall ? "Back to body" : portal ? "Back to insulin route" : "Back to vessel",
    opening: lumen ? undefined : "Open vessel wall",
    metrics: portal ? ["portalInsulin", "liverInsulin", "insulin"] : ["output", "heartRate", "delivery"],
    reading: portal
      ? (f) =>
          f.portalInsulin.toFixed(2) +
          "× resting arterial insulin in the model’s portal blood. Counts and sizes are illustrative."
      : () =>
          "The outer shape follows the atlas. Wall thickness and cells are illustrated. This vessel has no individual flow or oxygen reading.",
    replay: {
      name: portal ? "Insulin in the portal vein" : "Blood in the section",
      start: 0.46,
      span: 8,
      label: (t) =>
        portal
          ? portalSteps[t < 0.33 ? 0 : t < 0.67 ? 1 : 2].name
          : t < 0.33
            ? "Entering"
            : t < 0.67
              ? "Midway"
              : "Leaving",
    },
  };
}

export function showWall(d: Study, atlas: CircuitAtlas) {
  const id = d.portalSignal ? portalVeinId : unpackStudy(d.parent).target;
  const window = heartWallId(d.parent) ? atlas.bodySection?.(id) : atlas.get(id)?.section?.(d.portalSignal);
  if (!window) return false;
  d.wallSample = window;
  d.title = d.target ? d.title : window.name;
  d.scope = d.target ? window.name : "Magnified section · illustrated layers";
  if (d.portalSignal) {
    d.scope = d.target ? window.name : "Hepatic portal vein · enlarged sample";
    if (!d.target)
      d.note = d.lumen
        ? "Look along the vein toward the liver. Tap the teal fold or the lining. The protein and blood cells are shown at different scales."
        : "Tap the folded teal protein. The wall follows the atlas. The cut illustrates the contents of one short stretch of vein.";
    return true;
  }
  if (d.lumen) {
    const sample = window.rich ? "arterial" : "venous";
    const label = window.rich ? "arterial" : "mixed venous";
    const note = "Blue pairs show oxygen on hemoglobin in a model " + label + " sample.";
    d.sites = d.sites.map((site) =>
      site.id === "traveller" ? { ...site, note: "Slide toward Inside. " + note } : site,
    );
    if (d.target === "traveller") {
      d.note = note + " Tap a protein inside.";
      d.reading = (f) =>
        bloodSaturation(f, sample).toFixed(1) +
        "% of sites filled in the sample. This example shows " +
        boundSites(f, sample) +
        " of 4. Local oxygen in this vessel is unknown.";
    }
  }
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
