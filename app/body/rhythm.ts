import type { Site, Study } from "./depth";
import type { HeartCycle } from "../simulation/heart";
import { atPhase } from "../simulation/heart";

// The pump uses ventricular contraction as its phase origin. Visitors
// start one step earlier, at the sinus node. Relate both clocks using
// the same sqrt(period) scaling as activation() in simulation/heart.
// Intervals inside the electrical sequence are illustrative.
export const paceLead = 0.193;
const wrap = (t: number) => t - Math.floor(t);
export const beatRoot = (rate: number) => Math.sqrt(60 / rate);
export function sinceFiring(phase: number, rate: number) {
  return wrap(phase + paceLead / beatRoot(rate));
}
export function pumpPhase(since: number, rate: number) {
  return wrap(since - paceLead / beatRoot(rate));
}
export const moments = [
  { name: "SA node fires", part: "sinus", start: 0, at: 0.011 },
  { name: "Atria activate", part: "atria", start: 0.022, at: 0.055 },
  { name: "AV delay", part: "av", start: 0.091, at: 0.112 },
  { name: "Bundle divides", part: "bundle", start: 0.136, at: 0.154 },
  { name: "Branches spread", part: "network", start: 0.17, at: 0.195 },
  { name: "Walls activate", part: "ventricles", start: 0.213, at: 0.235 },
  { name: "Ejection", part: "ventricles", start: 0.284, at: 0.395 },
  { name: "Relaxation", part: "ventricles", start: 0.49, at: 0.512 },
] as const;
export function eventAt(since: number, rate: number) {
  const elapsed = since * beatRoot(rate);
  let index = 0;
  while (index + 1 < moments.length && elapsed >= moments[index + 1].start) index++;
  return index;
}
export function atEvent(index: number, rate: number) {
  const t = moments[index];
  return Math.min(
    0.99,
    index === moments.length - 1 ? 0.5 * (1 + t.start / beatRoot(rate)) : t.at / beatRoot(rate),
  );
}
export function rhythmAt(c: HeartCycle, phase: number) {
  const bpm = c.point.heartRate,
    root = beatRoot(bpm),
    since = sinceFiring(phase, bpm);
  const event = eventAt(since, bpm);
  const ms = Math.round((since * 60000) / bpm);
  const left = Math.round(atPhase(c.volume.lv, phase));
  return { bpm, since, elapsed: since * root, event, ms, left };
}
const sites: Site[] = [
  {
    id: "sinus",
    name: "SA node",
    color: "#ffdc84",
    trace: "heartRate",
    note: "A group of pacemaker cells near the large vein at the top of the right atrium starts each beat. Adrenaline can make them fire sooner. They also receive signals directly from nerves.",
  },
  {
    id: "atria",
    name: "Atria",
    color: "#e68b6c",
    note: "The electrical change spreads across the two upper chambers. Their contraction finishes filling the ventricles below.",
  },
  {
    id: "av",
    name: "AV node",
    color: "#f4b886",
    note: "Near the lower part of the wall between the atria, the electrical signal slows. This gives the ventricles time to fill. Step from AV delay to Bundle divides.",
  },
  {
    id: "bundle",
    name: "Bundle",
    color: "#fff2af",
    note: "The bundle of His carries the signal out of the AV node and divides into branches on either side of the wall between the ventricles.",
  },
  {
    id: "network",
    name: "Purkinje",
    color: "#92eece",
    note: "Specialized muscle fibres spread the signal rapidly along the inner walls. The branches you see here follow the chamber surfaces. Their individual routes are illustrated.",
  },
  {
    id: "ventricles",
    name: "Ventricles",
    color: "#da7060",
    trace: "strokeVolume",
    note: "The activation front spreads from inside the muscle. As the lower chambers contract, the amount of blood in the left ventricle falls. Compare this instant in the pump.",
  },
  {
    id: "vessels",
    name: "Circulation",
    color: "#b77775",
    note: "These vessels carry blood. The finer gold and green structures are specialized heart muscle. Watch the outer wall respond to activation and follow the blood in the pump.",
  },
  {
    id: "cava",
    name: "Vena cava",
    color: "#ae9dc9",
    note: "The superior vena cava brings blood back from the upper body. Its junction with the right atrium marks where to look for the sinus node.",
  },
];
export function rhythmStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  const cross = parent.startsWith("chromaffin");
  return {
    kind: "rhythm",
    parent: parent || "activity",
    back: cross
      ? "Back to adrenal cell"
      : parent.startsWith("activity") || !parent
        ? "Back to pump"
        : "Back to heart",
    target: site?.id ?? "",
    sites,
    title: site?.name ?? "What starts a beat?",
    note:
      site?.note ??
      "Look for the gold flash at the top. It spreads across the atria, pauses in the middle and races down the branches. The walls contract behind it.",
    metrics: ["heartRate", "adrenaline", "strokeVolume", "output"],
    scope: "Both sides of the heart",
    reading: (f) =>
      "One beat takes about " +
      Math.round(60000 / Math.round(f.heartRate)) +
      " ms here. The slow view stretches it to four seconds. The timing of the light and the fine branches are illustrative.",
  };
}
