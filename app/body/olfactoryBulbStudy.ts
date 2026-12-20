import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { unpackStudy } from "./studyAddress";

const groups: Site[] = [
  {
    id: "lining",
    name: "Roof",
    color: "#ec9785",
    note: "At the top of the nasal cavity, odor molecules meet the tips of sensory cells. These cells send electrical signals upward.",
  },
  {
    id: "front",
    name: "Front pair",
    color: "#f1c687",
    note: "Two bundles toward the tip of the nose bring many tiny nerve fibers together. Each fiber belongs to a sensory neuron in the lining.",
  },
  {
    id: "middle",
    name: "Middle pair",
    color: "#83e4c1",
    note: "Follow the mint wave up these two bundles. The color marks nerve activity. The aroma molecules stay in the nose.",
  },
  {
    id: "rear",
    name: "Back pair",
    color: "#f4b985",
    note: "These fibers reach the back of the bulb. The three pairs help you locate the bundles in this atlas. Their positions do not tell us which odors they detect.",
  },
  {
    id: "plate",
    name: "Bone",
    color: "#f5d6a5",
    note: "A thin sheet of bone separates the nose from the brain. Small bundles pass through the openings in this cribriform plate.",
  },
  {
    id: "bulb",
    name: "Bulb",
    color: "#ffa389",
    note: "The olfactory bulb sits just above the bone. Open its near side to see where a group of sensory fibers meets a second set of neurons.",
  },
  {
    id: "relay",
    name: "Glomeruli",
    color: "#7ae2cc",
    note: "Each small cluster is a meeting place for nerve endings and receiving branches. The signal can pass to a different cell here. This drawing shows a small sample.",
  },
  {
    id: "tract",
    name: "Tract",
    color: "#ffc360",
    note: "Output cells have their own long fibers. Their signals travel back along the olfactory tract toward several brain areas, including piriform cortex.",
  },
];
export function bulbStudy(parent: string, target: string): Study {
  const section = unpackStudy(parent);
  const root = section.name === "smell-cells" ? section.parent : parent;
  const blocked = unpackStudy(root).sample === "pinched";
  const site = groups.find((g) => g.id === target);
  return {
    kind: "smell-bulb",
    parent: section.name === "smell-cells" ? parent : "smell-cells",
    sites: groups,
    target: site?.id ?? "",
    blocked,
    scope: "Right side · enlarged",
    title: site?.name ?? (blocked ? "No aroma from this breath" : "Above the nose"),
    note:
      site?.note ??
      (blocked
        ? "The tongue can still respond to sugar. Open the nose to restore the signal from this bite."
        : "Follow the mint signal through a hole in the bone. At the bulb it passes to another cell. Watch the gold signal travel back along the tract."),
    back: "Back to smell cells",
    opening: "Open the olfactory bulb",
    metrics: ["stomach"],
    replay: {
      name: "Scrub olfactory signal",
      span: 10,
      start: 0.52,
      label: (t) =>
        blocked
          ? "Nose pinched"
          : t < 0.17
            ? "Sensory fibers"
            : t < 0.36
              ? "Through bone"
              : t < 0.58
                ? "In the bulb"
                : "Along the tract",
    },
    reading: () =>
      "Six bundles and a tract from a human atlas. The surrounding bone, lining, bulb interior and signal are illustrative. The clock shows a slowed example.",
  };
}
export function bulbSteps(pinched: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.09,
      name: "From the lining",
      what: pinched
        ? "The pinched nose keeps this bite’s aroma away from the receptors."
        : "The sensory neurons have responded. Their long fibers join into bundles.",
    },
    {
      start: 0.17,
      at: 0.27,
      name: "Through the bone",
      what: pinched
        ? "The bundles still pass through the same openings."
        : "The mint pulse travels through the holes above the nasal cavity.",
    },
    {
      start: 0.36,
      at: 0.52,
      name: "A relay",
      what: pinched
        ? "This bite adds no activity to the illustrated cluster."
        : "A few clusters light up. A second neuron can now respond to the first.",
    },
    {
      start: 0.58,
      at: 0.77,
      name: "Toward the brain",
      what: pinched
        ? "Open the nose here. Compare the same moment with an unblocked breath."
        : "The orange signal follows the output fibers toward the brain. No food or aroma travels with it.",
    },
  ];
}
