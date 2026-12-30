import type { Study, Site } from "./depth";
import { recruitment, sampleAtSite } from "./recruitment";
import { mealStoreLabel } from "./model";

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
    note: "The purple carrier opens to the fluid outside the cell, closes around glucose, then opens inward. The moving ribbon illustrates these steps. Change sensitivity to compare how many carriers arrive.",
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
  const arrival = parent.split("~")[0] === "insulin-arrival";
  const sample = sampleAtSite(target);
  const layer = muscleLayers.find((s) => s.id === target);
  const relay = relaySites.find((s) => s.id === target);
  const site = relay ?? layer ?? sites.find((s) => s.id === target);
  return {
    kind: "uptake",
    parent: arrival || parent === "blood-trip" || parent.split("~")[0] === "reserve" ? parent : "reserve",
    sites,
    targetGroup: sample ? "glucose" : layer ? "membrane" : relay ? "signal" : undefined,
    target: sample?.id ?? site?.id ?? "",
    title: sample?.name ?? site?.name ?? "How does sugar get in?",
    note: sample
      ? "Follow the gold ring to the membrane. Look for a purple GLUT4 carrier at this position. The motion is illustrative."
      : (site?.note ??
        "Insulin binds on the left. Inside, a signal lets a small sac rise and add purple transporters to the surface. Watch the gold glucose rings cross."),
    scope: "Blood and all skeletal muscles",
    back: arrival ? "Back to capillary" : parent === "blood-trip" ? "Back to blood map" : "Back to storage",
    metrics: ["action", "insulin", "mealMuscle"],
    reading(f) {
      const state = recruitment(f, 0);
      if (sample) {
        if (!state.sugar)
          return "The extra rings appear when meal glucose reaches muscle and its glycogen store is growing. Background transport continues.";
        return sample.index < state.recruited
          ? "A carrier arrives here. Play through the crossing to see where the gold ring goes."
          : "No extra transporter arrives at this spot. The ring stays outside for this pass.";
      }
      if (!state.active)
        return "Only background transport is shown. Move later into the meal for additional delivery.";
      return (
        "One illustrated delivery. Across all muscles, " +
        mealStoreLabel(f.mealMuscle) +
        " of glucose from the meal is stored as glycogen."
      );
    },
  };
}
