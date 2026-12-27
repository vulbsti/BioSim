import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { display, type Frame } from "./model";
import { sampleAtSite, recruitment } from "./recruitment";
import { unpackStudy } from "./studyAddress";

export function reachesStorage(f: Frame, site: string) {
  const s = sampleAtSite(site);
  const state = recruitment(f, 1);
  return !!s && state.sugar && s.index < state.recruited;
}

export const storageSteps: Moment[] = [
  {
    start: 0,
    at: 0.035,
    name: "Just inside",
    what: "Muscle can use glucose for energy or store it. Follow the gold ring into storage.",
  },
  {
    start: 0.106,
    at: 0.196,
    name: "Add phosphate",
    what: "The blue phosphate from ATP keeps glucose from leaving through GLUT4.",
  },
  {
    start: 0.299,
    at: 0.369,
    name: "Two phosphates",
    what: "A second enzyme adds a lilac phosphate. The sugar briefly carries two.",
  },
  {
    start: 0.411,
    at: 0.48,
    name: "Take one back",
    what: "The enzyme takes the blue group. The lilac one remains on carbon 1.",
  },
  {
    start: 0.52,
    at: 0.655,
    name: "Prepare sugar",
    what: "Part of green UTP joins the sugar to make UDP-glucose. Two phosphates leave together.",
  },
  {
    start: 0.711,
    at: 0.79,
    name: "Meet the chain",
    what: "The prepared sugar meets the end of a chain in a glycogen granule.",
  },
  {
    start: 0.878,
    at: 0.96,
    name: "One longer",
    what: "Green UDP leaves. The gold sugar is now part of the coral chain.",
  },
];
const parts: Site[] = [
  {
    id: "unit",
    name: "Glucose",
    color: "#ffc343",
    note: "The same gold sugar travels through the replay. The ring stays intact as groups attach and leave. The small red atoms include the oxygen in the ring.",
  },
  {
    id: "p6",
    name: "At carbon 6",
    color: "#84cdff",
    note: "Hexokinase puts a phosphate from ATP on carbon 6. The product is glucose 6-phosphate. Phosphoglucomutase later removes this group.",
  },
  {
    id: "p1",
    name: "At carbon 1",
    color: "#caa8ff",
    note: "Phosphoglucomutase adds a second phosphate and takes the first one back. The sugar becomes glucose 1-phosphate. The remaining group later leaves with UDP.",
  },
  {
    id: "donor",
    name: "ATP",
    color: "#efa0aa",
    note: "ATP gives up its end phosphate and leaves as ADP. The nucleotide ends and charges are simplified.",
  },
  {
    id: "partner",
    name: "UTP to UDP",
    color: "#56d6ba",
    note: "UDP-glucose pyrophosphorylase joins part of UTP to glucose 1-phosphate. Two phosphates from UTP leave as pyrophosphate. Later UDP leaves the chain end.",
  },
  {
    id: "enzyme",
    name: "Enzymes",
    note: "In turn, hexokinase II, phosphoglucomutase, UDP-glucose pyrophosphorylase and glycogen synthase work on the sugar. The ribbons show human protein shapes at a reduced scale.",
  },
  {
    id: "glycogen",
    name: "Glycogen",
    color: "#dc8b83",
    note: "A glycogen granule contains many branched glucose chains. The bright new link adds one unit to an existing end. Muscle can draw on this store when it works.",
  },
];
export function storageStudy(parent: string, target: string): Study | null {
  const from = unpackStudy(parent),
    ring = sampleAtSite(from.target);
  if (from.name !== "uptake" || !ring) return null;
  const part = parts.find((p) => p.id === target);
  return {
    kind: "store-glucose",
    parent,
    storeRing: ring.id,
    target: part?.id ?? "",
    sites: parts,
    title: part?.name ?? "Store glucose #" + (1 + ring.index),
    scope: "One storage example in muscle",
    note:
      part?.note ??
      "Follow the gold ring. Watch the two phosphates arrive, then look for the new link at the end of a chain.",
    metrics: ["mealMuscle", "muscleStore", "action"],
    back: "Back to membrane",
    reading: (f) =>
      display(f, "mealMuscle") +
      " g stored from the meal across all skeletal muscles. One enlarged example. Distances and timing are illustrative.",
    replay: {
      name: "Prepare glucose for storage",
      start: 0.035,
      span: 23,
      label: (t) => storageSteps.filter((s) => s.start <= t).at(-1)!.name,
    },
  };
}
