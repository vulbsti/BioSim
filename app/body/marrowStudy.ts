import type { Site, Study } from "./depth";
const sites: Site[] = [
  {
    id: "cortex",
    name: "Shell",
    color: "#f1d3ac",
    note: "A dense layer of compact bone protects the softer tissue inside. This is the long middle part of the breastbone. Its head end is on the left.",
  },
  {
    id: "struts",
    name: "Struts",
    color: "#e8bd8d",
    note: "The pale network is spongy bone. Its tiny plates and beams, called trabeculae, support the bone while leaving room for marrow and blood vessels.",
  },
  {
    id: "marrow",
    name: "Red marrow",
    color: "#c44262",
    note: "Cells in the red tissue between the beams form new blood cells. Developing red cells use iron brought in by transferrin to make hemoglobin.",
  },
  {
    id: "supply",
    name: "Arteries",
    color: "#ff7854",
    note: "Arteries bring blood to the marrow. In plasma, the protein transferrin carries iron to the cells that need it.",
  },
  {
    id: "sinus",
    name: "Sinuses",
    color: "#a191e4",
    note: "These broad channels have thin walls. Newly formed blood cells can cross them, enter the blood and leave the bone through veins.",
  },
  {
    id: "fat",
    name: "Fat",
    color: "#ffc464",
    note: "Groups of fat cells share space with the blood-forming tissue. Here they are enlarged to make the mixture easier to see.",
  },
];
export function marrowStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target),
    fromBlood = parent.split("~")[0] === "iron-export";
  return {
    kind: "marrow",
    parent: parent || "inside",
    target: site?.id ?? "",
    sites,
    opening: "Open breastbone",
    back: fromBlood ? "Back to iron export" : "Back to bones",
    title: site?.name ?? "Inside the breastbone",
    note:
      site?.note ??
      (fromBlood
        ? "Iron carried in blood can reach this red marrow. Follow the bright arteries between the bone supports, then select the red tissue that makes blood cells."
        : "Slide the cut along the breastbone. Between the pale beams, red marrow makes new blood cells. Blood brings in supplies and carries new cells away."),
    scope: "Whole circulation",
    metrics: ["heartRate", "output", "content"],
    reading: () =>
      "The outer surface follows a reference sternum. The internal supports and blood supply are illustrated. Pulse timing follows the heart. Marrow output is unknown.",
  };
}
