import { iliacAddress } from "./iliacStudy";
import { carbonPath } from "./carbonTrail";
import { returnTime } from "./carbonStudy";
import { circuitAt, course } from "./circuitStudy";
import type { Study } from "./depth";
import type { Region } from "./organs";
import type { Metric } from "./model";
import { address, unpackStudy } from "./studyAddress";

const stops = {
  lung: ["lungs", "air-sac", "red-1", "uptake", "air sac"],
  left: ["heart", "chambers", "", "output", "left heart"],
  artery: ["heart", "aorta", "", "content", "aorta"],
  muscle: ["muscle", "fibres", "carrier-1", "muscleUse", "muscle"],
  vein: ["heart", "caval-mouths", "cava", "venousContent", "vein inlet"],
  right: ["heart", "chambers", "", "output", "right heart"],
  pulmonary: ["heart", "lung-outlet", "", "venousContent", "lung artery"],
} as const satisfies Record<string, readonly [Region, Study["kind"], string, Metric, string]>;
export function atPelvis(id: string, part: number) {
  return (id === "artery" && part >= 0.49) || (id === "vein" && part <= 0.72);
}
export function stopName(id: string, part?: number) {
  if (id === "artery" || id === "vein") {
    if (part === undefined) return id === "artery" ? "arteries" : "veins";
    if (atPelvis(id, part)) return id === "artery" ? "artery split" : "vein join";
  }
  return Object.hasOwn(stops, id) ? stops[id as keyof typeof stops][4] : "";
}

// Embed the frozen route position separately from the local beat, breath
// or cell transit. A bookmark inside a structure must work in a new tab.
export function holdCircuit(d: Study, at: number) {
  return (
    address(d.kind === "blood-ride" ? "blood-ride" : "oxygen-loop", d.parent, d.target) +
    (d.target ? "~" : "~~") +
    "held-" +
    Math.round(1e6 * at)
  );
}
export function visitStop(d: Study, at: number, selected: boolean) {
  const location = d.carbonLoop ? returnTime(at) : at;
  const here = circuitAt(location);
  const stage = (selected && course.find((p) => p.id === d.target)) || here.stage;
  const t = here.id === stage.id ? location : stage.at;
  const key = stage.id as keyof typeof stops;
  const [organ, kind, target, metric] = stops[key];
  const parent = holdCircuit(d, at);
  const part = circuitAt(t).part;
  if (atPelvis(key, part)) {
    const vein = key === "vein";
    return {
      key,
      organ: "vessels" as const,
      kind: "iliac" as const,
      metric: "muscleFlow" as const,
      t,
      part,
      view: iliacAddress(parent, { vein, side: "left" }),
    };
  }
  if (d.carbonLoop && key === "lung")
    return {
      key,
      organ,
      kind,
      metric: "clearance" as const,
      t,
      part,
      crossing: here.id === key ? carbonPath(at).escape : 0.5,
      view: address(kind, parent, "carbon"),
    };
  if (d.carbonLoop && key === "muscle")
    return {
      key,
      organ,
      kind,
      metric: "muscleCarbon" as const,
      t,
      part,
      view: address(kind, parent, "mitochondria"),
    };
  return { key, organ, kind, metric, t, part, view: address(kind, parent, target) };
}
export type CircuitStop = ReturnType<typeof visitStop>;
export function heldCircuit(view: string) {
  if (!view.startsWith("oxygen-loop~") && !view.startsWith("blood-ride~")) return;
  const { parent, target, sample } = unpackStudy(view);
  const hit = /^held-(\d{1,7})$/.exec(sample ?? "");
  if (!hit || +hit[1] > 1e6) return;
  return {
    at: +hit[1] / 1e6,
    view: address(view.startsWith("blood-ride~") ? "blood-ride" : "oxygen-loop", parent, target),
  };
}
