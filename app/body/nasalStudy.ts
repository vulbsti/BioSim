import type { Site, Study } from "./depth";

const places: Record<string, Site> = {
  passage: {
    id: "passage",
    name: "Nose",
    note: "Air passes around shelves covered with moist lining. The large area of contact helps warm and moisten the air on its way in.",
    color: "#ef9480",
  },
  smell: {
    id: "smell",
    name: "Smell lining",
    note: "Some air reaches the narrow space high in the nose. Odor molecules can dissolve in mucus here and reach receptors.",
    color: "#ffbe72",
  },
  nerve: {
    id: "nerve",
    name: "Smell nerves",
    note: "Fibres from smell receptors pass through openings above the nose to the olfactory bulb. These carry signals. Air stays below the roof.",
    color: "#ffd489",
  },
  palate: {
    id: "palate",
    name: "Palate",
    note: "The roof of the mouth separates it from the nose. The soft back edge leaves room behind it for a nasal breath.",
    color: "#fcb1a2",
  },
  tongue: {
    id: "tongue",
    name: "Tongue",
    note: "The air is taking the route above the mouth. It turns downward behind the soft palate and the base of the tongue.",
    color: "#ed867f",
  },
  throat: {
    id: "throat",
    name: "Throat",
    note: "The two passages from the nose open behind the palate. Air turns downward into the shared throat on its way to the voice box.",
    color: "#e78f73",
  },
  flap: {
    id: "flap",
    name: "Epiglottis",
    note: "This leaf stands up during breathing. Air can enter the voice box behind it. The leaf folds down as part of airway protection during a swallow.",
    color: "#f8b76e",
  },
  cords: {
    id: "cords",
    name: "Vocal folds",
    note: "The pale folds are apart for breathing. Air passes through the opening between them. They can close for a swallow and vibrate during speech.",
    color: "#ffebd5",
  },
  airway: {
    id: "airway",
    name: "Windpipe",
    note: "Cartilage supports the airway below the voice box. Follow the moving colour along the lining to the fork between the lungs.",
    color: "#66d8d2",
  },
  bronchi: {
    id: "bronchi",
    name: "Bronchi",
    note: "One airway divides into two main branches, then many smaller ones. Choose Inspect lungs to explore a branch at this point in the breath.",
    color: "#86d3ca",
  },
  lungs: {
    id: "lungs",
    name: "Lungs",
    note: "As the chest expands, the lungs expand with it and air flows in. The lungs recoil when you breathe out.",
    color: "#f3897f",
  },
  diaphragm: {
    id: "diaphragm",
    name: "Diaphragm",
    note: "This sheet of muscle moves down as it contracts. The space in the chest grows, pressure in the lungs falls and air moves in.",
    color: "#d96f57",
  },
};
export const nasalStops = ["profile", "nose", "throat", "chest"] as const;
export type NasalStop = (typeof nasalStops)[number];
const visible: Record<NasalStop, string[]> = {
  profile: ["passage", "palate", "throat", "flap", "cords", "airway"],
  nose: ["passage", "smell", "nerve", "palate", "tongue", "throat"],
  throat: ["throat", "flap", "cords", "airway"],
  chest: ["passage", "airway", "bronchi", "lungs", "diaphragm"],
};
const intro: Record<NasalStop, [string, string]> = {
  profile: [
    "Where does the air turn?",
    "Scrub a breath. Blue air enters above the mouth, turns at the back of the throat and passes the open folds. Amber shows the way out.",
  ],
  nose: [
    "Through the nose",
    "Look between the curved shelves. A small stream reaches the roof while the main stream continues behind the palate. Move the wall to reveal the passage.",
  ],
  throat: [
    "Through the voice box",
    "Air turns past the upright leaf, between the vocal folds and into the windpipe. Open the near wall to see the turn.",
  ],
  chest: [
    "One breath",
    "Watch the diaphragm descend. Air enters through the nose and branches into both lungs. Scrub past the fullest point to reverse the flow.",
  ],
};
export function nasalStudy(parent: string, target: string, sample?: string): Study {
  const entry = nasalStops.find((p) => p === sample) ?? "profile";
  const site = Object.hasOwn(places, target) ? places[target] : undefined;
  const sites = visible[entry].map((k) => places[k]);
  if (site && !sites.includes(site)) sites.push(site);
  return {
    kind: "air-entry",
    airwayView: entry,
    parent: parent || "activity",
    back: "Back to lungs",
    sites,
    target: site?.id ?? "",
    title: site?.name ?? intro[entry][0],
    note: site?.note ?? intro[entry][1],
    scope: "Both lungs",
    metrics: ["breaths", "tidal", "ventilation"],
    opening: entry === "chest" ? undefined : "Open the airway wall",
    reading: () =>
      "One nasal passage is shown. The slider shows how much extra air is in both lungs since the last exhale. The flow colours change from blue to amber on the way out.",
  };
}
