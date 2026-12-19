import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { selectionAt, type SelectionCase } from "../simulation/thymocyte";

const sites: Site[] = [
  {
    id: "capsule",
    name: "Lobes",
    color: "#efc687",
    note: "Two lobes sit behind the breastbone. Open the capsule to see how folds divide the tissue into smaller lobules.",
  },
  {
    id: "cortex",
    name: "Cortex",
    color: "#bd94cd",
    note: "The dark outer tissue is packed with developing T cells. A cell must respond to a display on a nearby cell to survive here. This is positive selection.",
  },
  {
    id: "medulla",
    name: "Medulla",
    color: "#eda6a8",
    note: "A lighter central region links adjacent lobules. Cells here display many of the body’s own proteins. Strong recognition can lead to removal, called negative selection.",
  },
  {
    id: "whorl",
    name: "Hassall’s bodies",
    color: "#f0b97c",
    note: "Look for the small coils of epithelial cells. These are Hassall’s corpuscles, a landmark of thymic medulla. They help you tell the inner tissue from the dark outer cortex.",
  },
  {
    id: "vein",
    name: "Blood",
    color: "#ef8396",
    note: "Small vessels at the boundary supply precursors. Surviving mature T cells can also leave through vessels near this border.",
  },
  {
    id: "cell",
    name: "T cell",
    color: "#7dedc5",
    note: "Mint marks a developing cell lineage. Its early stages divide, and later cells receive signals in the cortex and medulla. Try a different response at the same step.",
  },
];

export function thymusStudy(parent: string, target: string, selection: SelectionCase): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "thymus",
    glandSide: parent.split("~")[1] === "FJ3150" ? "left" : "right",
    parent,
    target: site?.id ?? "",
    selection,
    sites,
    metrics: [],
    title: site?.name ?? "Which T cells get through?",
    note:
      site?.note ??
      "Track mint from a blood vessel into the dark cortex and back toward the pale medulla. Compare three examples of how a cell responds.",
    opening: "Open thymus",
    back: "Back to Thymus",
    scope: "Thymus · one lineage",
    reading: () =>
      "These examples show an active thymus. Its tissue normally changes with age. Cells and small vessels are enlarged. The replay skips divisions and compresses development. Other outcomes, including regulatory T cells, are possible.",
    replay: {
      name: "T cell development",
      start: 0.38,
      span: 19,
      label(t) {
        const { site } = selectionAt(t, selection);
        return {
          entry: "Entering the thymus",
          cortex: "Outer cortex",
          medulla: "In the medulla",
          exit: "Crossing into blood",
          blood: "In circulation",
          removal: "Being cleared",
          cleared: "Cleared here",
        }[site];
      },
    },
  };
}
export function selectionSteps(mode: SelectionCase): Moment[] {
  const absent = mode === "miss",
    strong = mode === "strong";
  return [
    {
      start: 0,
      at: 0.04,
      name: "Arrival",
      what: "A precursor travels in blood from the bone marrow. It crosses the vessel wall near the boundary of the cortex and medulla.",
    },
    {
      start: 0.1,
      at: 0.2,
      name: "Outer cortex",
      what: "Developing cells move outward, divide and make receptors. Mint follows one lineage through these stages.",
    },
    {
      start: 0.27,
      at: 0.38,
      name: "First contact",
      what: absent
        ? "This cell fails to recognize the display on a cortical cell. It misses the survival signal."
        : "The developing T cell recognizes the body’s display molecule, MHC, well enough to receive a survival signal.",
    },
    {
      start: 0.43,
      at: 0.55,
      name: absent ? "No survival signal" : "Move inward",
      what: absent
        ? "Without that signal, the cell undergoes programmed death in the cortex. A scavenger clears its remains."
        : "This cell moves toward the inner tissue. Watch it pass from tightly packed purple cells to a paler area.",
    },
    {
      start: 0.606,
      at: 0.702,
      name: absent ? "No arrival" : "Self recognition",
      what: absent
        ? "There is no mint cell in the medulla. Try the same step with a cell that received the first signal."
        : strong
          ? "Here the cell reacts strongly to a fragment of the body’s own protein. This example follows removal of that cell."
          : "The cell meets another display of the body’s own material. This example shows a mild response. The cell survives.",
    },
    {
      start: 0.792,
      at: 0.952,
      name: absent || strong ? "No exit" : "Back to blood",
      what: absent
        ? "Other blood cells pass. The mint lineage stopped in the cortex."
        : strong
          ? "A scavenger clears the strongly reactive cell. It never enters the returning blood."
          : "The mature T cell crosses a small vessel wall. It can now travel in the circulation.",
    },
  ];
}
