import type { Region } from "./organs";
import type { Case } from "./model";

// One atlas space, millimetres. Keep the position of each small target
// when alternating between its neighbors and the isolated surface.
export const landmarks = {
  pineal: {
    ids: ["FJ1795"],
    color: "#c78871",
    neighbors: ["brain", "ventricles", "callosum", "pituitary"],
    span: 49,
  },
  pituitary: { ids: ["FJ1796"], color: "#d78873", neighbors: ["brain", "ventricles", "pineal"], span: 60 },
  thyroid: {
    ids: ["FJ3670", "FJ3671", "FJ3672"],
    color: "#bc5847",
    neighbors: ["airway", "parathyroids", "esophagus"],
    span: 94,
  },
  parathyroids: {
    ids: ["FJ3673", "FJ3674", "FJ3675", "FJ3676"],
    color: "#edb34f",
    neighbors: ["thyroid", "airway", "esophagus"],
    span: 76,
  },
  thymus: { ids: ["FJ3150", "FJ3151"], color: "#cf8478", neighbors: ["lungs", "heart", "airway"], span: 157 },
  gallbladder: {
    ids: ["FJ2817"],
    color: "#808744",
    neighbors: ["liver", "stomach", "duodenum", "ducts"],
    span: 104,
  },
  spleen: {
    ids: ["FJ2561"],
    color: "#8f3847",
    neighbors: ["stomach", "pancreas", "kidneys", "lungs"],
    span: 202,
  },
  adrenals: {
    ids: ["FJ3129", "FJ3130"],
    color: "#da9b4a",
    neighbors: ["kidneys", "renalV", "renalA"],
    span: 210,
  },
} satisfies Record<string, { ids: string[]; color: string; neighbors: string[]; span: number }>;
export type Landmark = keyof typeof landmarks;
export function isLandmark(key?: string | null): key is Landmark {
  return !!key && Object.hasOwn(landmarks, key);
}
export const extraOrgans = Object.keys(landmarks) as Landmark[];
const byId = new Map<string, Landmark>();
for (const key of extraOrgans) for (const id of landmarks[key].ids) byId.set(id, key);
export function landmark(id: string) {
  return byId.get(id);
}
export const locations = {
  brain: ["Head", "Within the skull", "cerebrum brain stem"],
  pineal: ["Head", "Deep in the brain", "pineal gland melatonin"],
  pituitary: ["Head", "Under the brain", "pituitary gland hormones"],
  thyroid: ["Neck", "Across the windpipe", "thyroid gland metabolism"],
  parathyroids: ["Neck", "Behind the thyroid", "parathyroid glands calcium"],
  thymus: ["Chest", "Behind the breastbone", "immune lymph thymus t cells"],
  lungs: ["Chest", "Either side of the heart", "breathing airways bronchi"],
  heart: ["Chest", "Between the lungs", "pump atria ventricle"],
  liver: ["Abdomen", "Under the right ribs", "hepatic bile"],
  gallbladder: ["Abdomen", "Under the liver", "gall bladder bile"],
  stomach: ["Abdomen", "Below the diaphragm", "food acid gastric"],
  spleen: ["Abdomen", "Under the left ribs", "immune lymph blood filter"],
  pancreas: ["Abdomen", "Behind the stomach", "insulin pancreatic enzymes"],
  adrenals: ["Abdomen", "On top of the kidneys", "adrenal glands suprarenal hormones"],
  kidneys: ["Abdomen", "At the back, below the ribs", "renal filter"],
  gut: ["Abdomen", "Between stomach and rectum", "gut bowel colon duodenum small intestine"],
  bladder: ["Pelvis", "Behind the pubic bone", "urine urinary"],
  skin: ["Body", "Across the surface", "sweat skin"],
} satisfies Partial<Record<Region, [string, string, string]>>;
export type MapKey = keyof typeof locations;
export const locationsList = Object.keys(locations) as MapKey[];

// An anatomical role, never a claim about secretion in this experiment.
// The action below it uses a study already available on the visitor's clock.
export const role: Record<Landmark, string> = {
  pituitary: "Releases ADH to help kidneys save water.",
  pineal: "Releases melatonin to signal night.",
  thyroid: "Makes hormones that set the pace of energy use.",
  parathyroids: "Help raise low blood calcium.",
  thymus: "Guides T cells as they mature.",
  adrenals: "Make adrenaline and control salt balance.",
  gallbladder: "Stores bile to help digest fat.",
  spleen: "Filters worn red cells out of the blood.",
};

// Compare secretion with the arterial concentration for that same
// signal. Both are ratios to their own baselines, never amounts.
export function glandSignal(key: Region, experiment: Case) {
  if (key === "pituitary") return { label: "ADH", release: "adhRelease", blood: "adh" } as const;
  if (key === "adrenals")
    return experiment === "heat" || experiment === "drink"
      ? ({ label: "Aldosterone", release: "aldoRelease", blood: "aldo" } as const)
      : ({ label: "Adrenaline", release: "epinephrineRelease", blood: "adrenaline" } as const);
}
export const groupedLandmarks = {
  thyroid: { hint: "Tap a lobe", role: "The two lobes use the same blood signal." },
  parathyroids: { hint: "Tap a gland", role: "All four glands sense calcium in blood." },
  adrenals: { hint: "Tap a gland", role: "The graph covers both adrenal glands." },
  thymus: { hint: "Tap a lobe", role: "Follow a T cell in this lobe." },
} as const;

export function groupAt(key?: Region | null) {
  return key === "thyroid" || key === "parathyroids" || key === "adrenals" || key === "thymus"
    ? groupedLandmarks[key]
    : undefined;
}

export const nearby = {
  pineal: ["brain", "pituitary"],
  pituitary: ["brain", "pineal"],
  parathyroids: ["thyroid", "thymus"],
  thyroid: ["parathyroids", "thymus"],
  thymus: ["heart", "lungs"],
  spleen: ["stomach", "pancreas", "kidneys"],
  gallbladder: ["liver", "gut", "pancreas"],
  adrenals: ["kidneys", "pancreas"],
} satisfies Record<Landmark, Region[]>;
