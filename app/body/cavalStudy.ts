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

export function insideCavae(parent: string, target: string): Study {
  const veins = sites.filter((s) => s.id === "upper" || s.id === "cava" || s.id === "ra");
  veins.push(
    {
      id: "crest",
      name: "Terminal crest",
      note: "This ridge of muscle marks the boundary between the smooth receiving area and the ridged side of the chamber. The smaller muscle bundles branch from it.",
    },
    {
      id: "pectinate",
      name: "Pectinate muscles",
      note: "These branching bands of atrial muscle look like teeth of a comb. They shorten with the wall late in the beat. Compare the relaxed wall with its squeeze, and watch the outflow below.",
    },
  );
  const site = veins.find((s) => s.id === target);
  return {
    kind: "caval-mouths",
    sites: veins,
    target: site?.id ?? "",
    parent: parent || "chambers~~ra",
    scope: "Body veins · right atrium",
    title: site?.name ?? "Inside the right atrium",
    note:
      site?.id === "ra"
        ? "Scrub a beat. This chamber can empty while blood is still arriving. Compare the two rates, then turn toward the tricuspid valve."
        : site?.id === "cava"
          ? "The large vein below collects blood from the legs, kidneys and liver. Choose Below to look into it. During inflow, the cells move toward you."
          : site?.id === "upper"
            ? "The upper opening receives blood returning from the head, arms and upper chest. Choose Above to face the entering blood."
            : (site?.note ??
              "Blood from the head and arms enters above. Blood from the lower body arrives below. Move toward either opening, then watch the chamber fill and empty."),
    metrics: ["venousContent", "venousSaturation"],
    back: parent.startsWith("caval-return") ? "Back to venous return" : "Back to heart",
    reading: (f) =>
      site?.id === "crest" || site?.id === "pectinate"
        ? "The wall view hides the blood cells. The folds illustrate one possible pattern. Their movement follows this beat’s atrial activation. Out measures blood passing through the tricuspid valve."
        : "Returning blood carries " +
          Math.round(f.venousContent) +
          " mL of oxygen per litre. In combines the returning flow. Negative means brief backflow. Out crosses the tricuspid valve. The two streams illustrate direction with enlarged cells.",
  };
}
