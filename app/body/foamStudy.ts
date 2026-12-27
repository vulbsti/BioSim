import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";

export const foamSteps: Moment[] = [
  {
    start: 0,
    at: 0.06,
    name: "Held in the wall",
    what: "A golden LDL particle is held in the mesh below the artery lining. The passing red cells stay above.",
  },
  {
    start: 0.155,
    at: 0.23,
    name: "At the cell",
    what: "The teal immune cell can take up modified LDL. Follow one enlarged particle as it binds to the cell.",
  },
  {
    start: 0.295,
    at: 0.36,
    name: "A pocket forms",
    what: "The cell surface folds inward around the particle. The rim of the pocket draws together.",
  },
  {
    start: 0.418,
    at: 0.5,
    name: "Inside a bubble",
    what: "The pocket separates from the surface. A membrane surrounds the cargo as it travels into the cell.",
  },
  {
    start: 0.574,
    at: 0.66,
    name: "Breakdown",
    what: "The cargo reaches a lysosome. Enzymes release cholesterol from the particle’s stored fats.",
  },
  {
    start: 0.756,
    at: 0.945,
    name: "Store lipid",
    what: "As the cell keeps storing lipid, gold droplets grow. Many droplets give a foam cell its name.",
  },
];
const parts: Site[] = [
  {
    id: "lining",
    name: "Lining",
    color: "#f19a8f",
    note: "Flat endothelial cells line the blood passage. Some LDL can cross this layer and stay in the tissue underneath.",
  },
  {
    id: "matrix",
    name: "Mesh",
    color: "#d999ac",
    note: "The artery wall contains supporting fibers and molecules called proteoglycans. These molecules can hold LDL in the wall.",
  },
  {
    id: "ldl",
    name: "LDL",
    color: "#ffd162",
    note: "A lipoprotein carries cholesterol and other fats. The large gold particle starts beneath the lining. We follow one example of its uptake after modification.",
  },
  {
    id: "macrophage",
    name: "Macrophage",
    color: "#71c5be",
    note: "This immune cell collects material in tissue. Move the slider to open its surface. A macrophage filled with lipid droplets is called a foam cell.",
  },
  {
    id: "sac",
    name: "Vesicle",
    color: "#b1eee8",
    note: "The cell folds part of its membrane around material and seals it into a tiny compartment. Show the step to find the vesicle on its way inward.",
  },
  {
    id: "lysosome",
    name: "Lysosome",
    color: "#ef8f85",
    note: "Enzymes here break down the cargo. Released cholesterol can leave this compartment. The cell can use it, export it or store it again.",
  },
  {
    id: "stores",
    name: "Droplets",
    color: "#ffc549",
    note: "The gold droplets store fat inside the cell. When uptake outpaces removal, droplets can accumulate. Other cells in the wall can also become foam cells.",
  },
  {
    id: "nucleus",
    name: "Nucleus",
    color: "#b994dc",
    note: "The large folded purple structure holds the cell’s DNA. Droplets collect around it in the cytoplasm.",
  },
  {
    id: "red",
    name: "Blood",
    color: "#e5484c",
    note: "The red cells on this side of the lining mark the blood passage. Their motion is an orientation cue during this local replay.",
  },
];
export function foamStudy(parent: string, target: string): Study {
  const site = parts.find((p) => p.id === target);
  const fromBend = parent.startsWith("coronary-slice~");
  return {
    kind: "foam-cell",
    parent: fromBend || parent.startsWith("artery-pair") ? parent : "artery-pair",
    target: site?.id ?? "",
    sites: parts,
    title: site?.name ?? "How does a foam cell form?",
    scope: "Artery wall · enlarged example",
    note:
      site?.note ??
      "A particle has lodged just below the lining. Watch an immune cell take it in. Open the cell to see what happens to the cargo.",
    metrics: ["heartRate", "output"],
    opening: "Open the macrophage",
    back: fromBend ? "Back to branch" : "Back to comparison",
    reading: () =>
      "One possible pathway in the artery wall. Sizes and timing are illustrative. We can’t see individual cells from an LDL test or this example scan.",
    replay: {
      name: "Follow LDL in the wall",
      start: 0.06,
      span: 21,
      moment: (
        { ldl: 0.23, macrophage: 0.36, sac: 0.5, lysosome: 0.66, stores: 0.945 } as Record<
          string,
          number | undefined
        >
      )[target],
      label: (t) => foamSteps.filter((s) => s.start <= t).at(-1)!.name,
    },
  };
}
