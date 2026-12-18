import type { Site, Study } from "./depth";

const sites: Site[] = [
  {
    id: "macrophage",
    name: "Macrophage",
    color: "#cb86ac",
    note: "This large immune cell lives between the cords of the red pulp. After recognizing a cell for removal, it wraps its membrane around it. The edges meet, sealing a pocket inside.",
  },
  {
    id: "cell",
    name: "Red cell",
    color: "#f25041",
    note: "In this example the macrophage has recognized a worn red cell. Its membrane and the protein part of hemoglobin are broken down inside the pocket.",
  },
  {
    id: "vesicle",
    name: "Lysosomes",
    color: "#f9b769",
    note: "These small sacs contain digestive enzymes. Their membranes merge with the sealed pocket, bringing the enzymes to the trapped cell.",
  },
  {
    id: "heme",
    name: "Heme",
    color: "#ea9066",
    note: "Each hemoglobin holds four rings called hemes. Follow one, greatly enlarged. A transporter helps move it out of the digestive pocket into the surrounding cell.",
  },
  {
    id: "iron",
    name: "Iron",
    color: "#fbc32e",
    note: "The gold center is an iron atom. An enzyme opens the heme ring and frees the iron. It can be kept inside this cell or exported for use elsewhere.",
  },
];
const moments: Record<string, number> = {
  macrophage: 0.36,
  cell: 0.26,
  vesicle: 0.48,
  heme: 0.8,
  iron: 0.99,
};
export function clearanceLabel(t: number) {
  return t < 0.1
    ? "Meet"
    : t < 0.33
      ? "Wrap"
      : t < 0.5
        ? "Seal"
        : t < 0.66
          ? "Digest"
          : t < 0.813
            ? "Heme out"
            : t < 0.88
              ? "Ring opens"
              : "Free iron";
}
export function clearanceStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "clearance",
    parent: parent || "slit~splenic!!red",
    target: site?.id ?? "",
    sites,
    title: site?.name ?? "Where does the iron go?",
    note:
      site?.note ??
      "A different red cell has been marked for removal. Watch the purple macrophage close around it. Small sacs join the pocket and help release the iron in hemoglobin.",
    scope: "Whole circulation",
    metrics: ["content", "heartRate", "output"],
    back: "Back to crossing",
    replay: {
      name: "Scrub iron recycling",
      start: 0.14,
      span: 12.5,
      label: clearanceLabel,
      moment: site ? moments[site.id] : undefined,
    },
    reading: () =>
      "One illustrated event, with the near side cut away. The heme ring and iron are magnified. A delay at a slit alone cannot tell us which cells will be removed.",
  };
}
