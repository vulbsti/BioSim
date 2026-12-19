import type { Study, Site } from "./depth";
import { pumpSteps } from "./beat";
const sites: Site[] = [
  {
    id: "hepatic",
    name: "Hepatic veins",
    note: "The liver has received blood from the gut and the hepatic artery. These veins collect it on the way out. Trace the branches inward to the large vein behind the liver.",
  },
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
  {
    id: "ra",
    name: pumpSteps.ra.name,
    note: "Both large veins empty here. Watch the atrium swell as the ventricle pumps. Open the heart to see the tricuspid valve between the two.",
  },
  {
    id: "rv",
    name: pumpSteps.rv.name,
    note: "This chamber receives blood from the right atrium. As it contracts, the tricuspid valve closes and blood is driven toward the lungs.",
  },
  {
    id: "liver",
    name: "Liver",
    note: "The broad undersurface of the liver rests over the upper abdomen. The veins leaving it reach the heart within a few centimetres.",
  },
  {
    id: "heart",
    name: "Heart wall",
    note: "Fade the tissue to find both chambers of the right heart. Open the heart to see how blood passes from one to the other.",
  },
];
export function cavalStudy(parent: string, target: string): Study {
  const s = sites.find((p) => p.id === target);
  return {
    kind: "caval-return",
    sites,
    parent: parent || "draining~activity",
    target: s?.id ?? "",
    title: s?.name ?? "From liver to heart",
    note:
      s?.note ??
      "Follow the blue branches behind the liver. They join one large vein that rises into the right atrium. Scrub a beat to watch the chamber collect and release blood.",
    scope: "Whole liver and heart",
    metrics: ["hepaticOut", "output", "heartRate"],
    back: "Back to liver",
    opening: "Fade surrounding tissue",
    reading: () =>
      "Liver outflow is one part of the return to the heart. The moving light shows direction. The dial shows the blood in the chamber at this instant of one slowed beat.",
  };
}
