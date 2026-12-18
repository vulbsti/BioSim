import { display, type Metric, type Frame, type Case } from "./model";
import type { Region } from "./organs";

export type StudyKind = "air-sac" | "fibres";
export type Site = { id: string; name: string; note: string; color?: string };
export type Study = {
  kind: StudyKind;
  parent: string;
  target: string;
  sites: Site[];
  title: string;
  note: string;
  scope: string;
  metrics: Metric[];
  back: string;
  reading: (f: Frame) => string;
};
export function entry(focus: Region | null): [StudyKind, string] | undefined {
  if (focus === "lungs") return ["air-sac", "Air sac"];
  if (focus === "muscle") return ["fibres", "Fibres"];
}
// Keep parent selection in the address. Picks and controls open the same view.
export function address(kind: StudyKind, parent: string, target = "") {
  return kind + (target || parent ? "~" + parent : "") + (target ? "~" + target : "");
}
export function targetAddress(d: Study, target: string) {
  return address(d.kind, d.parent, d.target === target ? "" : target);
}
export function studyFor(focus: Region | null, view: string, id: Case): Study | null {
  const [name, parent = "", target = ""] = view.split("~");
  const option = entry(focus);
  if (!option || name !== option[0]) return null;
  const kind = option[0],
    muscle = kind === "fibres";
  const sites: Site[] = [
    muscle
      ? {
          id: "tissue",
          name: "Muscle fibres",
          note: "Working fibres use oxygen to release energy from fuel. More oxygen leaves the passing blood as demand rises.",
        }
      : {
          id: "tissue",
          name: "Air sac wall",
          note: "This thin lining expands as air enters. Oxygen crosses it toward the blood. Carbon dioxide travels back into the air space.",
        },
    {
      id: "vessel",
      name: "Capillary",
      note: muscle
        ? "A fine vessel carries blood alongside the fibres. Oxygen crosses its wall on the way to the muscle."
        : "A network of tiny vessels surrounds the air sac. The cut-open vessel shows red cells passing through.",
    },
    {
      id: "cells",
      name: "Red cells",
      note: muscle
        ? "Haemoglobin releases oxygen as blood passes the muscle. The cells leave with some oxygen still bound."
        : "Oxygen binds to haemoglobin inside passing red blood cells. Blood leaves for the left side of the heart.",
    },
    {
      id: "oxygen",
      name: "O₂",
      color: "#82faff",
      note: muscle
        ? "Blue pairs mark oxygen leaving blood for the muscle. Compare delivery with use."
        : "Blue pairs mark oxygen crossing into blood. Compare uptake with the volume of air breathed.",
    },
  ];
  if (!muscle)
    sites.push({
      id: "carbon",
      name: "CO₂",
      color: "#ffca70",
      note: "Amber groups mark carbon dioxide moving from blood into the air space. Breathing out carries it away.",
    });
  const site = sites.find((s) => s.id === target);
  return {
    kind,
    parent,
    target: site?.id ?? "",
    sites,
    title: site?.name ?? (muscle ? "Oxygen at work" : "Inside an air sac"),
    note:
      site?.note ??
      (muscle
        ? "Watch oxygen leave passing red cells and enter the fibres. Tap a fibre, cell or vessel to follow its role."
        : "Watch oxygen enter passing red cells and carbon dioxide cross back. Tap a cell, the wall or either gas."),
    scope: muscle ? "All skeletal muscles" : "Both lungs",
    metrics: muscle ? ["muscleUse", "delivery", "extraction"] : ["uptake", "clearance", "ventilation"],
    back: muscle ? "Back to muscles" : "Back to lungs",
    reading: (f) =>
      muscle
        ? "Muscles use " +
          display(f, "muscleUse") +
          " mL of oxygen per minute. Delivery is " +
          display(f, "delivery") +
          " mL/min."
        : f.time === 0
          ? "Oxygen uptake starts at the resting estimate. CO₂ transfer appears after the first interval."
          : "This interval, " +
            display(f, "uptake") +
            " mL/min of oxygen entered blood and " +
            display(f, "clearance") +
            " mL/min of CO₂ entered the air sacs.",
  };
}
