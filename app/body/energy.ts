import type { Study, Site } from "./depth";
import { display } from "./model";

const organelle: Site[] = [
  {
    id: "outer",
    name: "Outer wall",
    note: "The outer membrane separates the mitochondrion from the rest of the muscle cell. A second membrane lies just beneath it.",
  },
  {
    id: "fold",
    name: "Cristae",
    note: "These folds of the inner membrane pack the respiratory chain and ATP synthase into a small space. The fluid around the folds is the matrix.",
  },
  {
    id: "chain",
    name: "Pumps",
    color: "#bdb0ff",
    note: "Electrons from fuel pass along the respiratory chain. Three complexes use the released energy to pump protons into the space inside each fold.",
  },
  {
    id: "water",
    name: "O₂ → water",
    color: "#7edfff",
    note: "Oxygen accepts electrons at the last complex, called complex IV. One O₂ and four protons from the matrix form two water molecules with four electrons.",
  },
  {
    id: "ions",
    name: "H⁺",
    color: "#ffbb72",
    note: "The respiratory chain builds an electrical and chemical difference across the inner membrane. Amber protons flow back through ATP synthase.",
  },
  {
    id: "motor",
    name: "ATP synthase",
    color: "#84f6c1",
    note: "These motors sit along the edges of the folds. Protons returning to the matrix drive rotation. Open one motor and try removing its driving force.",
  },
  {
    id: "atp",
    name: "ATP",
    color: "#fce487",
    note: "The enzyme joins ADP and phosphate to make ATP. Transport proteins exchange ATP for ADP across the inner membrane so the muscle can use the energy.",
  },
];
const machine: Site[] = [
  {
    id: "membrane",
    name: "Membrane",
    note: "The head faces the matrix above this membrane. The lower face borders the space inside a fold. The front of the membrane is cut away.",
  },
  {
    id: "inlet",
    name: "H⁺ path",
    color: "#ffb967",
    note: "One half-channel gives protons access to the ring from below. As the ring turns, a second half-channel releases protons into the matrix.",
  },
  {
    id: "rotor",
    name: "Rotor",
    color: "#63e7cf",
    note: "A ring of eight small proteins turns with the central shaft. Each subunit cycles through proton binding and release. Select Rotor to see the shaft inside the head.",
  },
  {
    id: "brace",
    name: "Stator",
    color: "#c4adff",
    note: "This side brace holds the head steady relative to the channels while the rotor turns.",
  },
  {
    id: "head",
    name: "Head",
    color: "#f29280",
    note: "Three catalytic sites take turns holding substrates, making ATP and releasing it. The head stays in place. One complete turn can release three ATP.",
  },
  {
    id: "atp",
    name: "ATP",
    color: "#ffe274",
    note: "Each site takes in ADP and inorganic phosphate. Gold groups mark ATP released to the matrix. The moving groups are enlarged symbols.",
  },
];
export function energyStudy(rotor: boolean, parent: string, target: string, flat = false): Study {
  const sites = rotor ? machine : organelle;
  const site = sites.find((s) => s.id === target);
  return {
    kind: rotor ? "synthase" : "mitochondrion",
    parent: parent || (rotor ? "mitochondrion~fibres~motor" : "fibres~~mitochondria"),
    target: site?.id ?? "",
    sites,
    title:
      site?.name ??
      (rotor ? (flat ? "What drives the rotor?" : "A molecular motor") : "Where oxygen ends up"),
    note:
      site?.note ??
      (rotor
        ? flat
          ? "The two sides are in balance. Without a driving force, this example stops making ATP. Restore the gradient and watch the ring turn."
          : "Protons enter below the membrane. The green shaft turns inside the stationary head. Look for gold ATP leaving the head, then try removing the gradient."
        : "Open the membranes. Blue oxygen ends up in water at the purple pumps. Amber protons return through the green motors, which release gold ATP."),
    opening: rotor ? undefined : "Open mitochondrion",
    noGradient: flat,
    back: rotor ? (parent.startsWith("crista") ? "Back to fold" : "Back to mitochondrion") : "Back to fibres",
    scope: "All skeletal muscles",
    metrics: ["muscleUse", "delivery", "extraction"],
    reading: (f) =>
      flat
        ? "Only this motor is isolated. No reverse activity is shown. The whole-body experiment is unchanged."
        : "Muscle uses " +
          display(f, "muscleUse") +
          " mL of oxygen per minute. Motion is slowed and scaled to illustrate demand. ATP production is not measured.",
  };
}
export function foldStudy(parent: string, target: string): Study {
  const sites = organelle
    .filter((s) => s.id !== "outer")
    .map((s) =>
      s.id === "chain"
        ? {
            ...s,
            name: "Complex IV",
            note: "This last respiratory complex transfers electrons to oxygen and pumps protons into the fold. The motor at right taps the combined gradient built by the chain.",
          }
        : s.id === "fold"
          ? {
              ...s,
              name: "Membrane",
              note: "The fluid inside a fold lies below this cut membrane. Above it is the matrix, where ATP is released.",
            }
          : s,
    );
  const site = sites.find((s) => s.id === target);
  return {
    ...energyStudy(false, parent, target),
    kind: "crista",
    parent: parent || "mitochondrion~fibres~fold",
    sites,
    target: site?.id ?? "",
    opening: undefined,
    back: "Back to mitochondrion",
    title: site?.name ?? "Across one fold",
    note:
      site?.note ??
      "At left, oxygen pairs split as two water molecules form. The purple pump sends protons down. At right, returning protons drive the motor that makes ATP.",
    reading: () =>
      "This section shows two proteins in a shared membrane. They tap the same proton pool. Their separation, paths and speeds are illustrative.",
  };
}
