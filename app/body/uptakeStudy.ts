import type { Study, Site } from "./depth";
import { recruitment } from "./recruitment";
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
    note: "Gold rings are enlarged glucose molecules. The cell can use incoming sugar for energy or store it as glycogen. Follow storage back in the muscle fibre.",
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
export function uptakeStudy(parent: string, target: string): Study {
  const layer = muscleLayers.find((s) => s.id === target);
  const site = layer ?? sites.find((s) => s.id === target);
  return {
    kind: "uptake",
    parent: parent.split("~")[0] === "reserve" ? parent : "reserve",
    sites,
    targetGroup: layer ? "membrane" : undefined,
    target: site?.id ?? "",
    title: site?.name ?? "How does sugar get in?",
    note:
      site?.note ??
      "Watch insulin bind on the left. A vesicle rises from inside the muscle cell, opens and adds purple transporters to the surface. Now more glucose can cross.",
    scope: "Blood and all skeletal muscles",
    back: "Back to storage",
    metrics: ["action", "insulin", "mealMuscle"],
    reading(f) {
      if (!recruitment(f, 0).active)
        return "Only background transport is shown. Move later into the meal for additional delivery.";
      return (
        "This is one illustrated delivery. Across all muscles, " +
        display(f, "mealMuscle") +
        " g of glucose from the meal is stored as glycogen."
      );
    },
  };
}
