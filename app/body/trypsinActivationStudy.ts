import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";

export const activationSteps: Moment[] = [
  {
    start: 0,
    at: 0.055,
    name: "Arrive",
    what: "The pancreas sent the blue protein through its duct in an inactive form called trypsinogen. The gold chain is still attached.",
  },
  {
    start: 0.222,
    at: 0.37,
    name: "Meet",
    what: "At the lining of the first bend of the intestine, an enzyme called enteropeptidase holds the end of the gold chain. Look for the red link.",
  },
  {
    start: 0.465,
    at: 0.568,
    name: "Cut",
    what: "The lining enzyme cuts the red link. The short gold chain can now drift away. No food has been cut yet.",
  },
  {
    start: 0.605,
    at: 0.749,
    name: "Tuck in",
    what: "The new green end folds into the blue protein. This helps its cutting site take a shape that can work on food.",
  },
  {
    start: 0.854,
    at: 0.965,
    name: "Trypsin",
    what: "The blue protein is now trypsin. It can cut food proteins and help activate more digestive enzymes. Follow it to one cut.",
  },
];

export const heldSteps: Moment[] = [
  activationSteps[0],
  activationSteps[1],
  {
    start: 0.465,
    at: 0.568,
    name: "Still linked",
    what: "Keep the red link intact in this example. The short gold piece stays with the blue protein.",
  },
  {
    start: 0.605,
    at: 0.749,
    name: "No free end",
    what: "The green part remains attached to the gold chain. Compare the same moment with the cut allowed.",
  },
  {
    start: 0.854,
    at: 0.965,
    name: "Inactive",
    what: "This one protein leaves as trypsinogen. Other enzymes are unaffected. Allow the cut to follow a working example.",
  },
];
const sites: Site[] = [
  {
    id: "protein",
    name: "Pancreatic protein",
    color: "#53d4da",
    trace: "protease",
    note: "The blue fold travels from the pancreas as trypsinogen. It becomes trypsin here, after the short chain comes off and the new end tucks in.",
  },
  {
    id: "tail",
    name: "Short chain",
    color: "#ffc461",
    trace: "protease",
    note: "These eight gold units are a short piece of the same protein. Find the red link, then scrub through Cut and watch where the gold piece goes.",
  },
  {
    id: "activator",
    name: "Enteropeptidase",
    color: "#ee9bc1",
    trace: "protease",
    note: "This enzyme stays at the surface of the small intestine. It makes the first cut that turns arriving trypsinogen into trypsin.",
  },
  {
    id: "end",
    name: "New end",
    color: "#9ffed8",
    trace: "protease",
    note: "The green tip becomes a free end when the gold piece separates. Watch it tuck into the same protein to stabilize the working site.",
  },
  {
    id: "border",
    name: "Cell surface",
    color: "#e2937f",
    note: "The membrane below is part of the brush border, the folded surface facing the food. The stalk connecting it to the enzyme is simplified.",
  },
];

export function activationStudy(parent: string, target: string, held: boolean): Study {
  const selected = sites.find((s) => s.id === target);
  return {
    kind: "trypsin-start",
    blocked: held,
    parent: parent || "proteolysis~passage",
    sites,
    target: selected?.id ?? "",
    title: selected?.name ?? (held ? "Still attached" : "Who makes the first cut?"),
    note:
      selected?.note ??
      (held
        ? "The red link stays intact on this one example. The green end cannot tuck in. Turn off Keep link to compare the same instant. The meal continues unchanged."
        : "An enzyme on the intestinal lining cuts a short gold chain off the incoming blue protein. The blue protein can then cut food. The shapes follow human structures. The docking and motion are illustrated."),
    back: parent.startsWith("bend")
      ? "Back to bend"
      : parent.startsWith("acinus")
        ? "Back to acinus"
        : parent.startsWith("biliary")
          ? "Back to ducts"
          : "Back to trypsin",
    scope: "Model · whole intestine",
    metrics: ["protease", "gutPeptides", "proteinReady", "proteinUptake"],
    reading: (f) =>
      "At this meal time, overall protease activity is " +
      display(f, "protease") +
      "× baseline. This close-up replays one activation. The model groups the active enzymes together.",
    replay: {
      name: "Activating trypsin",
      start: 0.37,
      span: 12,
      label: (t) =>
        t < 0.222
          ? "Inactive"
          : t < 0.465
            ? "Attached"
            : held
              ? "Still inactive"
              : t < 0.605
                ? "Released"
                : t < 0.854
                  ? "Folding in"
                  : "Active",
    },
  };
}
