import type { Study, Site } from "./depth";
import parts from "./nerveDirectory.json";
import { exampleFor } from "./nerveFunctions";
import { legPart, soleSignal, type Foot } from "./plantarSignal";

export const nerveGroups = {
  central: "Brain and cord",
  head: "Head and neck",
  arm: "Shoulder to hand",
  trunk: "Trunk and roots",
  leg: "Pelvis to foot",
};
export const wires: Record<string, { group: string; side: string; label: string }> = parts;
export const nerveSites: Site[] = [
  {
    id: "brain",
    name: "Brain",
    note: "Sensory areas of the brain combine signals from across the body. Follow a fingertip signal to see where it arrives.",
    color: "#f2a6ab",
  },
  {
    id: "cord",
    name: "Spinal cord",
    note: "The spinal cord routes signals up and down and can also organize a reflex locally. The roots below its tapered end continue down the spinal canal.",
    color: "#e5c7fb",
  },
  {
    id: "crossing",
    name: "Medulla",
    note: "In the lower brainstem, a first relay receives touch from the foot. The fibre of the next cell curves across the midline. The crossing is illustrated.",
    color: "#9cebef",
  },
  {
    id: "relay",
    name: "Thalamus",
    note: "A group of cells within the thalamus on the opposite side receives this signal. A third neuron carries it toward the surface.",
    color: "#d7a6fb",
  },
  {
    id: "cortex",
    name: "Foot area of touch cortex",
    note: "The foot region sits near the midline in the sensory cortex, on the side opposite the foot. This patch shows roughly where. Try the fingertip to compare.",
    color: "#ff9c88",
  },
  ...Object.entries(wires).map(([id, p]) => ({
    id,
    name: p.side
      ? p.side[0].toUpperCase() + p.side.slice(1) + " " + p.label[0].toLowerCase() + p.label.slice(1)
      : p.label,
    color: "#ffd181",
    note: exampleFor(id),
  })),
];
export function nerveStudy(parent: string, target: string, sample?: string): Study {
  const site = nerveSites.find((p) => p.id === target);
  const foot: Foot = sample?.startsWith("right") ? "right" : "left";
  const held = !!sample?.endsWith("-held");
  const carrying = site && legPart(target) >= 0 && wires[target]?.side === foot;
  return {
    kind: "nerves",
    parent: parent || "body",
    target: site?.id ?? "",
    sites: nerveSites,
    foot,
    blocked: held,
    scope: "Slowed illustration",
    back: parent.startsWith("touch") ? "Back to finger" : "Back to Body",
    metrics: ["brainFlow"],
    title: site?.name ?? "Nerves",
    note:
      site?.note ??
      (held
        ? "The touch still starts in the " +
          foot +
          " big toe. A break in conduction stops it in the calf. Restore the signal to see where it goes."
        : "Follow a touch from the " +
          foot +
          " big toe to the other side of the brain. Find where it crosses. Pick any nerve to see what it does."),
    reading: () =>
      carrying
        ? "One fibre of this bundle carries the touch. The other branches serve different places."
        : "Nerves enlarged. The atlas fit is approximate. Paths from the pelvis through the brain are illustrated.",
    replay: { name: "Toe signal", span: 15, start: 0.976, label: (t) => soleSignal(t, foot, held).where },
  };
}
