import { display, type Frame } from "./model";
import type { Study, Site } from "./depth";
import { sat } from "./tissue";

export function waterState(f: Frame) {
  const drain = sat(f.urine / 15);
  return {
    // Both kidneys together. Magnify low urine flows for visibility.
    filtered: f.gfr,
    recovered: f.reclaimed,
    leaving: f.urine,
    fraction: f.gfr > 0 ? sat(f.reclaimed / f.gfr) : 0,
    outflow: Math.sqrt(drain),
    signal: sat(f.adh / 2.25),
    stored: f.bladder,
  };
}
const kidney: Site[] = [
  {
    id: "cortex",
    trace: "gfr",
    name: "Cortex",
    note: "Tiny filters sit in this outer band. They pass water and small solutes out of blood. Enter one nephron to see how.",
  },
  {
    id: "medulla",
    trace: "reclaimed",
    name: "Medulla",
    note: "These striped pyramids contain loops of tubule and collecting ducts. The ducts carry urine toward the pale tips.",
  },
  {
    id: "cups",
    trace: "urine",
    name: "Cups",
    note: "Each cup, or calyx, catches urine from a pyramid. The cups join at a funnel called the renal pelvis.",
  },
  {
    id: "ureter",
    trace: "urine",
    name: "Ureter",
    color: "#ffcf66",
    note: "Waves of muscle push urine toward the bladder. The gold current gets stronger as more urine leaves.",
  },
  {
    id: "blood",
    trace: "gfr",
    name: "Blood",
    note: "The renal artery brings blood to the filters. Veins carry blood away, including water taken back along the tubules.",
  },
];
export function kidneyStudy(parent: string, target: string): Study {
  const site = kidney.find((s) => s.id === target);
  return {
    kind: "kidney",
    sites: kidney,
    parent,
    target: site?.id ?? "",
    title: site?.name ?? "Kidneys",
    scope: "Both kidneys",
    back: "Back to kidneys",
    opening: "Open kidney section",
    note:
      site?.note ??
      "The outer rim filters blood. Trace the striped pyramids to the golden funnel or enter one nephron to see how most water returns to blood.",
    metrics: ["gfr", "reclaimed", "urine", "adh"],
    reading: (f) =>
      display(f, "gfr") +
      " mL/min filtered. " +
      display(f, "reclaimed") +
      " returns to blood and " +
      display(f, "urine") +
      " leaves as urine.",
  };
}
const nephron: Site[] = [
  {
    id: "filter",
    trace: "gfr",
    name: "Filter",
    note: "This knot of capillaries is a glomerulus. Small molecules and water enter the surrounding cup. Large proteins and red cells normally stay in blood.",
  },
  {
    id: "blood",
    trace: "reclaimed",
    name: "Blood",
    note: "Blood leaves the filter through a second vessel. The smaller vessels around the tubule take water and useful solutes back.",
  },
  {
    id: "tubule",
    trace: "reclaimed",
    name: "Tubule",
    note: "Filtrate winds through a tubule. Water and useful substances cross the lining as the fluid travels through different segments.",
  },
  {
    id: "recovery",
    trace: "reclaimed",
    name: "Return",
    color: "#77e3f6",
    note: "Blue marks the movement of water back toward blood. Compare all the fluid filtered in one minute with what goes back.",
  },
  {
    id: "gate",
    trace: "adh",
    name: "ADH",
    color: "#a2f0f8",
    note: "The hormone ADH helps water channels reach the surface of collecting duct cells. More blue rings illustrate a stronger signal.",
  },
  {
    id: "duct",
    trace: "urine",
    name: "Duct",
    color: "#ffcd6c",
    note: "This collecting duct joins many tubules. Less water recovered here leaves more urine to drain toward the bladder.",
  },
];
export function nephronStudy(parent: string, target: string): Study {
  const site = nephron.find((s) => s.id === target);
  return {
    kind: "nephron",
    sites: nephron,
    parent: parent || "kidney",
    target: site?.id ?? "",
    title: site?.name ?? "One nephron",
    scope: "Both kidneys",
    back: parent.split("~")[0] === "pituitary" ? "Back to water signal" : "Back to section",
    note:
      site?.note ??
      "Follow the blue filtrate from the red knot into the loop. Water returns to blood. What remains drains down the golden duct at right.",
    metrics: ["adh", "gfr", "reclaimed", "urine"],
    reading: (f) =>
      ((100 * f.reclaimed) / f.gfr).toFixed(1) +
      "% of filtered water returns to blood. " +
      display(f, "urine") +
      " mL/min continues to the bladder.",
  };
}
const bladder: Site[] = [
  {
    id: "wall",
    trace: "bladder",
    name: "Wall",
    note: "The muscular wall accommodates incoming urine. During emptying the muscle squeezes and the outlet relaxes.",
  },
  {
    id: "lining",
    trace: "bladder",
    name: "Folds",
    note: "The lining forms folds when the bladder is empty. As it fills, those folds flatten and the dome expands.",
  },
  {
    id: "ureters",
    trace: "urine",
    name: "Ureters",
    note: "These two tubes bring urine from the kidneys into the back of the bladder. Bright pulses illustrate the arrivals.",
  },
  {
    id: "urine",
    trace: "bladder",
    name: "Urine",
    color: "#ffce6b",
    note: "Urine collects continuously, even before a drink is absorbed. It contains water from across the body.",
  },
  {
    id: "outlet",
    trace: "voided",
    name: "Outlet",
    note: "The urethra carries urine out. Try Empty now and rewind to see the change in stored volume.",
  },
];
export function bladderStudy(parent: string, target: string): Study {
  const site = bladder.find((s) => s.id === target);
  return {
    kind: "reservoir",
    sites: bladder,
    parent,
    target: site?.id ?? "",
    title: site?.name ?? "Bladder",
    scope: "Stored and released",
    back: "Back to bladder",
    opening: "Open bladder wall",
    note:
      site?.note ??
      "Scrub forward to see the dome stretch. Choose Empty now to release the stored urine at this instant. Both runs keep making urine.",
    metrics: ["bladder", "urine", "urineTotal", "voided"],
    reading: (f) =>
      f.bladder > 640
        ? "Long run. The model keeps collecting until you empty it. The drawing limits stretch."
        : display(f, "urineTotal") +
          " mL produced. " +
          display(f, "bladder") +
          " mL stored and " +
          display(f, "voided") +
          " mL emptied.",
  };
}
