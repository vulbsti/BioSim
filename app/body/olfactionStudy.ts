import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";

const sites: Site[] = [
  {
    id: "aroma",
    name: "Aroma",
    color: "#ffbe64",
    note: "Air brings small, volatile molecules from the bite behind the palate. The amber shapes show a single kind of aroma, enlarged to follow it.",
  },
  {
    id: "film",
    name: "Mucus",
    color: "#98d3dd",
    note: "A thin film covers the roof of the nose. Molecules from the air can dissolve in this film and reach the sensory surface.",
  },
  {
    id: "cilia",
    name: "Cilia",
    color: "#79ecd4",
    note: "These fine extensions of one sensory neuron lie in mucus. Their receptors can respond to a dissolved odor molecule. These cilia serve smell and do not sweep the mucus along.",
  },
  {
    id: "soma",
    name: "Smell neuron",
    color: "#59ddbb",
    note: "The knob, the narrow stem and the cell body belong to one neuron. Receptors on its cilia can trigger an electrical response in that same cell.",
  },
  {
    id: "support",
    name: "Support cells",
    color: "#e4a781",
    note: "Tall cells with nuclei near the air-facing surface maintain the environment around the sensory neurons. Smaller basal cells near the top of this section help renew the lining.",
  },
  {
    id: "axon",
    name: "Nerve fibers",
    color: "#9bd5bb",
    note: "Each sensory neuron has a very thin axon. Many axons travel together toward the olfactory bulb. The mint fiber carries a pulse upward in this example.",
  },
  {
    id: "bone",
    name: "Bone",
    color: "#e3ceaf",
    note: "The cribriform plate is a thin part of the ethmoid bone between the nasal cavity and the brain. Bundles of fibers pass through small openings in this plate.",
  },
];
export function smellStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  const route = parent.split("~")[0] === "flavor" ? parent : "flavor~chew!body~smell";
  const blocked = route.split("~")[3] === "pinched";
  return {
    kind: "smell-cells",
    parent: route,
    target: site?.id ?? "",
    sites,
    blocked,
    title: site?.name ?? (blocked ? "An interrupted breath" : "How aroma reaches a nerve"),
    note:
      site?.note ??
      (blocked
        ? "The tongue still senses sugar. Air from this bite no longer brings aroma to the lining. Open the nose to see the same exhale."
        : "Look up from the air below the lining. Aroma meets a fine green thread. Watch the signal travel through the cell and out through the bone."),
    scope: "Roof of the nose",
    metrics: ["stomach"],
    back: "Back to flavor",
    opening: "Open smell lining",
    replay: {
      name: "Scrub smell",
      start: 0.75,
      span: 11,
      label: (t) =>
        blocked
          ? "Nose pinched"
          : t < 0.2
            ? "Exhale"
            : t < 0.385
              ? "Dissolving"
              : t < 0.52
                ? "At a receptor"
                : t < 0.68
                  ? "Response"
                  : "To the bulb",
    },
    reading: () =>
      "An enlarged section viewed from the side. Air is below and the brain is above. One neuron is highlighted. Color shows activity. Sizes and timing are illustrative.",
  };
}
export function smellSteps(pinched: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.145,
      name: "Behind the palate",
      what: pinched
        ? "The nose is pinched. The bite can still release aroma in the mouth."
        : "The breath brings a little aroma high into the nasal cavity.",
    },
    {
      start: 0.2,
      at: 0.31,
      name: "Into the film",
      what: pinched
        ? "Mucus is still present. This breath brings no new aroma to it."
        : "Amber molecules enter a thin layer of mucus beneath the lining.",
    },
    {
      start: 0.385,
      at: 0.464,
      name: "A receptor",
      what: pinched
        ? "Open the nose to bring this aroma to the sensory cilia."
        : "Dissolved molecules meet receptors on cilia. The molecules remain at the surface.",
    },
    {
      start: 0.52,
      at: 0.58,
      name: "A neuron responds",
      what: pinched
        ? "Without delivery there is no response to this bite in the example neuron."
        : "The mint color traces the response from the knob into the cell.",
    },
    {
      start: 0.68,
      at: 0.808,
      name: "Through the bone",
      what: pinched
        ? "The fibers are intact. Open the nose to restore the response to the bite."
        : "An electrical signal travels up an axon toward the olfactory bulb.",
    },
  ];
}
