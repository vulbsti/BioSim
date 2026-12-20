import type { Study, Site } from "./depth";
import { display } from "./model";

const sites: Site[] = [
  {
    id: "inlet",
    name: "Blood in",
    trace: "gfr",
    color: "#f86b56",
    note: "The afferent arteriole carries blood into the knot of capillaries. Open the cup fully and watch the red cells move down into the filter.",
  },
  {
    id: "loops",
    name: "Loops",
    trace: "gfr",
    color: "#f67c6b",
    note: "Pressure in these capillaries drives water and small dissolved substances across the wall. Select a loop to see the nearest wrapping cell.",
  },
  {
    id: "cells",
    name: "Cells",
    trace: "gfr",
    color: "#d1a0ed",
    note: "Podocytes wrap around the capillaries. The tiny slits between their feet help keep blood proteins in the vessels. Select a cell or choose a number.",
  },
  {
    id: "exit",
    name: "Blood out",
    trace: "gfr",
    color: "#e36a6b",
    note: "The efferent arteriole carries the remaining blood away. Red cells travel up. Choose To vessels to follow blood around the tubule.",
  },
  {
    id: "cup",
    name: "Cup",
    trace: "gfr",
    note: "Bowman’s capsule surrounds the filter. Fluid collects in the narrow space between the wrapping cells and this outer wall.",
  },
  {
    id: "fluid",
    name: "Filtrate",
    trace: "gfr",
    color: "#73dbf0",
    note: "The pale blue layer drains into a tubule. Choose To tubule to follow it to the first coil, where much of the water returns to blood.",
  },
];

export const podocytes = Array.from({ length: 15 }, (_, i) => i + 1);

export function tuftPart(target: string) {
  const hit = /^(cell|loop)-([1-9]|1[0-5])$/.exec(target);
  return hit ? { cell: hit[1] === "cell", n: Number(hit[2]) } : undefined;
}

export function glomerulusStudy(parent: string, target: string): Study {
  const adjacent = tuftPart(target);
  const site = sites.find((s) => s.id === (adjacent ? (adjacent.cell ? "cells" : "loops") : target));
  return {
    kind: "glomerulus",
    sites,
    parent: parent || "nephron~kidney~filter",
    target: adjacent ? target : (site?.id ?? ""),
    targetGroup: adjacent ? site!.id : undefined,
    back: "Back to nephron",
    scope: "Both kidneys",
    opening: "Open Bowman’s capsule",
    title: adjacent
      ? adjacent.cell
        ? "Podocyte " + adjacent.n
        : "Loops by cell " + adjacent.n
      : site?.id === "cells"
        ? "Podocytes"
        : site?.id === "loops"
          ? "Capillary loops"
          : (site?.name ?? "One glomerulus"),
    note: adjacent
      ? adjacent.cell
        ? "This cell wraps the red capillaries. Switch to the wall underneath, or open Filter wall to see how fluid passes between neighbouring feet."
        : "These vessel surfaces lie nearest to podocyte " +
          adjacent.n +
          ". The outline marks a neighbourhood. It can span several loops."
      : (site?.note ??
        "Blood enters and leaves at the top. Water crosses the red loops into the surrounding cup and drains below. Tap a purple cell to see what it covers."),
    metrics: ["gfr", "reclaimed", "urine"],
    reading: (f) =>
      "Both kidneys filter " +
      display(f, "gfr") +
      " mL/min together. The blue layer illustrates drainage. We don’t know the rate at this spot.",
  };
}
