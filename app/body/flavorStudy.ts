import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
const sites: Site[] = [
  {
    id: "bite",
    name: "Bite",
    color: "#eaa765",
    note: "The food releases sugar into saliva and aroma into the air. Only the volatile compounds take the route behind the palate.",
  },
  {
    id: "tongue",
    name: "Tongue",
    color: "#69e1d6",
    note: "Sugar dissolved in saliva reaches taste buds. The cool highlight marks a sample of the surface sensing sweetness. It stays active when nasal airflow stops.",
  },
  {
    id: "palate",
    name: "Palate",
    color: "#edb18f",
    note: "This roof separates the mouth from the nasal passage. Between swallows, aroma can pass behind the soft palate. During a swallow the soft palate lifts to protect the nose.",
  },
  {
    id: "throat",
    name: "Throat",
    color: "#f6c888",
    note: "Between swallows, air from the lungs can pick up volatile compounds behind the mouth and carry them up into the nose. Watch the amber cloud turn.",
  },
  {
    id: "passage",
    name: "Airway",
    color: "#ea9884",
    note: "Ridges called turbinates shape the space inside the nose. Most of the air passes below the narrow recess at the roof. Some aroma can reach that recess.",
  },
  {
    id: "smell",
    name: "Smell lining",
    color: "#ffcc7b",
    note: "High in the nose, odor molecules dissolve in mucus and can stimulate sensory neurons. A new signal travels onward. Food stays in the mouth.",
  },
  {
    id: "nerve",
    name: "Nerves",
    color: "#e8ce97",
    note: "Thin bundles of nerve fibers carry signals from the upper nose to the olfactory bulb. These signals contribute to what we recognize as flavor.",
  },
];
export function flavorStudy(parent: string, target: string, blocked: boolean): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "flavor",
    target: site?.id ?? "",
    parent: parent.startsWith("chew") || parent.startsWith("surface~face-") ? parent : "chew~body",
    blocked,
    sites,
    title: site?.name ?? (blocked ? "Still sweet" : "Where flavor comes from"),
    note:
      site?.note ??
      (blocked
        ? "The sugar still reaches the tongue. With the nose pinched, exhaled air no longer carries the amber cloud up to the smell receptors. Open the nose to compare the same moment."
        : "The tongue senses sweetness. Air carries aroma behind the palate to the nose. Pinch the nose during the exhale and watch which signal changes."),
    scope: "Mouth and nose",
    metrics: ["stomach"],
    back: "Back to chewing",
    opening: "Open nasal passage",
    replay: {
      name: "Scrub flavor",
      span: 10,
      start: 0.71,
      label: (t) =>
        t < 0.19
          ? "Moistening"
          : t < 0.33
            ? "Taste"
            : blocked
              ? "Nose pinched"
              : t < 0.57
                ? "Exhale"
                : t < 0.84
                  ? "Smell"
                  : "Air leaves",
    },
    reading: () =>
      "A sweet, aromatic sample between swallows. Color shows timing. The breathing path and the two signals are illustrated. The nasal passage and mouth come from separate references.",
  };
}
export function flavorSteps(pinched: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.1,
      name: "A bite on the tongue",
      what: "Saliva wets the food. Some compounds dissolve and others escape into the air.",
    },
    {
      start: 0.19,
      at: 0.3,
      name: "Sweetness",
      what: "The mint highlight marks taste receptors responding to sugar in saliva. The sugar stays in the mouth.",
    },
    {
      start: 0.33,
      at: 0.46,
      name: pinched ? "Nose pinched" : "A breath out",
      what: pinched
        ? "Aroma still leaves the food. Air through the nose has stopped in this example."
        : "During an exhale, air picks up aroma behind the palate. Amber makes the invisible vapor visible.",
    },
    {
      start: 0.57,
      at: 0.71,
      name: pinched ? "Taste continues" : "Aroma reaches the roof",
      what: pinched
        ? "Taste continues while the smell signal is quiet. Open the nose here to compare."
        : "Odor molecules can reach the narrow space at the roof. The nerve fibers above carry a signal to the olfactory bulb.",
    },
    {
      start: 0.84,
      at: 0.93,
      name: "End of the breath",
      what: pinched
        ? "Compare the same bite with the nose open. The amount of sugar has stayed the same."
        : "The cloud disperses. Together, mouth and nose help us recognize the food.",
    },
  ];
}
