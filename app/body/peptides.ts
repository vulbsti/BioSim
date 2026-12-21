import type { Site, Study } from "./depth";
import { display, type Frame } from "./model";

export function proteinCuts(mixed: boolean, parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "chain",
      name: "Peptide",
      color: "#ffc061",
      trace: "gutPeptides",
      note: "A peptide is a chain of amino acids. The gold and ivory halves are still joined when they arrive. This short example comes from a longer food protein.",
    },
    {
      id: "enzyme",
      name: "Trypsin",
      color: "#63c2ce",
      trace: "protease",
      note: "The pancreas releases an inactive precursor. Activation in the intestine lets trypsin cut proteins. One enzyme can do this repeatedly.",
    },
    {
      id: "lysine",
      name: "Lysine",
      color: "#cc90fc",
      trace: "gutPeptides",
      note: "This long side chain settles into a pocket. Trypsin usually cuts immediately after lysine or arginine. Other enzymes recognize other places.",
    },
    {
      id: "site",
      name: "Active site",
      color: "#77edc6",
      trace: "protease",
      note: "Three residues help break a peptide bond. Serine acts on the chain with help from histidine and aspartate. The steps in between are compressed here.",
    },
    {
      id: "bond",
      name: "Bond",
      color: "#ff5a55",
      trace: "proteinProcessed",
      note: "The red bridge is the bond after lysine. Watch the two ends separate. Splitting a chain changes what can cross the lining. It takes more than one cut to digest a large protein.",
    },
    {
      id: "di",
      name: "Two together",
      color: "#ffebba",
      trace: "proteinReady",
      note: "Two amino acids can stay joined as a dipeptide and enter a lining cell together. Small peptides and free amino acids share the ready pool in this model.",
    },
  ];
  const hit = sites.find((s) => s.id === target);
  return {
    kind: "proteolysis",
    sites,
    parent: parent || "passage",
    target: hit?.id ?? "",
    title: hit?.name ?? "Where will it split?",
    note:
      hit?.note ??
      (mixed
        ? "Look for the purple arm on the food chain. When it fits the blue enzyme, one link breaks. With half the activity, compare the surrounding chains at 24 minutes."
        : "This meal has no protein. Try the mixed meal and move forward a few minutes."),
    scope: "Whole intestine",
    back: parent.startsWith("trypsin-start")
      ? "Back to activation"
      : parent.startsWith("biliary")
        ? "Back to ducts"
        : parent.startsWith("gland")
          ? "Back to gland"
          : parent.startsWith("passage") || !parent
            ? "Back to passage"
            : "Back to intestine",
    metrics: [
      "protease",
      hit?.trace === "proteinProcessed" ? "proteinProcessed" : "gutPeptides",
      "proteinReady",
      "proteinUptake",
    ],
    reading: (f: Frame) =>
      f.gutProtein < 0.0001
        ? "No meal protein in the intestine here."
        : display(f, "longProtein") +
          " g in long chains, " +
          display(f, "gutPeptides") +
          " g in intermediate pieces and " +
          display(f, "proteinReady") +
          " g small enough for uptake. All in the intestinal lumen.",
  };
}
export function proteinMoment(target: string, f: Frame) {
  if (f.gutProtein < 0.0001) return;
  return (
    { chain: 0.16, enzyme: 0.4, lysine: 0.36, site: 0.48, bond: 0.5, di: 0.78 } as Record<string, number>
  )[target];
}
export function proteaseLabel(u: number, f: Frame) {
  return f.gutProtein < 0.0001
    ? "No protein"
    : u < 0.27
      ? "Approach"
      : u < 0.49
        ? "Bound"
        : u < 0.58
          ? "Cleavage"
          : "3 + 2";
}
