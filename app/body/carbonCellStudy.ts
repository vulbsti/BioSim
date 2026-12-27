import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { heldCircuit } from "./circuitStops";

const sites: Site[] = [
  {
    id: "carbon",
    name: "Carbon",
    color: "#ffb438",
    note: "Follow the amber centre. CO₂ has two oxygens. In the net reaction, water adds a third oxygen and a hydrogen to form bicarbonate. Pink marks the other hydrogen as a released ion.",
  },
  {
    id: "enzyme",
    name: "Enzyme",
    color: "#75e4d1",
    note: "Carbonic anhydrase II speeds the reversible reaction of CO₂ with water. The silver bead is zinc in its pocket. The enzyme stays in the red cell.",
  },
  {
    id: "exchanger",
    name: "AE1",
    color: "#a6a1ff",
    note: "This membrane protein exchanges bicarbonate for chloride. Its binding region faces one side of the membrane and then the other. The two copies form a pair.",
  },
  {
    id: "chloride",
    name: "Chloride",
    color: "#a8f488",
    note: "The green ion carries one negative charge, just like bicarbonate. The two move in opposite directions. The exchange balances charge across the membrane.",
  },
  {
    id: "lipids",
    name: "Membrane",
    color: "#f78770",
    note: "The double layer separates plasma above from the red cell below. CO₂ can cross it directly. Bicarbonate needs a transporter.",
  },
  {
    id: "buffer",
    name: "Hemoglobin",
    color: "#f889ae",
    trace: "hemoglobin",
    note: "Hemoglobin can buffer the hydrogen ions released when CO₂ becomes bicarbonate. The small pink marker represents this buffering. The binding position is illustrative.",
  },
];

const toPlasma = [
  [
    "Enter the cell",
    "CO₂ crosses from plasma into a red cell. Follow the amber centre down to the turquoise enzyme.",
  ],
  [
    "Change form",
    "The enzyme helps CO₂ react with water. Bicarbonate forms. A hydrogen ion can be buffered by hemoglobin.",
  ],
  [
    "Reach the exchanger",
    "Bicarbonate approaches AE1 from inside the cell. The purple protein spans the membrane.",
  ],
  ["Out to plasma", "AE1 turns its binding region outward, releasing bicarbonate into plasma."],
  [
    "Chloride comes in",
    "Now follow the green chloride ion into the cell. Bicarbonate can travel in plasma toward the lung.",
  ],
];
const toAir = [
  [
    "Chloride goes out",
    "Start with the green chloride ion. In the lung it travels from inside the red cell out to plasma.",
  ],
  [
    "Back into the cell",
    "Switch to the amber carbon. AE1 carries bicarbonate from plasma into the red cell.",
  ],
  [
    "Reach the enzyme",
    "Bicarbonate moves toward carbonic anhydrase. Hemoglobin can release a buffered hydrogen ion.",
  ],
  [
    "Re-form CO₂",
    "The enzyme speeds the reverse reaction. Bicarbonate and a hydrogen ion give CO₂ and water.",
  ],
  [
    "Out toward air",
    "CO₂ crosses the red cell membrane. It can now travel through the capillary wall into an air sac.",
  ],
];
export function shiftSteps(lung = false): Moment[] {
  const times = lung
    ? [
        [0, 0.13],
        [0.24, 0.38],
        [0.49, 0.55],
        [0.61, 0.682],
        [0.76, 0.914],
      ]
    : [
        [0, 0.075],
        [0.24, 0.32],
        [0.39, 0.45],
        [0.51, 0.625],
        [0.76, 0.885],
      ];
  return times.map(([start, at], i) => {
    const [name, what] = (lung ? toAir : toPlasma)[i];
    return { start, at, name, what };
  });
}
// Match the enlarged chemistry to the local transformation in the inset.
// During the long transit the next inspection starts at a settled end.
export function exchangeSeat(t: number) {
  const lung = t >= 0.5;
  const clamp = (a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const at = lung
    ? 0.5 * clamp(0.76, 0.843) + 0.26 * clamp(0.843, 0.896) + 0.24 * clamp(0.896, 0.962)
    : 0.24 * clamp(0.025, 0.104) + 0.15 * clamp(0.104, 0.15) + 0.61 * clamp(0.15, 0.24);
  return { lung, at };
}
export function gasCellStudy(parent: string, target: string, lung: boolean): Study {
  const site = sites.find((s) => s.id === target);
  const stops = shiftSteps(lung);
  return {
    kind: "gas-cell",
    gasToAir: lung,
    sites,
    target: site?.id ?? "",
    parent: heldCircuit(parent)
      ? parent
      : "oxygen-loop~oxygen-loop!exercise!!held-540000~~held-" + (lung ? 854000 : 128000),
    opening: "Cut red cell membrane and proteins",
    scope: lung ? "In the lung · to air" : "At muscle · to plasma",
    title: site?.name ?? (lung ? "Bicarbonate to CO₂" : "CO₂ to bicarbonate"),
    back: "Back to CO₂ trip",
    metrics: lung ? ["clearance", "carbonMade", "hemoglobin"] : ["muscleCarbon", "carbonMade", "hemoglobin"],
    note:
      site?.note ??
      "Plasma is above the membrane. The red cell is below. Follow the amber carbon as it changes form. Compare the same proteins at a working muscle and in the lung.",
    reading: (f) =>
      f.time
        ? "The proteins come from human structures. The enlarged atoms show the net reaction. Their path and timing are illustrative."
        : "The first gas rates appear after ten seconds. This local chemistry is illustrated.",
    replay: {
      name: "Red cell exchange",
      span: 18,
      start: lung ? 0.38 : 0.32,
      label: (t) => stops.findLast((s) => t >= s.start)?.name ?? stops[0].name,
    },
  };
}
