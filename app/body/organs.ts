import type { Metric } from "./model";
export const organs = {
  brain: [
    "Brain",
    "The brain receives a share of the blood the heart pumps. Compare its flow with muscle flow during exercise.",
    ["brainFlow", "output", "map"],
  ],
  lungs: [
    "Lungs",
    "Breathing moves air. Compare how often the lungs expand with the air drawn in each time.",
    ["breaths", "tidal", "saturation"],
  ],
  heart: [
    "Heart",
    "Multiply the beats per minute by the blood moved per beat to get the amount pumped each minute.",
    ["output", "heartRate", "strokeVolume"],
  ],
  liver: [
    "Liver",
    "Sugar from the gut reaches the liver through the portal vein. Follow the liver’s fuel reserve as glycogen.",
    ["portal", "stored", "glucose"],
  ],
  stomach: [
    "Stomach",
    "A meal or drink first fills the stomach. Watch its contents fall as material moves on to the intestine.",
    ["stomach", "water", "gut"],
  ],
  pancreas: [
    "Pancreas",
    "As glucose changes, this gland adjusts its insulin signal. Look for the response in the liver and muscles.",
    ["insulin", "glucose", "stored"],
  ],
  gut: [
    "Intestine",
    "Digested carbohydrate enters the blood here. Follow the sugar into the portal vein on its way to the liver.",
    ["gut", "portal", "gutFlow"],
  ],
  kidneys: [
    "Kidneys",
    "Compare fluid filtered each minute with the much smaller amount leaving as urine. ADH helps the model conserve water.",
    ["urine", "gfr", "adh"],
  ],
  bladder: [
    "Bladder",
    "Urine produced by the kidneys accumulates here. Compare this running total with the rate of production.",
    ["bladder", "urine", "plasma"],
  ],
  muscle: [
    "Muscles",
    "Working muscles use more oxygen. Compare their blood supply with the total pumped by the heart.",
    ["muscleFlow", "muscleUse", "output"],
  ],
  skin: [
    "Skin",
    "Heat and effort change sweat and circulation at the surface. Watch how plasma volume changes with time.",
    ["skinFlow", "sweat", "plasma"],
  ],
  vessels: [
    "Blood vessels",
    "Arteries carry blood away from the heart and veins return it. Compare total flow with the share reaching different organs.",
    ["output", "brainFlow", "muscleFlow"],
  ],
  bones: [
    "Skeleton",
    "Rotate the frame to see how the ribs surround the chest and how the pelvis supports the spine. Bone dynamics are outside this model.",
    [],
  ],
} satisfies Record<string, [string, string, Metric[]]>;
export type Region = keyof typeof organs;
export const regions = Object.keys(organs) as Region[];
export const layers = ["Organs", "Vessels", "Muscles", "Bones"] as const;
export type Layer = (typeof layers)[number];
