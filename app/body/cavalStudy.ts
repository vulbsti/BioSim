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
const renalSites: Site[] = [
  {
    id: "left",
    name: "Left renal vein",
    note: "This longer vein crosses in front of the aorta to join the vena cava. As blood returns, most of the filtered water comes with it.",
  },
  {
    id: "right",
    name: "Right renal vein",
    note: "The right kidney sits close to the vena cava. This short vein joins it below the liver.",
  },
  {
    id: "kidneys",
    name: "Kidneys",
    note: "The renal arteries supply blood. After exchange in both kidneys, the two renal veins drain toward the heart. Urine takes a separate route to the bladder.",
  },
  ...sites,
];
export function cavalStudy(parent: string, target: string, renal = false): Study {
  const options = renal ? renalSites : sites;
  const s = options.find((p) => p.id === target);
  return {
    kind: "caval-return",
    sites: options,
    renalReturn: renal,
    parent: parent || (renal ? "surface~renalIVC~activity" : "draining~activity"),
    target: s?.id ?? "",
    title: s?.name ?? (renal ? "From kidneys to heart" : "From liver to heart"),
    note:
      s?.note ??
      (renal
        ? "Follow both veins from the kidneys to the vena cava. The liver adds its blood higher up. Watch the three streams reach the right atrium."
        : "Follow the blue branches behind the liver. They join one large vein that rises into the right atrium. Scrub a beat to watch the chamber collect and release blood."),
    scope: renal ? "Both kidneys, liver and heart" : "Whole liver and heart",
    metrics: renal ? ["kidneyFlow", "hepaticOut", "output"] : ["hepaticOut", "output", "heartRate"],
    back: renal ? "Back to kidneys" : "Back to liver",
    opening: "Fade surrounding tissue",
    reading: () =>
      renal
        ? "Kidney flow is the blood supply to both kidneys. Only a small volume leaves as urine. The lower vena cava also brings blood from the legs. The dial measures the volume inside the chamber."
        : "Liver outflow is one part of the return to the heart. The moving light shows direction. The dial shows the blood in the chamber at this instant of one slowed beat.",
  };
}
