import { overFillingPool } from "./juiceStudy";
import type { Study, Site } from "./depth";
import { display, type Frame } from "./model";
import type { Moment } from "./replaySteps";

export const pepsinSteps: Moment[] = [
  {
    start: 0,
    at: 0.04,
    name: "Approach",
    what: "A short stretch of a protein chain drifts toward pepsin. This replay shows one successful cut.",
  },
  {
    start: 0.24,
    at: 0.41,
    name: "Meet",
    what: "One link in the chain settles between the lobes. The gold pair helps water react with this link.",
  },
  {
    start: 0.5,
    at: 0.57,
    name: "Split",
    what: "The red link breaks. Parts of the water molecule become part of the two new ends.",
  },
  {
    start: 0.66,
    at: 0.91,
    name: "Release",
    what: "Two shorter chains leave pepsin. This change in one protein happens on a much smaller scale than a food fragment tearing.",
  },
];

export function pepsinStudy(parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "enzyme",
      name: "Pepsin",
      color: "#6abaca",
      trace: "activePepsin",
      note: "Cells in the lining release a precursor into the stomach. Acid helps make active pepsin. Both lobes of this enzyme form the cleft that holds a chain.",
    },
    {
      id: "chain",
      name: "Protein",
      color: "#ffadce",
      trace: "intactProtein",
      note: "This is one short stretch of a food protein. After the cut, two shorter chains move apart. The squeeze you saw in the stomach moves much larger pieces.",
    },
    {
      id: "site",
      name: "Active site",
      color: "#ffc466",
      trace: "activePepsin",
      note: "Two parts of pepsin, called aspartates, help water react with the chain. The same enzyme can make more cuts after the products leave.",
    },
    {
      id: "water",
      name: "Water",
      color: "#83ddff",
      note: "Water takes part in the cut. Its atoms end up on the two new ends. The brief steps that move hydrogen are simplified.",
    },
    {
      id: "bond",
      name: "Link",
      color: "#ff5143",
      trace: "stomachPeptides",
      note: "A peptide bond links two amino acids inside the chain. Red marks its position, then the two ends left by the cut. Nutrients still have to pass into the intestine.",
    },
  ];
  const chosen = sites.find((s) => s.id === target);
  const beforeMeal = overFillingPool(parent);
  const from = parent.split("~")[0];
  const valid = ["gland", "antrum", "cutaway", "gastric-fluid", "chief-cell"].includes(from);
  return {
    kind: "pepsin",
    parent: valid ? parent : "gland~cutaway~protein",
    back:
      from === "chief-cell"
        ? "Back to chief cell"
        : from === "gastric-fluid"
          ? "Back to juice"
          : from === "antrum"
            ? "Back inside"
            : from === "cutaway"
              ? "Back to cutaway"
              : "Back to gland",
    target: chosen?.id ?? "",
    sites,
    title: chosen?.name ?? "One cut · replay",
    note:
      chosen?.note ??
      (beforeMeal
        ? "A crumb holds many protein chains. Watch pepsin cut one link in a single chain. The crumb keeps its size in this example."
        : "The replay shows how one cut works. The ten samples represent equal shares of the protein still in the stomach. Change the meal minute or pH to see how many are split."),
    scope: beforeMeal ? "One example · filling paused" : "Model · whole stomach",
    metrics: ["stomachPeptides", "intactProtein", "activePepsin", "stomachProtein"],
    reading: (f: Frame) =>
      beforeMeal
        ? "The stomach is still filling. Return to the pool and start digestion to see how much protein changes across the meal."
        : "At " +
          (f.time / 60).toFixed(f.time % 60 ? 1 : 0) +
          " min, " +
          display(f, "stomachPeptides") +
          " g of the " +
          display(f, "stomachProtein") +
          " g still here is in shorter chains. " +
          (f.time === 0
            ? "Move the meal clock forward to see the difference."
            : "Pepsin works more slowly at pH 4 in this example."),
    replay: {
      name: "One pepsin cut",
      start: 0.4,
      span: 9,
      label: (t) =>
        t < 0.24 ? "Protein arriving" : t < 0.5 ? "Link in place" : t < 0.66 ? "New ends" : "Chains leaving",
    },
  };
}
