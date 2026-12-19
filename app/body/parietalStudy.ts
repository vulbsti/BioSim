import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
const sites: Site[] = [
  {
    id: "channel",
    name: "Channel",
    color: "#ffc670",
    note: "A canaliculus is a deep fold in the cell surface. Its branches connect to the open gland at the top. The liquid here is outside the cell, even where it curves around the nucleus.",
  },
  {
    id: "reserve",
    name: "Stores",
    color: "#81dcca",
    note: "Resting cells keep many pumps in little membrane sacs called tubulovesicles. With stimulation, sacs fuse with the channel wall. Look for green rims drawn into the lining.",
  },
  {
    id: "pump",
    name: "Pumps",
    color: "#f2df95",
    note: "The brush of tiny folds gives the cell more surface. Each H⁺/K⁺ pump spends ATP to move hydrogen ions out and potassium in. Chloride leaves by a separate route.",
  },
  {
    id: "energy",
    name: "Energy",
    color: "#fb9780",
    note: "Look for the fine folds inside these mitochondria. They make ATP. The many pumps on the channel lining need a steady supply of it to move acid against a steep gradient.",
  },
  {
    id: "nucleus",
    name: "Nucleus",
    color: "#bf9cc9",
    note: "This central body holds the cell’s DNA. The branched passage bends around it. Only the surface lining that passage delivers acid.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#fd8184",
    note: "On this side bicarbonate leaves for the blood in exchange for chloride. The pale blue tint marks bicarbonate. Surface cells also supply bicarbonate directly to the protective mucus.",
  },
];
export function parietalStudy(parent: string, target: string, blocked: boolean): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "parietal",
    parent,
    back: "Back to gland",
    target: site?.id ?? "",
    blocked,
    sites,
    title: site?.name ?? "Where does acid come from?",
    note:
      site?.note ??
      (blocked
        ? "The membrane still expands. With the pumps off, the new lining cannot send hydrogen ions into the gland. Switch them on at the same instant."
        : "Inside a parietal cell, find the narrow branch above the purple nucleus. Watch it widen and light up as acid flows toward the gland at the top."),
    scope: "Stomach · one parietal cell",
    metrics: [],
    reading: () =>
      "The amber tint marks the route of new acid. Acid itself is clear. This local replay leaves the meal’s pH setting unchanged.",
    replay: {
      name: "Parietal cell response",
      span: 13,
      start: 0.83,
      label: (t) =>
        t < 0.12
          ? "Resting cell"
          : t < 0.33
            ? "Sacs arrive"
            : t < 0.55
              ? "Membranes join"
              : blocked
                ? "Pumps off"
                : t < 0.78
                  ? "Pumping H⁺"
                  : "Into gland",
    },
  };
}
export function parietalSteps(off: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.04,
      name: "Rest",
      what: "Many pumps wait in the green membrane sacs beside a narrow passage.",
    },
    {
      start: 0.12,
      at: 0.25,
      name: "Recruit",
      what: "Stimulation brings the sacs closer to the branches around the nucleus.",
    },
    {
      start: 0.33,
      at: 0.46,
      name: "Fuse",
      what: "Sacs join the surface. The passage expands and more pumps face the liquid.",
    },
    {
      start: 0.55,
      at: 0.68,
      name: "Pump",
      what: off
        ? "The sacs still fuse. Without working pumps no new acid appears in the passage."
        : "Hydrogen ions cross the new lining. Chloride joins them in the passage.",
    },
    {
      start: 0.78,
      at: 0.94,
      name: "Release",
      what: off
        ? "The passage is open but no new acid reaches the gland. Turn pumps on to compare."
        : "Amber travels up into the gland. Bicarbonate leaves toward the blood below.",
    },
  ];
}
