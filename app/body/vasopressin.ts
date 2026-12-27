import type { Study, Site } from "./depth";
import { display, type Frame } from "./model";

// A small representative field rather than a count of human neurons.
// Interleave stronger and weaker recruitment across the six vessel arcs.
export const waterNeurons = 18;
export function waterNeuron(target: string) {
  const id = Number(/^neuron-([1-9]|1[0-8])$/.exec(target)?.[1]);
  return id || 0;
}
export function firing(id: number, activity: number) {
  return id >= 1 && id <= waterNeurons && ((((id - 1) * 11) % waterNeurons) + 0.5) / waterNeurons <= activity;
}
export function signalState(f: Frame) {
  // Both series come from the endocrine model. Release and arterial
  // concentration diverge as secretion changes and hormone clears.
  return {
    release: f.adhRelease,
    circulating: f.adh,
    activity: Math.min(1, f.adhRelease / 2.4),
    color: Math.min(1, f.adh / 2.25),
    urine: f.urine,
  };
}

const sites: Site[] = [
  {
    id: "brain",
    name: "Hypothalamus",
    color: "#eebc98",
    trace: "osmolarity",
    note: "This region makes ADH. It receives information about how concentrated body fluids are and how full the circulation is. A water load can reduce the drive to release ADH.",
  },
  {
    id: "axon",
    name: "Axons",
    color: "#ffd36a",
    trace: "adhRelease",
    note: "Pick a cell or one of its fibres. Amber flashes represent electrical activity. Hormone made in the cell bodies is stored at the nerve endings below.",
  },
  {
    id: "front",
    name: "Front lobe",
    color: "#df8c78",
    trace: "adhRelease",
    note: "The larger front lobe makes hormones of its own. This view follows the separate release of ADH from nerve endings in the smaller back lobe.",
  },
  {
    id: "terminal",
    name: "Back lobe",
    color: "#64f6de",
    trace: "adhRelease",
    note: "A nerve signal triggers release of stored vasopressin, also called ADH, into nearby capillaries. Brighter green endings illustrate stronger release.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#f37375",
    trace: "adh",
    note: "Blood carries ADH to the kidneys. Its level takes time to fall when the nerve endings slow down. Compare release and circulating hormone just after drinking.",
  },
];
export function pituitaryStudy(parent: string, target: string): Study {
  const neuron = waterNeuron(target);
  const item = sites.find((s) => s.id === (neuron ? "axon" : target));
  return {
    kind: "pituitary",
    title: neuron ? "Neuron " + neuron : (item?.name ?? "The water signal"),
    target: neuron ? target : (item?.id ?? ""),
    targetGroup: neuron ? "axon" : undefined,
    sites,
    parent,
    back: "Back to pituitary",
    scope: "ADH · model estimates",
    opening: "Open the pituitary",
    note: neuron
      ? "Trace this cell from the hypothalamus through the stalk. A pulse reaching the ending can release stored ADH into a nearby vessel. Numbering and activity are illustrative."
      : (item?.note ??
        "Watch amber pulses travel from the brain down the narrow stalk. The green endings release ADH. This hormone tells the kidneys to save water."),
    metrics: ["osmolarity", "adhRelease", "adh", "urine"],
    reading: (f) => {
      const lag = f.adhRelease - f.adh;
      return lag < -0.12
        ? "Release has fallen. ADH already in the blood still acts on the kidneys."
        : lag > 0.12
          ? "Release is outpacing the rise in blood ADH. The kidneys respond to the hormone in circulation."
          : f.adh < 0.65
            ? "Low circulating ADH lets more water leave in urine."
            : f.adh > 1.16
              ? "More ADH helps the kidneys retain water. Urine flow is " + display(f, "urine") + " mL/min."
              : "Release and circulating ADH are near one another. Compare their traces over time.";
    },
  };
}
