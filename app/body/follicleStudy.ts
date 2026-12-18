import type { Study, Site } from "./depth";
import { thyroidStudy } from "./thyroidStudy";
import type { ThyroidCase } from "../simulation/thyroid";
const sites: Site[] = [
  {
    id: "colloid",
    name: "Colloid",
    color: "#ffbe60",
    note: "The amber store contains thyroglobulin. Thyroid hormones form as part of this large protein. They still need to be freed before entering blood.",
  },
  {
    id: "lining",
    name: "Lining",
    color: "#d87d73",
    note: "A single layer of cells wraps the pool. Each has a storage-facing side and a blood-facing side. The dark centres in the section are nuclei.",
  },
  {
    id: "apical",
    name: "Inner edge",
    color: "#efb45e",
    note: "Tiny projections extend into the store. Cells take protein back across this surface. Inside the cell, enzymes cut it apart to free the hormones.",
  },
  {
    id: "cell",
    name: "One cell",
    color: "#f39c6a",
    note: "This cell faces both the amber store and the capillary below it. The two sides have different tasks. Open the wall and choose Cell edge to see them together.",
  },
  {
    id: "basal",
    name: "Outer edge",
    color: "#b7a0ff",
    note: "The blood-facing side receives the pituitary signal TSH. Violet shows that signal. Here T4 can enter the fluid beside the capillary.",
  },
  {
    id: "vessel",
    name: "Capillary",
    color: "#be5a5f",
    note: "Tiny vessels bring TSH to the outside of the follicle and carry hormone away in plasma. The gold tint along the inner side represents relative release.",
  },
  {
    id: "red",
    name: "Red cells",
    color: "#f76969",
    note: "The red cells show the direction of flow. Most circulating T4 travels attached to proteins in plasma, the liquid around the cells.",
  },
];
export function follicleStudy(parent: string, target: string, mode: ThyroidCase): Study {
  const site = sites.find((x) => x.id === target);
  return {
    ...thyroidStudy(parent, "", mode),
    kind: "follicle",
    opening: "Open thyroid follicle",
    back: "Back to gland",
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "A store surrounded by cells",
    note:
      site?.note ??
      "Cells take protein from the amber centre, free thyroid hormones and release them toward the vessels outside. Compare the violet TSH signal with the gold release tint.",
    scope: "Representative follicle · about 95 µm",
    reading: () =>
      "One enlarged follicle. Violet follows the pituitary signal. Gold at the vessel tracks release. The red cells illustrate flow on a different time scale. Tissue shape and the amount stored are held fixed.",
  };
}
