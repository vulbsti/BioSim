import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { traceSeconds, releaseAt, valveView, type ValveView } from "../simulation/duplex";

const sites: Site[] = [
  {
    id: "wall",
    name: "Vein",
    note: "Behind the right knee, the popliteal vein carries blood up from the calf. The curved space behind each flap is a valve pocket.",
  },
  {
    id: "cusps",
    name: "Leaflets",
    note: "Two thin flaps can meet across this vein. Compare their tips after release. A flow trace alone cannot tell us the exact shape of the flaps.",
  },
  {
    id: "cells",
    name: "Red cells",
    note: "Watch the enlarged red discs pass the tips. Toward the heart is up the vessel. Their direction follows the local velocity trace.",
  },
];
export function duplexStudy(parent: string, target: string, variant?: string): Study {
  const picked = sites.find((s) => s.id === target),
    mode = valveView(variant),
    gap = mode === "missing";
  return {
    kind: "duplex",
    duplex: mode,
    parent: parent.startsWith("stride~") ? parent : "stride~body~popliteal~veins-4",
    title: picked?.name ?? "Which way after release?",
    note:
      picked?.note ??
      (gap
        ? "The second recording ends at release. The missing interval tells us nothing about its direction or how its valve moved."
        : "Two fictional ultrasound traces from behind the knee. At release, look for red cells turning back. How long does that last?"),
    sites,
    target: picked?.id ?? "",
    back: "Back to veins",
    opening: "Open vein wall",
    scope: "Right knee · fictional ultrasound",
    metrics: [],
    reading: () =>
      gap
        ? "B has no samples after release. Its wall stays as context. No blood motion or leaflet position is inferred."
        : "The trace gives velocity at one place. The valve shape is illustrative. A brief reversal can accompany closure. Duration alone does not identify a cause.",
    replay: {
      name: "Valve test time",
      start: 0.54,
      span: 12.5,
      label(t) {
        const dt = t * traceSeconds - releaseAt;
        return dt < -0.01
          ? (t * traceSeconds).toFixed(2) + " s · compression"
          : Math.abs(dt) < 0.01
            ? "Release"
            : dt.toFixed(2) + " s after release";
      },
    },
  };
}
export function duplexSteps(mode: ValveView): Moment[] {
  const gap = mode === "missing";
  return [
    {
      start: 0,
      at: 0.155,
      name: "Forward",
      what: "The same calf compression sends blood up toward the heart in both examples.",
    },
    {
      start: 0.31,
      at: 0.35,
      name: "Release",
      what: gap
        ? "The trace for B stops here. A shows an initial reversal."
        : "The forward pulse ends. Both traces dip below zero. Look between the leaflets.",
    },
    {
      start: 0.4,
      at: 0.55,
      name: "After release",
      what: gap
        ? "One trace is missing. An empty sample cannot tell us that flow stopped."
        : mode === "a"
          ? "The brief reversal has stopped. The edges meet in this illustration."
          : "A has stopped reversing. In B, red cells still pass back through the gap.",
    },
    {
      start: 0.84,
      at: 0.96,
      name: "Duration",
      what: gap
        ? "A reversed for 0.20 s. B is unknown. Restore B at this same time."
        : "Reverse flow lasted 0.20 s in A and 1.30 s in B. These values describe one test, separate from walking.",
    },
  ];
}
