import type { Site, Study } from "./depth";

const pulpSites: Site[] = [
  {
    id: "capsule",
    name: "Capsule",
    color: "#edbea7",
    note: "A fibrous covering surrounds the spleen. Bands of the same supporting tissue run inward and help carry larger blood vessels.",
  },
  {
    id: "artery",
    name: "Arteries",
    color: "#ff7957",
    trace: "heartRate",
    note: "Blood arrives at the hilum, the notch on the inner side. Follow the pulses along the small arteries. Immune cells gather around their branches.",
  },
  {
    id: "white",
    name: "White pulp",
    color: "#edbbbc",
    note: "Pale islands of immune tissue surround small arteries. Here, groups of lymphocytes can respond to material carried in the blood.",
  },
  {
    id: "red",
    name: "Red pulp",
    color: "#ee4d6d",
    note: "Most of this cut surface is red pulp. Blood flows through soft cords of cells. To get back into a collecting channel, red cells must squeeze through gaps in its wall.",
  },
  {
    id: "vein",
    name: "Veins",
    color: "#ae9beb",
    note: "Red cells that make it through the wall enter wide channels called sinuses. These empty into veins. Blood in the splenic vein travels on toward the liver.",
  },
];
export function splenicStudy(parent: string, target: string): Study {
  const site = pulpSites.find((s) => s.id === target);
  return {
    kind: "splenic",
    parent,
    target: site?.id ?? "",
    sites: pulpSites,
    title: site?.name ?? "Inside the spleen",
    note:
      site?.note ??
      "Drag the cut across the spleen. Pale islands cluster around arteries. The deeper red tissue filters passing blood before it returns through the veins.",
    scope: "Whole circulation",
    metrics: ["heartRate", "output", "content"],
    opening: "Open spleen",
    back: "Back to spleen",
    reading: () =>
      "Cut from the reference surface. Internal branching, tissue scale and movement are illustrative. Pulse timing follows the heart. There is no separate estimate of splenic flow.",
  };
}
