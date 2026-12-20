import type { Study, Site } from "./depth";
import { axonAt } from "./axonSignal";
const parts: Site[] = [
  {
    id: "outer",
    name: "Outer coat",
    color: "#e8a999",
    note: "The epineurium protects the entire nerve. Connective tissue also reaches between bundles, with small vessels carrying blood.",
  },
  {
    id: "bundle",
    name: "Bundle",
    color: "#efd5a0",
    note: "Each smaller cable is a fascicle. Its own sheath, the perineurium, helps regulate what reaches the fibres inside.",
  },
  {
    id: "axon",
    name: "Axon",
    color: "#65f3d7",
    note: "This is one long extension of a sensory neuron. Local currents change the electrical state along it. The color tracks that change.",
  },
  {
    id: "myelin",
    name: "Myelin",
    color: "#f6d986",
    note: "Along this fibre, a series of Schwann cells wrap their membranes around short stretches of axon. These layers limit leakage of current.",
  },
  {
    id: "node",
    name: "Node",
    color: "#ff9161",
    note: "A node of Ranvier is an exposed gap between insulating segments. Here the axon can regenerate an electrical impulse.",
  },
  {
    id: "gates",
    name: "Channels",
    color: "#b5a2ff",
    note: "Voltage-sensitive channels in the exposed membrane admit sodium briefly, then inactivate. The sodium moves across the membrane at each gap.",
  },
];
export function axonStudy(parent: string, target: string): Study {
  const valid = parent.startsWith("nerves~") ? parent : "nerves~body";
  const variant = valid.split("~")[3] ?? "left";
  const blocked = variant.endsWith("-held"),
    side = variant.startsWith("right") ? "right" : "left";
  const site = parts.find((p) => p.id === target);
  return {
    kind: "axon",
    parent: valid,
    target: site?.id ?? "",
    sites: parts,
    blocked,
    scope: "Enlarged sample",
    back: "Back to nerves",
    metrics: ["brainFlow"],
    opening: "Open nerve layers",
    title: site?.name ?? "Inside a nerve",
    note:
      site?.note ??
      "Open the " +
        side +
        " tibial nerve. A touch travels in just one of these fibres. Look closer to see why the gaps in its insulation matter.",
    reading: () =>
      blocked
        ? "The middle node is inactive. Return to the body to see how far the touch went."
        : "Representative fibre. Gaps and channels enlarged, distances shortened. Green marks a change in voltage.",
    replay: { name: "Scrub nerve impulse", span: 10.4, start: 0.515, label: (t) => axonAt(t, blocked).label },
  };
}
