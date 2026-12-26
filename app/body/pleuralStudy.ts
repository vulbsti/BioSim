import type { Site, Study } from "./depth";

const regions: Site[] = [
  {
    id: "rib",
    name: "Rib",
    color: "#ffddb1",
    note: "A cut across two ribs shows the hard outer bone around a spongy core. Watch the wall lift as you breathe in.",
  },
  {
    id: "wall",
    name: "Muscle",
    color: "#ef826a",
    note: "Muscle runs between adjacent ribs. This enlarged section moves with the chest wall. The ribs and muscle stay outside the pleural space.",
  },
  {
    id: "parietal",
    name: "Wall lining",
    color: "#ffbe91",
    note: "The parietal pleura lines the chest. Follow its gold mark. The lining moves with the ribs above it.",
  },
  {
    id: "film",
    name: "Fluid",
    color: "#8de8ff",
    note: "A thin film of pleural fluid lubricates the two surfaces. They slide across one another while pressure keeps them closely opposed. The film is enlarged here.",
  },
  {
    id: "visceral",
    name: "Lung coat",
    color: "#ffaab9",
    note: "The visceral pleura covers the lung. Follow its pale mark. It moves with the expanding lung and slides against the wall lining.",
  },
  {
    id: "lung",
    name: "Lung",
    color: "#de7085",
    note: "Air spaces expand beneath the covering as the chest opens. The pressure difference across the lung holds it expanded. Air stays on this side of the covering.",
  },
];
export function pleuralStudy(parent: string, key: string): Study {
  const selected = regions.find((s) => s.id === key);
  return {
    kind: "pleura",
    parent: parent || "activity",
    target: selected?.id ?? "",
    sites: regions,
    title: selected
      ? selected.id === "parietal"
        ? "Parietal pleura"
        : selected.id === "visceral"
          ? "Visceral pleura"
          : selected.id === "film"
            ? "Pleural fluid"
            : selected.id === "wall"
              ? "Intercostal muscle"
              : selected.name
      : "How lungs follow the chest",
    note:
      selected?.note ??
      "Ribs above, lung below. Compare the two marks as you breathe in. The layers rise together and slide past each other on a thin film of fluid.",
    scope: "Pleura · enlarged section",
    opening: "Open the rib and lung section",
    back: parent.startsWith("chest-wall") ? "Back to ribs" : "Back to lungs",
    metrics: ["tidal", "breaths", "ventilation"],
    reading: () => "The film and tissue motion are exaggerated. The readings describe both lungs together.",
  };
}
