import type { Site, Study } from "./depth";
import type { Frame } from "./model";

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
export function bloodSaturation(f: Frame, sample: BloodSample = "arterial", tripAt?: number) {
  return sampleOxygen(f, sample, tripAt).saturation;
}
// One illustrative tetramer. Keep the continuous population value in the
// readings and chart, even when two fractions round to the same four sites.
export function boundSites(f: Frame, sample: BloodSample = "arterial") {
  return Math.max(0, Math.min(4, Math.round(bloodSaturation(f, sample) / 25)));
}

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
  focus: "vessels" | "lungs" | "muscle" | "bones",
  parent: string,
  target: string,
  returning: boolean,
): Study {
  const site = globin.find((s) => s.id === target),
    muscle = focus === "muscle";
  const sample: BloodSample = returning ? (muscle ? "muscle" : "venous") : "arterial";
  return {
    kind: "hemoglobin",
    opening: "Fade protein surface",
    parent: parent || (focus === "lungs" ? "air-sac~~cells" : muscle ? "fibres~~cells" : ""),
    sample,
    target: site?.id ?? "",
    sites: globin,
    title: site?.name ?? "Hemoglobin",
    note:
      site?.note ??
      "Inside a red cell, one hemoglobin molecule can carry up to four oxygen molecules. Switch blood samples and watch the blue pairs.",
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
      focus === "bones"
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
