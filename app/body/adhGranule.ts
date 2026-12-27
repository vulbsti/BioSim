import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { display, type Frame } from "./model";
import { firing, signalState, waterNeuron } from "./vasopressin";
import { address } from "./studyAddress";

export function endingView(parent: string, frame: Frame) {
  const id = waterNeuron(parent.split("~")[2] ?? "");
  const quiet = id && !firing(id, signalState(frame).activity);
  return address("adh-release", parent) + (quiet ? "~~held" : "");
}

const sites: Site[] = [
  {
    id: "terminal",
    name: "Nerve ending",
    color: "#ffd296",
    trace: "adhRelease",
    note: "The axon ends beside a small blood vessel. Amber light marks electrical activity arriving from the hypothalamus. The hormone is already stored here.",
  },
  {
    id: "packet",
    name: "Granule",
    color: "#72d5be",
    trace: "adhRelease",
    note: "This membrane sac has a dense core containing vasopressin. Watch the bottom of the sac meet the surface of the nerve.",
  },
  {
    id: "trigger",
    name: "Calcium",
    color: "#beb9ff",
    trace: "adhRelease",
    note: "The arriving pulse can open channels. Calcium enters the ending and helps trigger fusion of a ready granule.",
  },
  {
    id: "pore",
    name: "Fusion pore",
    color: "#ffbf83",
    trace: "adhRelease",
    note: "The sac membrane joins the surface. A pore opens between them. The contents emerge outside the nerve, still separated from blood.",
  },
  {
    id: "adh",
    name: "ADH",
    color: "#ffcc65",
    trace: "adh",
    note: "The bright gold molecule is an enlarged vasopressin example. Choose Ride along and follow it through a window into blood.",
  },
  {
    id: "wall",
    name: "Vessel wall",
    trace: "adh",
    note: "The thin cells lining this capillary have small windows called fenestrae. They let the released hormone reach blood.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#ef7c73",
    trace: "adh",
    note: "Blood carries ADH away in plasma. Its level changes more slowly than secretion because the hormone already in blood takes time to clear.",
  },
];

export function adhSteps(quiet: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.08,
      name: quiet ? "Rest" : "Pulse",
      what: quiet
        ? "No electrical pulse arrives at this ending."
        : "A pulse travels down the axon into the ending beside blood.",
    },
    {
      start: 0.156,
      at: 0.234,
      name: quiet ? "Shut" : "Calcium",
      what: quiet
        ? "The violet calcium channels stay shut."
        : "Calcium enters through violet channels and helps trigger release.",
    },
    {
      start: 0.277,
      at: 0.335,
      name: quiet ? "Docked" : "Fusion",
      what: quiet
        ? "The granule stays ready at the surface."
        : "A small pore joins the granule to the surface of the nerve.",
    },
    {
      start: 0.371,
      at: 0.48,
      name: quiet ? "Stored" : "Release",
      what: quiet
        ? "The dense core stays inside the nerve."
        : "ADH leaves the granule for the space beside the capillary.",
    },
    {
      start: 0.553,
      at: 0.623,
      name: quiet ? "Empty gap" : "Window",
      what: quiet
        ? "No ADH from this granule reaches the wall."
        : "A gold molecule passes through a window in the capillary lining.",
    },
    {
      start: 0.736,
      at: 0.815,
      name: "Blood",
      what: quiet
        ? "Blood still flows past the resting ending."
        : "The hormone has entered the plasma and travels with the blood.",
    },
  ];
}
export function adhGranuleStudy(parent: string, target: string, quiet: boolean): Study {
  const neuron = waterNeuron(parent.split("~")[2] ?? "");
  const site = sites.find((s) => s.id === target);
  const moments = adhSteps(quiet);
  return {
    kind: "adh-release",
    parent: parent || "pituitary",
    back: "Back to pituitary",
    target: site?.id ?? "",
    blocked: quiet,
    sites,
    title: site?.name ?? (neuron ? "Neuron " + neuron + " · tip" : "One nerve ending"),
    scope: "One illustrated event",
    note:
      site?.note ??
      (quiet
        ? "This ending receives no pulse. The local comparison leaves the body’s ADH level unchanged."
        : "Watch the amber pulse reach a granule and follow gold ADH into blood. This replay isolates a possible event at one ending."),
    metrics: ["adhRelease", "adh", "urine"],
    reading: (f) =>
      "Across the gland, release is " +
      display(f, "adhRelease") +
      "× baseline. Arterial ADH is " +
      display(f, "adh") +
      "×. Only this replay changes.",
    replay: {
      name: "ADH release at one ending",
      start: 0.468,
      span: 13.2,
      label: (t) => moments.filter((m) => m.start <= t).at(-1)!.name,
    },
  };
}
