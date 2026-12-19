import type { Site, Study } from "./depth";
const layers: Site[] = [
  {
    id: "cornea",
    name: "Cornea",
    color: "#a8e7f9",
    note: "The clear curved front surface does much of the bending. Its shape stays fixed here as the lens adjusts.",
  },
  {
    id: "iris",
    name: "Iris",
    color: "#65d2b3",
    note: "Only rays passing through the pupil continue to the lens. Return to Pupils to change the aperture with light, then inspect this eye again.",
  },
  {
    id: "lens",
    name: "Lens",
    color: "#cfebeb",
    note: "The flexible lens changes curvature. More curvature bends rays more strongly. Try moving the target while leaving the lens at its previous setting.",
  },
  {
    id: "ciliary",
    name: "Ciliary ring",
    color: "#d18b71",
    note: "Fibres suspend the lens from this ring. When the muscle contracts the pull slackens and the lens rounds up, adding focusing power for a near object.",
  },
  {
    id: "retina",
    name: "Retina",
    color: "#fba456",
    note: "The retina lines the back of the eye. In focus, rays from a single point meet at a tiny spot here. When the crossing lies in front or behind, that point spreads out.",
  },
  {
    id: "shell",
    name: "Outer wall",
    color: "#efd6c4",
    note: "The sclera protects the eye. A darker layer rich in blood vessels, the choroid, sits between this outer coat and the light-sensitive retina.",
  },
  {
    id: "nerve",
    name: "Optic nerve",
    color: "#f6c967",
    note: "Nerve fibres gather at the optic disc to leave the eye. Return to the pupils and open Circuit to follow a light signal back to the brain.",
  },
];
export function focusStudy(parent: string, target: string): Study {
  const cortex = parent.startsWith("surface~");
  const s = layers.find((l) => l.id === target);
  return {
    kind: "focus",
    parent: cortex || parent.startsWith("eyes") ? parent : "eyes",
    target: s?.id ?? "",
    sites: layers,
    metrics: ["brainFlow"],
    back: cortex ? "Back to brain" : "Back to pupils",
    opening: "Open the eye wall",
    scope: "Right eye · optical section",
    title: s?.name ?? "Where does light meet?",
    note:
      s?.note ??
      "The gold bundle comes from one point on a target. Drag the lens control until it meets on the retina. Switch the target between near and far to see why focus needs to change.",
    reading: () => "",
  };
}
