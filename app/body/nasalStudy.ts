import type { Site, Study } from "./depth";

const places: Record<string, Site> = {
  vestibule: {
    id: "vestibule",
    name: "Upper folds",
    color: "#fe9383",
    note: "The soft tissue here covers the paired cartilages at the back of the opening. A pair of protective folds lies above the pale vocal folds.",
  },
  "left-main": {
    id: "left-main",
    name: "Left bronchus",
    color: "#ffa899",
    note: "From this ridge, the left main bronchus takes air toward the two lobes of the left lung. Choose Enter branch to follow it from the fork.",
  },
  "right-main": {
    id: "right-main",
    name: "Right bronchus",
    color: "#ffa899",
    note: "The right main bronchus descends more steeply. Its branches supply the three lobes on the right. Choose Enter branch to follow it from the fork.",
  },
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
  jaw: {
    id: "jaw",
    name: "Jaws & teeth",
    color: "#eec395",
    note: "The tooth roots sit in the upper jaw and the mandible. The bony front of the palate keeps this space separate from the nose.",
  },
  floor: {
    id: "floor",
    name: "Mouth floor",
    color: "#e99374",
    note: "The mylohyoid forms a muscular floor under the tongue. It runs from the lower jaw to the midline and the hyoid bone. Air turns behind the tongue here.",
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
    note: "The pale folds part a little more for the incoming breath. Air passes through the opening between them. They can close for a swallow and vibrate during speech.",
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
export const nasalStops = ["profile", "nose", "throat", "chest", "inside"] as const;
export type NasalStop = (typeof nasalStops)[number];
const visible: Record<NasalStop, string[]> = {
  inside: ["passage", "smell", "throat", "flap", "cords", "vestibule", "airway", "right-main", "left-main"],
  profile: ["passage", "palate", "jaw", "tongue", "floor", "throat", "flap", "cords", "airway"],
  nose: ["passage", "smell", "nerve", "palate", "tongue", "throat"],
  throat: ["throat", "flap", "cords", "airway"],
  chest: ["passage", "airway", "bronchi", "lungs", "diaphragm"],
};
const intro: Record<NasalStop, [string, string]> = {
  inside: [
    "Inside a breath",
    "Move from the nose to the fork. Tap either opening, then choose Enter branch. Blue travels in, amber travels out. Move or pause independently of the breath.",
  ],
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
export const airLandmarks = [
  ["Entry", 3],
  ["Turn", 34],
  ["Folds", 61],
  ["Fork", 100],
] as const;
export function atAirway(u: number, id: string) {
  const here =
    u < 27
      ? ["passage", "smell"]
      : u < 47
        ? ["passage", "throat", "flap"]
        : u < 69
          ? ["flap", "vestibule", "cords", "airway"]
          : u < 90
            ? ["cords", "airway"]
            : ["right-main", "airway", "left-main"];
  return here.includes(id);
}
export function nasalStudy(parent: string, target: string, sample?: string): Study {
  const entry = nasalStops.find((p) => p === sample) ?? "profile";
  const site = Object.hasOwn(places, target) ? places[target] : undefined;
  const sites = visible[entry].map((k) => places[k]);
  if (site && !sites.includes(site)) sites.push(site);
  return {
    kind: "air-entry",
    airwayView: entry,
    parent: parent || "activity",
    back:
      entry === "inside"
        ? "Back to section"
        : parent.endsWith("~FJ2541~body")
          ? "Back to windpipe"
          : "Back to lungs",
    sites,
    target: site?.id ?? "",
    title: site?.name ?? intro[entry][0],
    note: site?.note ?? intro[entry][1],
    scope: "Both lungs",
    metrics: ["breaths", "tidal", "ventilation"],
    opening:
      entry === "chest"
        ? undefined
        : entry === "inside"
          ? "Travel from nose to bronchi"
          : "Open the airway wall",
    reading: () =>
      entry === "inside"
        ? "The viewer follows the air through one side of the nose. The far side of the throat and the ridge at the fork are illustrated. The breath volume covers both lungs."
        : "One nasal passage is shown. The slider shows how much extra air is in both lungs since the last exhale. The flow colours change from blue to amber on the way out.",
  };
}
