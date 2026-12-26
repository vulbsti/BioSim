import type { Study, Site } from "./depth";
import { recruitment, sampleAtSite } from "./recruitment";
import { display } from "./model";

const sites: Site[] = [
  {
    id: "insulin",
    name: "Insulin",
    trace: "insulin",
    color: "#28ffcf",
    note: "The small teal proteins bind to the outside of the receptor. Insulin sends a signal across the membrane while staying outside. Four binding sites are illustrated.",
  },
  {
    id: "receptor",
    name: "Receptor",
    trace: "action",
    color: "#ff825e",
    note: "When insulin binds, the inner ends of this protein activate each other. A series of signals inside the muscle cell helps move vesicles to the surface.",
  },
  {
    id: "signal",
    name: "Cell signal",
    trace: "action",
    color: "#73b9ff",
    note: "Insulin stays outside. Inside, blue Akt acts on pink TBC1D4. This lets green Rab help the sac of glucose carriers reach the surface. Use the arrows to pause at each step.",
  },
  {
    id: "vesicle",
    name: "Vesicle",
    trace: "action",
    color: "#74bacf",
    note: "This tiny bag carries glucose transporters in its own wall. Watch its membrane merge with the cell surface. The purple transporters stay embedded throughout.",
  },
  {
    id: "membrane",
    name: "Membrane",
    trace: "action",
    color: "#8292bd",
    note: "Above this double layer of lipids is the fluid around the muscle fibre. Below is the cell interior. Glucose needs a transport protein to cross.",
  },
  {
    id: "carrier",
    name: "GLUT4",
    trace: "action",
    color: "#bf91ff",
    note: "Each purple protein carries glucose across the membrane by changing shape. Here you see one recorded shape. Switch sensitivity to compare how many carriers arrive.",
  },
  {
    id: "glucose",
    name: "Glucose",
    trace: "mealMuscle",
    color: "#ffbe43",
    note: "Pick a gold ring to follow it. Where a purple GLUT4 carrier arrives, glucose can cross. Compare the same ten examples at both sensitivities. One dimmer carrier on the left shows background uptake.",
  },
];
export const muscleLayers: Site[] = [
  {
    id: "matrix",
    name: "Outside the cell",
    trace: "insulin",
    note: "The blue-green mesh sits in the fluid outside the muscle fibre. Teal insulin binds to a receptor on this side. It stays outside while the receptor passes the signal inward.",
  },
  {
    id: "actin",
    name: "Actin",
    trace: "action",
    note: "Just inside the membrane, red filaments form a supporting network. Rearrangement of this network can help transport vesicles reach the surface. The illustrated strands show its location.",
  },
  {
    id: "glycogen",
    name: "Glycogen",
    trace: "mealMuscle",
    note: "Inside the muscle cell, chains of glucose form granules. Gold tips represent stores from this meal. Change meal time to see them grow. The delivery slider replays a single event at that instant.",
  },
];
export const relaySites: Site[] = [
  {
    id: "akt",
    name: "Akt2",
    trace: "action",
    color: "#73b9ff",
    note: "The receptor starts a sequence that activates Akt inside the cell. This blue protein modifies TBC1D4. The illustration skips the intermediate steps and shows the kinase domain.",
  },
  {
    id: "tbc",
    name: "TBC1D4",
    trace: "action",
    color: "#ed739e",
    note: "This protein normally helps turn Rab off. Akt modifies TBC1D4 and eases that restraint. The pink fragment moving away illustrates the change in control.",
  },
  {
    id: "rab",
    name: "Rab8A",
    trace: "action",
    color: "#b9e26e",
    note: "Active Rab proteins help a vesicle reach the surface. Follow this green example on the outside of the sac as it brings purple GLUT4 carriers up to the membrane.",
  },
];
export function uptakeStudy(parent: string, target: string): Study {
  const sample = sampleAtSite(target);
  const layer = muscleLayers.find((s) => s.id === target);
  const relay = relaySites.find((s) => s.id === target);
  const site = relay ?? layer ?? sites.find((s) => s.id === target);
  return {
    kind: "uptake",
    parent: parent.split("~")[0] === "reserve" ? parent : "reserve",
    sites,
    targetGroup: sample ? "glucose" : layer ? "membrane" : relay ? "signal" : undefined,
    target: sample?.id ?? site?.id ?? "",
    title: sample?.name ?? site?.name ?? "How does sugar get in?",
    note: sample
      ? "Drag Delivery to see whether this ring enters the cell. A purple GLUT4 carrier can move glucose across by changing shape. Its recorded shape fades to reveal the passage. These ten examples illustrate access, not a measured fraction."
      : (site?.note ??
        "Insulin binds on the left. Inside, a signal lets a small sac rise and add purple transporters to the surface. Watch the gold glucose rings cross."),
    scope: "Blood and all skeletal muscles",
    back: "Back to storage",
    metrics: ["action", "insulin", "mealMuscle"],
    reading(f) {
      const state = recruitment(f, 0);
      if (sample) {
        if (!state.sugar)
          return "The extra rings appear when meal glucose reaches muscle and its glycogen store is growing. Background transport continues.";
        return sample.index < state.recruited
          ? "A transporter arrives here. Follow this ring through the surface near the end of Delivery."
          : "No extra transporter arrives at this spot. The ring stays outside for this pass.";
      }
      if (!state.active)
        return "Only background transport is shown. Move later into the meal for additional delivery.";
      return (
        "One illustrated delivery. Across all muscles, " +
        display(f, "mealMuscle") +
        " g of glucose from the meal is stored as glycogen."
      );
    },
  };
}
