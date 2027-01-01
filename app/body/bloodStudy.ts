import type { Site, Study } from "./depth";
import type { Frame } from "./model";

import { cellId, cellTransit } from "./oxygenCarrier";
import { bloodLoad } from "./micro";
import { unpackStudy } from "./studyAddress";
import { runSample } from "./circuitStudy";
import { oxygenFraction, oxygenPressure, referenceHemoglobin } from "../simulation/transport";

export type BloodSample = "arterial" | "venous" | "muscle";

// Keep the recorded endpoints. Inside an exchange use the same dissociation
// curve as the frame, applied to the illustrated local content in mL/L.
export function sampleOxygen(f: Frame, sample: BloodSample = "arterial", tripAt?: number) {
  if (tripAt !== undefined) {
    const { content, mixed, filled } = runSample(f, tripAt);
    if (filled !== 0 && filled !== 1) {
      const pressure = oxygenPressure(content / 1000, f.hemoglobin / referenceHemoglobin);
      return { content, saturation: 100 * oxygenFraction(pressure) };
    }
    sample = filled === 1 ? "arterial" : mixed ? "venous" : "muscle";
  }
  if (sample === "muscle") return { content: f.muscleOutlet, saturation: f.muscleSaturation };
  if (sample === "venous") return { content: f.venousContent, saturation: f.venousSaturation };
  return { content: f.content, saturation: f.saturation };
}
// The cell carries a blood volume reading. At molecular scale only the
// bound fraction contributes to occupancy. Preserve the calculated endpoints
// and use the model's curve between them.
export function lungProtein(f: Frame, cell: number, phase: number) {
  const t = cellTransit(cell, phase);
  const { content } = bloodLoad(f, false, t);
  const saturation =
    t <= 0.22
      ? f.venousSaturation
      : t >= 0.78
        ? f.saturation
        : 100 * oxygenFraction(oxygenPressure(content / 1000, f.hemoglobin / referenceHemoglobin));
  return { content, saturation, sites: siteCount(saturation) };
}
function siteCount(saturation: number) {
  return Math.max(0, Math.min(4, Math.round(saturation / 25)));
}
export function bloodSaturation(f: Frame, sample: BloodSample = "arterial", tripAt?: number) {
  return sampleOxygen(f, sample, tripAt).saturation;
}
// One illustrative tetramer. Keep the continuous population value in the
// readings and chart, even when two fractions round to the same four sites.
export function boundSites(f: Frame, sample: BloodSample = "arterial") {
  return siteCount(bloodSaturation(f, sample));
}

// The illustrative order is shared by the travelling cell and the iron close-up.
export const occupiedChain = (index: number, sites: number) => [0, 3, 2, 1][index] < sites;
export const pocketIndex = (id: string) => (/^site-[1-4]$/.test(id) ? +id.slice(-1) - 1 : -1);
const globin: Site[] = [
  {
    id: "alpha",
    trace: "hemoglobin",
    name: "Alpha",
    color: "#fca07c",
    note: "The two coral ribbons trace the alpha chains. Each wraps around a heme group that can hold one oxygen molecule.",
  },
  {
    id: "beta",
    trace: "hemoglobin",
    name: "Beta",
    color: "#c9acff",
    note: "The two violet ribbons trace the beta chains. They pair with the alpha chains to form one hemoglobin molecule.",
  },
  {
    id: "heme",
    trace: "capacity",
    name: "Heme",
    color: "#ffd574",
    note: "Each of the four gold rings holds one iron atom at its center. The protein folds around these sites.",
  },
  {
    id: "iron",
    trace: "capacity",
    name: "Iron",
    color: "#ffae52",
    note: "Oxygen binds reversibly to iron in each heme. A serum ferritin result alone cannot tell us how much hemoglobin is present.",
  },
  {
    id: "oxygen",
    name: "O₂",
    color: "#82faff",
    note: "Each blue pair is one oxygen molecule. Switch between the two blood samples to see oxygen loading and release. The symbols are enlarged.",
  },
];

export function hemoglobinStudy(
  focus: "vessels" | "lungs" | "muscle" | "bones" | "heart",
  parent: string,
  target: string,
  returning: boolean,
  atCell = false,
): Study {
  const pocket = focus === "heart" ? pocketIndex(target) : -1;
  const site =
      pocket < 0
        ? globin.find((s) => s.id === target)
        : {
            id: target,
            name: "Site " + (pocket + 1),
            note:
              "The " +
              (pocket % 2 ? "violet beta" : "coral alpha") +
              " chain wraps around this gold heme. Its central iron holds up to one O₂. Switch samples to compare the same site.",
          },
    muscle = focus === "muscle";
  const from = unpackStudy(parent);
  const lungCell = focus === "lungs" && from.name === "air-sac" ? cellId(from.target) : 0;
  if (atCell && lungCell) {
    const oxygen =
      "Each blue pair is an oxygen molecule on one iron site. The four sites illustrate the average filling of the blood sample, rounded to a whole number.";
    return {
      kind: "hemoglobin",
      opening: "Fade protein surface",
      parent,
      lungCell,
      target: site?.id ?? "",
      sites: globin.map((s) => (s.id === "oxygen" ? { ...s, note: oxygen } : s)),
      title: site?.name ?? "Hemoglobin",
      note:
        site?.id === "oxygen"
          ? oxygen
          : (site?.note ??
            "Drag Passage to move this red cell through the lung. Watch oxygen bind to the four iron sites. The value per litre covers the moving blood sample."),
      scope: "Red cell " + lungCell + " · blood sample",
      metrics: ["hemoglobin", "capacity", "content"],
      back: "Back to air sac",
      reading: () =>
        "One enlarged protein illustrates how full the sample is. The number of sites on each protein stays the same when the hemoglobin concentration changes.",
    };
  }
  const sample: BloodSample = returning ? (muscle ? "muscle" : "venous") : "arterial";
  return {
    kind: "hemoglobin",
    opening: "Fade protein surface",
    parent: parent || (focus === "lungs" ? "air-sac~~cells" : muscle ? "fibres~~cells" : ""),
    sample,
    ...(lungCell ? { lungCell } : {}),
    target: site?.id ?? "",
    sites: globin,
    title: site?.name ?? "Hemoglobin",
    note:
      site?.note ??
      (focus === "heart"
        ? "Drag Surface toward Ribbons to see the folded chains. Tap a ring to find the iron inside. Blue marks bound oxygen. Each sample shows one example protein."
        : "Inside a red cell, one hemoglobin molecule can carry up to four oxygen molecules. Switch blood samples and watch the blue pairs."),
    scope: returning
      ? muscle
        ? "Leaving skeletal muscle"
        : "Mixed venous blood"
      : "Systemic arterial blood",
    metrics: [
      returning ? (muscle ? "muscleOutlet" : "venousContent") : "content",
      returning ? (muscle ? "muscleSaturation" : "venousSaturation") : "saturation",
      "hemoglobin",
      "capacity",
    ],
    back:
      focus === "heart"
        ? "Back to red cell ride"
        : focus === "bones"
          ? "Back to heme"
          : focus === "lungs"
            ? "Back to air sac"
            : muscle
              ? "Back to fibres"
              : "Back to vessels",
    reading: (f) =>
      boundSites(f, sample) +
      " of 4 sites filled on this example. Across the sample, " +
      bloodSaturation(f, sample).toFixed(1) +
      "% of sites carry oxygen.",
  };
}
