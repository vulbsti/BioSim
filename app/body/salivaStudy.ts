import type { Site, Study } from "./depth";

const sites: (Site & { at: number; title: string })[] = [
  {
    id: "acinus",
    name: "Acinus",
    title: "Saliva makers",
    at: 0.21,
    color: "#ef8680",
    note: "The cluster on the left is an acinus. Its cells secrete water and dissolved salts into the small opening in the centre. That opening leads into a duct.",
  },
  {
    id: "granules",
    name: "Granules",
    title: "Enzyme release",
    at: 0.31,
    color: "#ffc779",
    note: "The gold pockets contain proteins including amylase. A pocket fuses with the edge facing the central space and releases its contents into saliva.",
  },
  {
    id: "fluid",
    name: "Saliva",
    title: "A wet path to the teeth",
    at: 0.59,
    color: "#98e1ff",
    note: "The central space runs into a narrow duct. Follow the bright band through the liquid. The gland contributes watery saliva to the bite alongside secretions from other glands.",
  },
  {
    id: "duct",
    name: "Duct",
    title: "A change in salts",
    at: 0.455,
    color: "#f5b8a0",
    note: "In the wider section the striped cells take up sodium and chloride and add potassium and bicarbonate. Water passes through with the salivary proteins.",
  },
  {
    id: "blood",
    name: "Blood",
    title: "Capillaries outside",
    at: 0.147,
    color: "#e35c6d",
    note: "Small blood vessels supply the tissue around the acinus and duct. Water and salts move across the gland lining to form saliva. Blood cells stay in the vessels.",
  },
];
export const salivaSteps = [
  {
    start: 0,
    at: 0.082,
    name: "Begin chewing",
    what: "Chewing stimulates the salivary glands. Locate the secretory cluster at the left.",
  },
  {
    start: 0.145,
    at: 0.214,
    name: "Fill the centre",
    what: "Water and salts enter the opening between the cells. Watch the liquid rise along their inner edges.",
  },
  {
    start: 0.255,
    at: 0.316,
    name: "Release proteins",
    what: "Gold granules empty at the wet edge. They carry proteins including the enzyme amylase.",
  },
  {
    start: 0.38,
    at: 0.452,
    name: "Change the salts",
    what: "The narrow passage leads to a wider duct. Its striped cells change the salt mixture as saliva flows through.",
  },
  {
    start: 0.53,
    at: 0.607,
    name: "Reach the cheek",
    what: "The duct connects to a larger one. Return to the cheek and follow it to the upper back teeth.",
  },
  {
    start: 0.76,
    at: 0.847,
    name: "Gather the bite",
    what: "The tongue gathers moistened food. The flow highlight recedes at the end of this example.",
  },
];
export function salivaStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "salivary",
    parent: parent.startsWith("chew") ? parent : "chew~body~saliva",
    title: site?.title ?? "Where saliva begins",
    note:
      site?.note ??
      "Open a cluster of cells in the parotid gland beside the ear. Watch the centre fill, then follow a wash of saliva into the striped duct on the right.",
    scope: "Left parotid · enlarged",
    sites,
    target: site?.id ?? "",
    back: "Back to chewing",
    opening: "Open a salivary gland",
    metrics: ["stomach", "emptying"],
    replay: {
      name: "Scrub salivary release",
      span: 14,
      start: 0.31,
      label: (t) =>
        t < 0.145
          ? "Chew"
          : t < 0.255
            ? "Fill"
            : t < 0.38
              ? "Release"
              : t < 0.53
                ? "Duct"
                : t < 0.76
                  ? "Moisten"
                  : "Gather",
      moment: site?.at,
    },
    reading: () =>
      "One chew. Scale and sequence are compressed. Secretion and duct transport overlap. The bright band shows direction. Its speed is illustrative.",
  };
}
