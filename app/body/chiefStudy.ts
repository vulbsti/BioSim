import type { Site, Study } from "./depth";
import { glandCell } from "./glandCells";
import { unpackStudy } from "./studyAddress";
import type { Moment } from "./replaySteps";
import { smooth, sat } from "./tissue";

// A single release, on a local clock. The example changes neither gastric
// pH nor the whole stomach's supply of enzyme.
export function chiefEvent(time: number, held = false) {
  const t = sat(time);
  const dock = smooth(0.04, 0.35, t);
  const open = held ? 0 : smooth(0.35, 0.64, t);
  const released = held ? 0 : smooth(0.43, 0.87, t);
  const pore = 5.7 * Math.sqrt(open);
  const radius = 10.3 - 3.25 * released;
  const top = 23;
  const neck = 0.83 * pore;
  const y = top - Math.sqrt(radius ** 2 - neck ** 2) - 6.3 * (1 - dock) - 1.9 * open;
  return { t, dock, open, pore, radius, y, top, released };
}

export function chiefSteps(held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.045,
      name: "Store",
      what: "The central sac holds pepsinogen, the inactive form of pepsin.",
    },
    {
      start: 0.14,
      at: 0.27,
      name: "Approach",
      what: "The sac moves toward the surface facing the gland. A thin membrane still separates its contents from the juice.",
    },
    {
      start: 0.35,
      at: 0.44,
      name: "Join",
      what: held
        ? "The two membranes touch but stay separate."
        : "The two membranes join. A small opening connects the sac to the juice outside.",
    },
    {
      start: 0.5,
      at: 0.62,
      name: "Release",
      what: held
        ? "The sac stays full. Allow fusion to compare this instant."
        : "Pepsinogen flows out. The sac membrane stays with the cell.",
    },
    {
      start: 0.75,
      at: 0.86,
      name: "In juice",
      what: held
        ? "This sac releases nothing. Other cells and earlier secretions can still supply the gland."
        : "Pepsinogen is outside the cell. In acidic juice it can become pepsin and cut food proteins.",
    },
  ];
}

export function chiefStudy(parent: string, target: string, held: boolean): Study {
  const from = unpackStudy(parent);
  const cell = from.name === "gland" ? glandCell(from.target) : undefined;
  const title = cell?.kind === "chief" ? "Inside cell " + cell.number : "Inside a chief cell";
  const sites: Site[] = [
    {
      id: "cell",
      name: "Cell",
      color: "#a4acd6",
      note: "The top of this section faces the juice. The lining holds the cells together around the channel.",
    },
    {
      id: "stores",
      name: "Stores",
      color: "#b386dd",
      note: "The small rounded packets are also secretory granules. This replay follows just the large one in the middle.",
    },
    {
      id: "sac",
      name: "Sac",
      color: "#ffcfa3",
      note: "A secretory granule stores the inactive precursor behind its own membrane. This section follows the central sac. The smaller ones are waiting.",
    },
    {
      id: "pore",
      name: "Opening",
      color: "#ffc584",
      note: held
        ? "The sac touches the surface, but the two membranes stay separate in this comparison."
        : "Fusion joins the sac to the cell surface. Look for the folded edge where the opening leads into the liquid.",
    },
    {
      id: "cargo",
      name: "Pepsinogen",
      color: "#cb91ff",
      note: "The violet cargo is an inactive form of pepsin. It leaves the cell before acid helps activate it.",
    },
    {
      id: "juice",
      name: "Juice",
      color: "#83dfe1",
      note: "Above the cell is the gland lumen. Liquid carries secretions from this branch up toward a pit on the stomach lining.",
    },
    {
      id: "er",
      name: "Rough ER",
      color: "#779de1",
      note: "Small ribosomes on these folded membranes make proteins for export. The cell can later package them into secretory granules.",
    },
    {
      id: "nucleus",
      name: "Nucleus",
      color: "#a593d3",
      note: "The nucleus sits toward the base of the cell, away from the juice. Its DNA holds the instructions for making pepsinogen.",
    },
  ];
  const site = sites.find((s) => s.id === target);
  const steps = chiefSteps(held);
  return {
    kind: "chief-cell",
    parent: from.name === "gland" ? parent : "gland~cutaway~chief",
    back: "Back to gland",
    title: site?.name ?? title,
    target: site?.id ?? "",
    sites,
    blocked: held,
    scope: "Local replay · " + title,
    note:
      site?.note ??
      (held
        ? "The central sac is held closed. Watch what stays inside when its membrane cannot join the surface."
        : "Watch the large sac meet the upper surface. The violet material is pepsinogen. It flows into the juice before it can cut protein."),
    metrics: [],
    reading: () =>
      "A single illustrative release. Holding this sac closed leaves the meal and its pH unchanged.",
    replay: {
      name: "Chief cell release",
      span: 11,
      start: 0.62,
      label: (t) => steps.filter((m) => m.start <= t).at(-1)?.name ?? "Store",
    },
  };
}
