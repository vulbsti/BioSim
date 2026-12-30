import type { Study, Site } from "./depth";
import { unpackStudy } from "./studyAddress";

// The surface atlas has five lobes. The airway atlas splits some segmental
// trees into many meshes. These ids are the first mesh of each named tree,
// after groupBranches. The two atlas versions don't define
// a measured distribution of air.
export const lobes = [
  [
    "7333",
    "Right upper",
    [2454, 2453, 2458],
    "The three groups of branches supply the apex, front and back of this lobe, above the horizontal fissure.",
  ],
  [
    "7383",
    "Right middle",
    [2449, 2451],
    "Two branching airways supply this small wedge between the upper and lower lobes.",
  ],
  [
    "7337",
    "Right lower",
    [2459, 2456, 2452, 2455, 2457],
    "A superior branch and four basal trees fan out toward the base of the lung. Rotate to see how far this lobe reaches up the back.",
  ],
  [
    "7370",
    "Left upper",
    [2444, 2447, 2443, 2476, 2441],
    "The edge curves around the heart. Below that notch, the tongue-shaped lingula belongs to this upper lobe.",
  ],
  [
    "7371",
    "Left lower",
    [2448, 2442, 2535, 2445, 2446],
    "The lower lobe sits above the diaphragm. Its branches reach the back and base of the lung.",
  ],
] as const;

// The left apical and posterior trees are individually named in this
// reference. The shape and order of these branches vary across lungs.
const labels: Record<number, string> = {
  2454: "Apical",
  2453: "Anterior",
  2458: "Posterior",
  2449: "Lateral",
  2451: "Medial",
  2459: "Superior",
  2456: "Medial basal",
  2452: "Anterior basal",
  2455: "Lateral basal",
  2457: "Posterior basal",
  2444: "Apical",
  2447: "Posterior",
  2443: "Anterior",
  2476: "Superior lingular",
  2441: "Inferior lingular",
  2448: "Superior",
  2442: "Medial basal",
  2535: "Anterior basal",
  2445: "Lateral basal",
  2446: "Posterior basal",
};

export const branches = lobes.flatMap(([code, lobe, numbers]) =>
  numbers.map((n) => ({
    id: "FJ" + n,
    lobe,
    name: labels[n],
    group: "tree-" + code,
    main: lobe.startsWith("Right") ? "FJ2539" : "FJ2450",
  })),
);

// Stay just inside a segment when entering from the outside. Looking
// all the way through its tip can frame a neighbouring wall instead.
export const segmentEntry = 95;
// A wall sample can be several levels below the named bronchus.
// Decode each parent in turn. The visitor may have switched branches
// while looking down the bronchus, without changing their return path.
export function airwaySample(view: string) {
  while (view) {
    const { name, parent, sample } = unpackStudy(view);
    const route = name === "air-entry" && sample?.startsWith("to-");
    if (name === "activity" || route) {
      const id = route ? sample!.slice(3) : parent;
      if (!branches.some((b) => b.id === id)) break;
      const patch = name === "activity" && view.match(/~(?:tips|spot)-([1-9]\d*)$/)?.[1];
      return { id, key: patch ? id + "/" + patch : id };
    }
    if (!["air-entry", "bronchiole", "alveoli", "air-sac", "hemoglobin"].includes(name)) break;
    view = parent;
  }
  return { id: "", key: "" };
}

// A sac reached straight from a named branch has the same supply as
// one opened through its tube or duct. An unlocated air sac still
// follows the whole breath. Keep the origin while inspecting hemoglobin.
export function regionalSac(view: string) {
  const first = unpackStudy(view);
  const sac = first.name === "hemoglobin" ? unpackStudy(first.parent) : first;
  if (sac.name !== "air-sac") return false;
  const source = unpackStudy(sac.parent).name;
  return (
    source === "bronchiole" || source === "alveoli" || (source === "activity" && !!airwayOrigin(sac.parent))
  );
}
export function airwayOrigin(view: string) {
  return airwaySample(view).id;
}

export function branchTo(id: string) {
  return (
    branches.find((p) => p.id === id || p.group === id)?.id ??
    (id === "left-main" || id === "FJ2450"
      ? "FJ2443"
      : id === "right-main" || id === "FJ2539"
        ? "FJ2458"
        : "")
  );
}

// A main opening is a choice of lung. Allow the opposite one to be
// followed from the shared fork, without replacing a route on this side.
export function alternateBranch(current: string, picked: string) {
  const next = branchTo(picked);
  if (current === next || branches.find((b) => b.id === current)?.main === picked) return "";
  return next;
}

export function airwaySite(key: string): Site | undefined {
  const found = branches.find((p) => p.id === key);
  const paired = key === "FJ2450" || key === "FJ2539";
  const right = key === "FJ2539";
  if (found)
    return {
      id: key,
      name: found.lobe + " · " + found.name.toLowerCase(),
      color: "#ffa184",
      note:
        "This branch carries air to a region of the " +
        found.lobe.toLowerCase() +
        " lobe. Blue bands move in and gold bands move out. Follow the wall to the smaller forks ahead.",
    };
  if (paired)
    return {
      id: key,
      name: right ? "Right main bronchus" : "Left main bronchus",
      color: "#ffa184",
      note: right
        ? "An early branch supplies the upper lobe. The passage ahead continues to the middle and lower lobes."
        : "The left main bronchus runs beneath the aortic arch. Its branches lead to the upper and lower lobes.",
    };
  if (key === "FJ2541")
    return {
      id: key,
      name: "Windpipe",
      color: "#ff978a",
      note: "The ridge ahead divides the airway between the two lungs. Choose a branch to see where it leads.",
    };
}
export function bronchialStudy(parent: string, target: string, id: string): Study | undefined {
  const route = branches.find((p) => p.id === id);
  if (!route) return;
  const selected = airwaySite(target);
  return {
    kind: "air-entry",
    airwayView: "inside",
    bronchus: route.id,
    parent: parent || "activity~" + route.id,
    back: parent.startsWith("lung-loop")
      ? "Back to air and blood"
      : parent.startsWith("air-entry")
        ? "Back to fork"
        : "Back to lungs",
    sites: selected ? [selected] : [],
    target: selected?.id ?? "",
    title: selected?.name ?? route.lobe + " · " + route.name.toLowerCase(),
    note:
      selected?.note ??
      "This route supplies the " +
        route.name.toLowerCase() +
        " region of the " +
        route.lobe.toLowerCase() +
        " lobe. Choose Fork to trace it from the windpipe. Tap the wall to identify a branch or open the map for context.",
    opening: "Travel along the bronchus",
    scope: "Both lungs",
    metrics: ["breaths", "tidal", "ventilation"],
    reading: () =>
      "The route follows a reconstruction from separate airway surfaces. The lining and joins are illustrated. Blue streaks trace the inward breath. Amber returns toward the throat. This example highlights one path. Neighbours also carry air. Volume covers both lungs.",
  };
}
