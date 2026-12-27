import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";

export const captureMoments: Moment[] = [
  {
    start: 0,
    at: 0.025,
    name: "Approach",
    what: "Look above the membrane. Teal insulin reaches the two arms of a receptor.",
  },
  {
    start: 0.15,
    at: 0.21,
    name: "Bind",
    what: "Insulin binds outside. The receptor can now send a signal through its tails inside the cell.",
  },
  {
    start: 0.27,
    at: 0.475,
    name: "Fold in",
    what: "A gold coat forms on the cell side. Choose See coat for an outside view. The surface bends inward with the receptor still in it.",
  },
  {
    start: 0.555,
    at: 0.637,
    name: "Narrow",
    what: "The neck is still open. Fluid around insulin is still connected to the outside.",
  },
  {
    start: 0.66,
    at: 0.736,
    name: "Pinch off",
    what: "The opening seals. A small sac carries insulin on its inner wall, with the coat on the outside.",
  },
  {
    start: 0.81,
    at: 0.974,
    name: "Uncoat",
    what: "The coat comes apart. The sac can join a sorting compartment where insulin can separate from the receptor.",
  },
];
export function captureStudy(parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "insulin",
      name: "Insulin",
      trace: "liverIn",
      color: "#38ebcf",
      note: "The bright teal folds show insulin approaching and binding a receptor. Dimmer copies outside reflect how much insulin arrives. The four bound copies illustrate a laboratory structure.",
    },
    {
      id: "receptor",
      name: "Receptor",
      trace: "removedInsulin",
      color: "#fd826e",
      note: "Two arms project into the fluid. The tails stay on the cell side, even after the surface forms a sac. The receptor can be reused after sorting.",
    },
    {
      id: "coat",
      name: "Clathrin",
      trace: "removedInsulin",
      color: "#ffc362",
      note: "This gold protein lattice helps shape the inward pocket. Try Fold in, then Uncoat to see the same patch with and without its coat.",
    },
    {
      id: "vesicle",
      name: "Vesicle",
      trace: "removedInsulin",
      color: "#8ad3ea",
      note: "The middle patch of membrane closes into a small sac. Insulin is carried inside, still separated from the cell fluid by a double layer of lipids.",
    },
    {
      id: "membrane",
      name: "Cell surface",
      trace: "liverInsulin",
      color: "#a2b2de",
      note: "Look at the cut edge. Two rows of round heads face water. Their tails face each other. The cell surface seals behind the departing sac.",
    },
    {
      id: "cytoplasm",
      name: "Cytoplasm",
      color: "#b197bb",
      note: "In the cutaway, look below the cell surface. Proteins and larger complexes share the space around the new sac. The red receptor’s tails face this side. Bound insulin stays on the other side of the membrane.",
    },
  ];
  const site = sites.find((x) => x.id === target);
  return {
    kind: "insulin-capture",
    parent: parent || "sinusoids~body~tissue",
    back: parent.startsWith("sinusoid-wall") ? "Back to channel" : "Back to lobule",
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "How the liver takes in insulin",
    note:
      site?.note ??
      "Follow the red receptor as the cell draws it inside. Insulin stays on the fluid side of the membrane. Later the liver can break it down.",
    scope: "Whole liver · insulin",
    metrics: ["liverIn", "liverInsulin", "removedInsulin"],
    reading: (f) =>
      "Blood enters at " +
      display(f, "liverIn") +
      "× resting insulin and leaves at " +
      display(f, "liverInsulin") +
      "×. " +
      (f.insulinBalance ? "The liver removed " + display(f, "removedInsulin") + "% of inflow. " : "") +
      "One uptake event is illustrated. Size, timing and binding are simplified.",
    replay: {
      name: "Scrub insulin capture",
      span: 13,
      start: 0.51,
      label: (t) =>
        captureMoments.reduce((name, m) => (t >= m.start ? m.name : name), captureMoments[0].name),
    },
  };
}
