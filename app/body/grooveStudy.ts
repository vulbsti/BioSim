import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";

export function exportSteps(held = false): Moment[] {
  return [
    {
      start: 0,
      at: 0.06,
      name: "In the cell",
      what: "Find the gold bile salt on the left. Two liver cells enclose a narrow space where bile collects.",
    },
    {
      start: 0.155,
      at: 0.246,
      name: "In the pump",
      what: "The salt fits into a pump called BSEP. The pump faces the inside of the cell.",
    },
    {
      start: 0.34,
      at: 0.46,
      name: held ? "Pump held" : "Across the surface",
      what: held
        ? "Hold this pump in its first position. The gold salt stays in the pocket."
        : "Using energy from ATP, the pump changes shape. Its pocket empties on the bile side.",
    },
    {
      start: 0.56,
      at: 0.678,
      name: held ? "No release" : "In the bile",
      what: held
        ? "Smaller flashes show nearby pumps delivering bile salts to the same space."
        : "The gold salt has entered the fluid between the two cells. The pump closes behind it.",
    },
    {
      start: 0.773,
      at: 0.94,
      name: "Shared space",
      what: held
        ? "Allow the pump to work at the same instant. Where would the gold salt have gone?"
        : "The salt spreads through the shared channel. The two seams help keep bile inside.",
    },
  ];
}
const sites: Site[] = [
  {
    id: "source",
    name: "Left liver cell",
    color: "#e69471",
    note: "This hepatocyte sends bile salts across its inner edge. The cut surface shows only a small corner of the cell.",
  },
  {
    id: "neighbour",
    name: "Right liver cell",
    color: "#d28a79",
    note: "A second hepatocyte forms the opposite wall. Both cells put substances into this space.",
  },
  {
    id: "seam",
    name: "Tight junction",
    color: "#7bd2cc",
    note: "The cells press together and form a seal at each edge of the groove. This barrier helps keep bile inside.",
  },
  {
    id: "brush",
    name: "Microvilli",
    color: "#ffbd86",
    note: "These fingers are extensions of the cell membrane. They add surface area where the cell exchanges material with bile.",
  },
  {
    id: "pump",
    name: "Bile salt pump",
    color: "#58e4e3",
    note: "BSEP is a protein in the cell membrane. It uses ATP to export bile salts. Only one enlarged pump is highlighted.",
  },
  {
    id: "salt",
    name: "One bile salt",
    color: "#ffcf50",
    note: "Follow the gold molecule of taurocholate. In the intestine, bile salts help the body take up fat.",
  },
  {
    id: "bile",
    name: "Bile",
    color: "#c3d66b",
    note: "The fluid contains water, bile salts and other substances. This shared passage is a bile canaliculus. Blood takes a separate path.",
  },
];

export function grooveStudy(parent: string, target: string, blocked: boolean): Study {
  const part = sites.find((s) => s.id === target);
  const steps = exportSteps(blocked);
  return {
    kind: "canaliculus",
    parent: parent.startsWith("sinusoids~") ? parent : "sinusoids~body~canal-2~trace",
    target: part?.id ?? "",
    sites,
    blocked,
    title: part?.name ?? "Where does bile start?",
    scope: "Liver · between two cells",
    back: "Back to channel",
    note:
      part?.note ??
      "The two cut faces are liver cells. Follow one gold bile salt from the left cell into the narrow space between them.",
    metrics: ["portal", "stored"],
    reading: () =>
      blocked
        ? "The highlighted pump stays still. Nearby pumps keep working. This switch only changes the enlarged example."
        : "Illustrated secretion. The pump and salt are greatly enlarged. Colours, motion and timing are illustrative.",
    replay: {
      name: "One bile salt crossing",
      start: 0.06,
      span: 14,
      label: (t) => steps.filter((s) => s.start <= t).at(-1)!.name,
    },
  };
}
