import type { Site, Study } from "./depth";
const sites: Site[] = [
  {
    id: "protein",
    name: "AQP2",
    color: "#61d1ba",
    note: "Aquaporin-2 sits in the side of the cell facing the duct. Four protein units sit together. Each has its own water pore. Look down from the duct to see all four.",
  },
  {
    id: "water",
    name: "Water",
    color: "#7cdaf9",
    note: "The gold molecule is one tagged water molecule. Water files through the narrow passage. Individual molecules can move either way. The gradient biases the overall transfer.",
  },
  {
    id: "filter",
    name: "Filter",
    color: "#f79265",
    note: "The four orange groups mark the narrowest part. Size and local chemistry allow water through while keeping ordinary dissolved ions out.",
  },
  {
    id: "npa",
    name: "Middle",
    color: "#c897ff",
    note: "Two asparagine groups point into the passage. As water passes, its orientation changes. The purple markers sit on the two NPA motifs in each pore.",
  },
  {
    id: "lipids",
    name: "Membrane",
    color: "#da877b",
    note: "The two layers of fat-like molecules surround the proteins. ADH changes how many channels reach this surface. This view follows one already here.",
  },
];
export function poreStudy(parent: string, target: string, flat: boolean): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "pore",
    sites,
    target: site?.id ?? "",
    parent: parent || "collecting",
    back: parent.startsWith("water-crossing~")
      ? "Back to water"
      : parent.startsWith("v2")
        ? "Back to delivery"
        : "Back to duct",
    title: site?.name ?? "Through a water pore",
    noGradient: flat,
    opening: "Open the water pore",
    scope: "One water channel",
    metrics: ["adh", "urine"],
    note:
      site?.note ??
      (flat
        ? "Water still moves in both directions. With the osmotic pull balanced, neither direction wins overall. Compare the same moment with a gradient."
        : "Duct fluid is above the membrane. The cell is below it. Follow the gold water molecule between the orange groups and through the middle."),
    replay: {
      name: "Water passage",
      span: 8.5,
      start: 0.46,
      label: (t) =>
        flat
          ? "No net flow"
          : t < 0.28
            ? "From duct"
            : t < 0.44
              ? "Filter"
              : t < 0.65
                ? "In single file"
                : "Into cell",
    },
    reading: () =>
      "One illustrative crossing in a channel already at the surface. Changing the local gradient leaves the body experiment unchanged.",
  };
}
