import { passLabel } from "./redCell";
import type { Site, Study } from "./depth";

const sites: Site[] = [
  {
    id: "cell",
    name: "Red cell",
    color: "#fb513b",
    note: "The red cell has a dimple on each face and excess membrane for its volume. It can fold and stretch into two bulges joined by a narrow waist.",
  },
  {
    id: "wall",
    name: "Slit",
    color: "#f1b474",
    note: "Two long lining cells leave a gap. Supporting bands run across them. Here the opening is just 1.2 µm high. An incoming disc spans nearly 8 µm.",
  },
  {
    id: "cord",
    name: "Cord",
    color: "#bd79a0",
    note: "Blood arrives here among a mesh of fibres and cells. A red cell held back in this tissue can meet a scavenging cell called a macrophage.",
  },
  {
    id: "sinus",
    name: "Sinus",
    color: "#82a6db",
    note: "This is the inside of a collecting channel. A red cell reaching this side can recover its shape and rejoin blood flowing toward a vein.",
  },
];
export function slitStudy(parent: string, target: string, held: boolean): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "slit",
    parent: parent || "splenic~~red",
    target: site?.id ?? "",
    sites,
    held,
    title: site?.name ?? (held ? "Held in the red pulp" : "How does a red cell fit?"),
    note:
      site?.note ??
      (held
        ? "The same opening, a less flexible cell. Its leading edge enters, but the rest stays behind. Compare both cells partway through the replay."
        : "Follow the bright disc from the loose tissue on the left through the narrow slit. Watch it recover its shape in the channel on the right."),
    scope: "Whole circulation",
    metrics: ["heartRate", "output", "content"],
    back: "Back to section",
    replay: { name: "Scrub red cell crossing", start: 0.39, span: 6.8, label: (t) => passLabel(t, held) },
    reading: () =>
      "Slow illustration of one crossing. The two cell behaviors are examples. Neither blood counts nor ferritin specify how flexible an individual cell is.",
  };
}
