import type { Site, Study } from "./depth";

const sites: (Site & { at: number })[] = [
  {
    id: "cell",
    name: "New cell",
    color: "#ff674f",
    at: 0.33,
    note: "This developing red cell is an erythroblast. It uses iron to make hemoglobin, the protein that carries oxygen. Watch its cytoplasm grow redder.",
  },
  {
    id: "nucleus",
    name: "Nucleus",
    color: "#9466cc",
    at: 0.46,
    note: "The DNA packs tightly into a small nucleus. A thin envelope of cell membrane goes with it as it separates from the new cell.",
  },
  {
    id: "nurse",
    name: "Macrophage",
    color: "#67baa8",
    at: 0.6,
    note: "The large supporting cell at the center of this group helps red cells develop. Watch it collect the discarded nucleus in a pocket for disposal.",
  },
  {
    id: "island",
    name: "Neighbors",
    color: "#d484aa",
    at: 0.085,
    note: "These other red cell precursors cluster around the macrophage. Together they form an erythroblastic island. Large purple nuclei mark earlier stages.",
  },
  {
    id: "sinus",
    name: "Sinus",
    color: "#8171bc",
    at: 0.77,
    note: "A thin layer of cells separates marrow from blood. The young red cell crosses through a temporary opening and joins the flow.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#c62431",
    at: 1,
    note: "Circulating red cells are thinner in the middle. The new cell will gradually lose excess membrane and its remaining internal machinery as it matures.",
  },
];
export function islandStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "island",
    parent: parent || "marrow~inside~marrow",
    target: site?.id ?? "",
    sites,
    title: site?.name ?? "How a red cell is born",
    note:
      site?.note ??
      "Follow the bright cell beside the green macrophage. Its nucleus goes left. The rest slips into the blood on the right.",
    scope: "Whole circulation",
    metrics: ["content", "heartRate", "output"],
    back: "Back to marrow",
    replay: {
      name: "Scrub red cell formation",
      span: 15,
      start: 0.22,
      moment: site?.at,
      label: (t) =>
        t < 0.14
          ? "Precursor"
          : t < 0.34
            ? "Hemoglobin"
            : t < 0.52
              ? "Separation"
              : t < 0.68
                ? "Reticulocyte"
                : t < 0.87
                  ? "Crossing"
                  : "Maturing",
    },
    reading: () =>
      "Several days are compressed into one cutaway. Cell divisions are omitted. Maturation continues in blood. This example does not change the experiment’s hemoglobin.",
  };
}
