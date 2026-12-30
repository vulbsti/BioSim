import { sweatDrive, sweatFate } from "../simulation/thermal";
import type { Study, Site } from "./depth";
import type { Frame } from "./model";

// Same scale in the surface shader and the whole-body key. It shows
// relative perfusion and carries no temperature measurement.
export function skinTint(flow: number, rest: number) {
  return Math.min(1, Math.max(0, (flow / Math.max(0.001, rest) - 1) / 0.48));
}

export function heatControl(f: Pick<Frame, "time" | "air" | "exercise" | "sweat" | "efficiency">) {
  // The first frame is the resting sample. Subsequently the engine sets
  // secretion before stepping core temperature. Recover the actual core
  // contribution in this sample, avoiding a one-step look ahead.
  const { base, effort, ambient } = sweatDrive(f.time ? f.air : 22, f.time ? f.exercise : 0, 37);
  const feedback = Math.max(0, f.sweat - (base + effort + ambient));
  return { base, effort, ambient, feedback, total: f.sweat, ...sweatFate(f.sweat, f.efficiency) };
}

export const signalLegs = [
  { edge: 0.12, title: "Warm skin", key: "skin" },
  { edge: 0.34, title: "To the brain", key: "inward" },
  { edge: 0.47, title: "Hypothalamus", key: "control" },
  { edge: 0.65, title: "Down the cord", key: "cord" },
  { edge: 0.83, title: "To the gland", key: "outward" },
  { edge: 1, title: "Sweat forms", key: "gland" },
];
export const signalLeg = (phase: number) => signalLegs.find((l) => l.edge >= phase) ?? signalLegs.at(-1)!;
const parts: Site[] = [
  {
    id: "skin",
    trace: "skinFlow",
    name: "Skin",
    color: "#ff9965",
    note: "A patch on the upper back stands for sensory endings in warm skin. Blood delivers heat to the surface. The air setting is a proxy here. Skin temperature is unknown.",
  },
  {
    id: "inward",
    trace: "sweat",
    name: "Sensory",
    color: "#72e5fb",
    note: "Sensory fibres enter the back of the spinal cord. Relays in the cord and brainstem carry information about warmth toward the hypothalamus.",
  },
  {
    id: "control",
    trace: "temp",
    name: "Hypothalamus",
    color: "#ffc67b",
    note: "The front of the hypothalamus helps coordinate heat loss. It responds to warmth inside the body as well as signals from skin. Look at the contribution from core temperature.",
  },
  {
    id: "cord",
    trace: "sweat",
    name: "Cord",
    color: "#f1a45f",
    note: "A descending command runs through the brainstem to sympathetic nerve cells in the spinal cord. The paths are enlarged and their exact course is illustrative.",
  },
  {
    id: "outward",
    trace: "sweat",
    name: "Sympathetic",
    color: "#ffd26b",
    note: "A nerve leaving the cord meets another nerve cell beside the spine. That cell reaches the skin and releases acetylcholine near coiled sweat glands.",
  },
  {
    id: "gland",
    trace: "cooling",
    name: "Gland",
    color: "#78e3db",
    note: "Acetylcholine signals the coil to secrete fluid. Sweat that evaporates cools the body. Try reducing evaporation and compare sweat volume with cooling.",
  },
];
export function heatStudy(parent: string, target: string): Study {
  const site = parts.find((s) => s.id === target);
  return {
    kind: "heat-path",
    parent,
    sites: parts,
    target: site?.id ?? "",
    back: parent === "body" ? "Back to body" : parent.startsWith("sweat") ? "Back to gland" : "Back to skin",
    title: site?.name ?? "What starts sweating?",
    note:
      site?.note ??
      "Follow the blue sensory path from the upper back to the brain. The gold return path reaches a sweat gland. Scrub the signal to separate the steps. Timing and nerve paths are illustrative.",
    scope: "Whole body",
    metrics: ["sweat", "cooling", "temp", "skinFlow"],
    reading: (f) =>
      f.sweat.toFixed(1) +
      " mL of sweat form per minute. Evaporation removes " +
      Math.round(f.cooling) +
      " W.",
  };
}
