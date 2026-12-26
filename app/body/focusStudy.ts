import { coneAt, inGap, onStripe } from "../simulation/coneLight";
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

const fundusSites: Site[] = [
  {
    id: "fovea",
    name: "Fovea",
    color: "#ffe791",
    note: "The pit at the middle of the macula is packed with cones. The gold light falls here. Choose Focus and watch its footprint shrink. The spot is enlarged so you can see it.",
  },
  {
    id: "disc",
    name: "Optic disc",
    color: "#fec998",
    note: "The nerve fibres leave the eye here. No rods or cones collect light at this exit. This is the natural blind spot.",
  },
  {
    id: "arteries",
    name: "Arteries",
    color: "#f9755a",
    note: "The central retinal artery enters at the disc. Its branches carry blood out to the inner retina. The largest vessels arch around the centre of the image.",
  },
  {
    id: "veins",
    name: "Veins",
    color: "#bc4b62",
    note: "Darker branches bring blood back toward the disc. Follow the highlights toward the central retinal vein, where they leave the eye.",
  },
  {
    id: "retina",
    name: "Retina",
    color: "#f59e69",
    note: "Light reaches the cells behind these surface vessels. At the centre of the darker patch, the fovea has a clear path. The choroid underneath supplies the outer retina.",
  },
];
export function fundusStudy(parent: string, target: string): Study {
  const area = fundusSites.find((k) => k.id === target);
  return {
    kind: "fundus",
    parent: parent.startsWith("focus~") ? parent : "focus~eyes~retina",
    target: area?.id ?? "",
    sites: fundusSites,
    title: area?.name ?? "Where does light land?",
    note:
      area?.note ??
      "Look toward the back of the right eye. Drag the lens slider. The gold spot changes on the retina. The pale circle on your left is where the optic nerve leaves.",
    back: "Back to eye",
    scope: "Right eye · looking at the retina",
    metrics: ["brainFlow"],
    reading: () => "",
  };
}

const bands: Site[] = [
  {
    id: onStripe.id,
    name: "On stripe",
    color: "#ffce75",
    note: "This cone lies under the right stripe. Focus the lens, then move the target. Watch light spread to its neighbours.",
  },
  {
    id: inGap.id,
    name: "In gap",
    color: "#a697d9",
    note: "This cone sits between the two bright stripes. When the lens is matched to the target, the stripes miss this cone.",
  },
];
export function coneStudy(parent: string, target: string): Study {
  const cone = coneAt(target),
    sample = bands.find((s) => s.id === target);
  return {
    kind: "cones",
    parent: parent.startsWith("fundus~") ? parent : "fundus~focus!eyes!retina~fovea",
    target: cone?.id ?? "",
    sites: bands,
    metrics: ["brainFlow"],
    back: "Back to retina",
    opening: "Turn the cone mosaic",
    title: cone ? "Cone " + (cone.i + 1) : "Can you see two stripes?",
    scope: "Fovea · cone cells",
    note:
      sample?.note ??
      (cone
        ? "Gold shows how much light enters this cone. Turn the view to see its long outer segment, where light is detected. Tap the same cone again to see the whole patch."
        : "Two bright stripes fall across these cones. Choose Focus and then Soften. Watch the dark gap fill with light. Tap any cone to measure it."),
    reading: () => "",
  };
}
