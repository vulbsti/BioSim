import type { Site } from "./depth";

export const cavalVeins: Site[] = [
  {
    id: "cava",
    name: "Inferior vena cava",
    note: "This vein already carries blood from below the liver. The hepatic veins join it just before it passes through the diaphragm into the right atrium.",
  },
  {
    id: "upper",
    name: "Superior vena cava",
    note: "Blood returning from the head and arms enters the same chamber from above. The liver contributes to the lower vein.",
  },
];
export const pulmonaryVeins: Site[] = [
  {
    id: "rightUpper",
    name: "Right superior pulmonary vein",
    note: "This vein brings oxygenated blood to the upper right inlet on the back of the left atrium. Return combines the veins of both lungs.",
  },
  {
    id: "rightLower",
    name: "Right inferior pulmonary vein",
    note: "Blood from the lower lobe of the right lung returns to the left atrium through this lower inlet.",
  },
  {
    id: "leftUpper",
    name: "Left superior pulmonary vein",
    note: "This upper inlet receives blood from the upper lobe of the left lung, including the tongue-shaped lingula.",
  },
  {
    id: "leftLower",
    name: "Left inferior pulmonary vein",
    note: "This vein collects blood from the lower lobe of the left lung and enters the back of the left atrium.",
  },
];
