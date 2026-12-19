import type { Site, Study } from "./depth";
import type { Case } from "./model";
import { display } from "./model";
import type { Moment } from "./replaySteps";

export const brainSteps: Moment[] = [
  {
    start: 0,
    at: 0.11,
    name: "Arrival",
    what: "Red cells bend to pass in single file. The blue pairs represent oxygen carried in blood. Gold marks glucose in the plasma.",
  },
  {
    start: 0.26,
    at: 0.34,
    name: "At the wall",
    what: "The red cells stay in the vessel. Oxygen can diffuse through the wall. Glucose uses a carrier to cross a cell membrane.",
  },
  {
    start: 0.45,
    at: 0.51,
    name: "Two faces",
    what: "Look at the purple proteins. A glucose molecule crosses the blood-facing membrane first. Another carrier allows it through the other face.",
  },
  {
    start: 0.65,
    at: 0.72,
    name: "Release",
    what: "The gold ring emerges on the tissue side. A cell of the lining separates two membranes. Glucose travels through the cell.",
  },
  {
    start: 0.85,
    at: 0.92,
    name: "Into tissue",
    what: "Brain tissue uses glucose and oxygen. This is one enlarged example. Measurements apply to the whole brain.",
  },
];
const sites: Site[] = [
  {
    id: "cells",
    name: "Red cell",
    color: "#e45347",
    note: "Red cells bend as they pass through a narrow vessel. The blue pairs represent oxygen carried in the blood. The red cells themselves stay inside.",
  },
  {
    id: "oxygen",
    name: "Oxygen",
    color: "#77dfed",
    note: "Oxygen leaves hemoglobin and diffuses out of the vessel. Blue pairs illustrate the amount carried. Compare what arrives with what the brain uses.",
  },
  {
    id: "lining",
    name: "Lining",
    color: "#eb8d7c",
    note: "Endothelial cells line the vessel. They control what crosses between blood and the brain. Slide the cut closed to see the continuous wall.",
  },
  {
    id: "junction",
    name: "Tight junction",
    color: "#ffae88",
    note: "The paired ridge along the far wall marks a sealed seam between neighbouring cells. Glucose normally takes a route through a cell.",
  },
  {
    id: "carrier",
    name: "GLUT1",
    color: "#b196d4",
    note: "A glucose carrier changes shape to expose its binding site to one face at a time. The two purple groups represent carriers on opposite sides of one cell.",
  },
  {
    id: "glucose",
    name: "Glucose",
    color: "#ffd46a",
    note: "Follow the gold sugar ring through two membranes. Glucose transport here uses GLUT1. It does not need the insulin signal that brings GLUT4 to a muscle cell.",
  },
  {
    id: "pericyte",
    name: "Pericyte",
    color: "#dc9574",
    note: "This cell wraps branching processes around a capillary. Pericytes help keep the vessel stable and maintain the barrier.",
  },
  {
    id: "foot",
    name: "Astrocyte",
    color: "#88c6d1",
    note: "The broad ends of these branches rest against the outside of the vessel. They help regulate the local environment. The tight seal is between lining cells.",
  },
  {
    id: "basement",
    name: "Basement membrane",
    color: "#e3a490",
    note: "A thin sheet of extracellular material supports the vessel. It sits between the lining and the surrounding tissue.",
  },
  {
    id: "tissue",
    name: "Brain tissue",
    color: "#b793a9",
    note: "Branches of nearby cells extend past the vessel. The model tracks tissue fuel as a shared pool and cannot tell which neuron uses it.",
  },
];
export function brainBarrierStudy(id: Case, parent: string, target: string): Study {
  const chosen = sites.find((s) => s.id === target);
  return {
    kind: "brain-barrier",
    parent: parent || "activity",
    target: chosen?.id ?? "",
    sites,
    back: "Back to brain",
    title: chosen?.name ?? "What enters the brain?",
    note:
      chosen?.note ??
      "Watch a red cell squeeze past. Oxygen moves out. Follow the gold glucose ring through two purple carriers in the lower wall.",
    scope: "Whole brain · illustrative capillary",
    opening: "Open capillary",
    metrics:
      id === "meal"
        ? ["brainUptake", "brainLabel", "brainUse"]
        : ["brainDelivery", "brainUse", "brainUptake"],
    reading(f) {
      if (f.time === 0)
        return "There is no preceding interval yet. Move the experiment clock forward to show glucose transfer.";
      if (target === "oxygen" || target === "cells" || (id === "run" && !chosen))
        return (
          display(f, "brainDelivery") +
          " mL of oxygen arrives and " +
          display(f, "brainUse") +
          " mL is used per minute across the brain. Each pair is illustrative."
        );
      if (id === "meal" || target === "glucose" || target === "carrier")
        return (
          display(f, "brainUptake") +
          " mg/min of net glucose entry over the last interval." +
          (id === "meal"
            ? " The tissue now holds " + display(f, "brainLabel") + " mg of sugar from this meal."
            : "")
        );
      return "Glucose crosses through cells. Oxygen diffuses across the barrier. The illustration enlarges both molecules and slows one passage.";
    },
    replay: {
      name: "Scrub capillary passage",
      span: 12,
      start: 0.49,
      label: (t) => brainSteps.reduce((a, b) => (t >= b.start ? b.name : a), brainSteps[0].name),
    },
  };
}
