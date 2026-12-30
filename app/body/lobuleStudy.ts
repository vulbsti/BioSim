import { portalReturn } from "./wallStudy";
import { besideChannel, sectionCell } from "./liverSites";
import { namedBranch } from "./hepaticBranches";
import { branchContext } from "./liverConnections";
import { display, mealStoreLabel, type Case, type Metric } from "./model";
import type { Site, Study } from "./depth";
import { bloodTrails, lobularPaths } from "./lobularPaths";
import type { Moment } from "./replaySteps";
import { unpackStudy } from "./studyAddress";

// Both doors into this lobule must carry the same tracer. Keep the full
// section address for the return trip, including the named branch.
export function lobuleCargo(parent: string): Study["portalCargo"] {
  if (parent === "portal-amino") return "amino";
  if (parent === "portal-glucose") return "glucose";
  const source = unpackStudy(parent);
  if (source.name !== "liver-cut") return;
  if (source.parent === "protein-body") return "amino";
  if (source.parent === "sugar-body") return "glucose";
  // The open wall already shows glucose from this meal. Keep that tracer
  // at the next scale for blood vessels, including named atlas branches.
  if (source.sample === "wall") {
    const role = namedBranch(source.target)?.[1] ?? source.target;
    if (role === "portal" || role === "supply" || role === "hepatic") return "glucose";
  }
}

// The bright front is a visual guide through continuously flowing
// blood. A shared phase drives the lobule in the route and close up.
export const inflowSteps: Moment[] = [
  {
    start: 0,
    at: 0.06,
    name: "Portal blood",
    what: "The large vein brings insulin from the pancreas. Look for teal in the liquid around the red cells.",
  },
  {
    start: 0.14,
    at: 0.23,
    name: "Two inlets",
    what: "Follow the narrower red artery. Its blood already carries some insulin. More blood arrives through the larger portal vein.",
  },
  {
    start: 0.33,
    at: 0.48,
    name: "Between cells",
    what: "The two streams mix in narrow channels. Watch the sides of nearby liver cells light up as they take in some of the insulin.",
  },
  {
    start: 0.74,
    at: 0.92,
    name: "Central vein",
    what: "At the centre of the full lobule, blood carries the remaining insulin into a vein that drains toward the heart.",
  },
];

export const bileSteps: Moment[] = [
  {
    start: 0,
    at: 0.08,
    name: "Release",
    what: "Two liver cells share a narrow groove. The bright patch marks bile salts entering it.",
  },
  {
    start: 0.19,
    at: 0.38,
    name: "Spread",
    what: "The patch widens in both directions and reaches a smaller side branch. The red cells stay in separate channels.",
  },
  {
    start: 0.48,
    at: 0.62,
    name: "Collect",
    what: "The fine grooves meet a small channel lined by its own cells. Look for the wider green opening.",
  },
  {
    start: 0.74,
    at: 0.91,
    name: "Into the duct",
    what: "Bile drains into the duct at the edge. Blood enters beside it, through the two red openings.",
  },
];

export type LobularCell = {
  // The camera can stay here while the disc moves on.
  held?: number;
  besideNote?: string;
  index: number;
  other: number;
  arterial: boolean;
  inlets: { at: number; index: number; join: number }[];
  steps: Moment[];
};
let examples: ReturnType<typeof bloodTrails> | undefined;
function cellRoute(target: string): LobularCell | undefined {
  if (!/^cell-(0|[1-9]\d?)$/.test(target)) return;
  examples ??= bloodTrails(lobularPaths());
  const index = Number(target.slice(5)),
    track = examples[index];
  if (!track) return;
  const arterial = track.steps[0].role === "artery";
  const other = examples.findIndex(
    (q) => q.source === track.source && (q.steps[0].role === "artery") !== arterial,
  );
  const first = track.ends[0] / track.length;
  const last = (track.ends.at(-2)! + 1.64) / track.length;
  return {
    index,
    other,
    arterial,
    inlets: track.inlets.map(({ at, branch }) => {
      const n = examples!.findIndex((t) => t.steps.includes(branch));
      const t = examples![n];
      return { at: at / track.length, index: n, join: t.ends[t.steps.indexOf(branch)] / t.length };
    }),
    steps: [
      {
        name: arterial ? "Artery" : "Portal inlet",
        start: 0,
        at: first * 0.38,
        what: arterial
          ? "The small artery brings oxygenated blood. Watch this red cell approach a stream arriving from the gut."
          : "This red cell came in with blood from the gut. Nutrients travel dissolved in the fluid around it.",
      },
      {
        name: "In the channel",
        start: first,
        at: (first + last) * 0.5,
        what: "Follow the red cell between rows of liver cells. Small substances can pass out through openings in the channel wall. The red cell stays in the blood.",
      },
      {
        name: "Drainage",
        start: last,
        at: 0.989,
        what: "The small channels empty into a central vein. From here blood flows into larger veins on its way back to the heart.",
      },
    ],
  };
}

// These three samples use tenths of a mg/dL. Keep a small nonzero
// reading distinct from a sample with no material from this meal.
export function sampleReading(f: import("./model").Frame, key: Metric) {
  const n = display(f, key);
  return f[key] > 0 && Number(n) === 0 ? "<0.1" : n;
}
export function lobularStudy(parent: string, target: string, id: Case, sample?: string): Study {
  const meal = id === "meal";
  const vein = meal ? portalReturn(parent) : undefined;
  const signal = (parent === "body" || !!vein) && meal;
  const inlet = meal ? lobuleCargo(parent) : undefined;
  const amino = inlet === "amino";
  const solute = amino ? "amino acids" : "glucose";
  const incoming = amino ? "proteinPortal" : "taggedPortal";
  const outgoing = amino ? "proteinHepatic" : "liverTracer";
  const artery = amino ? "proteinArterial" : "taggedArterial";
  const tissue = amino ? "proteinLiver" : "mealLiver";
  const sites: Site[] = [
    {
      id: "portal",
      name: "Portal vein",
      color: "#b57f91",
      trace: "portal",
      note: "Look for the largest opening in each group at the edge. It brings blood from the gut. Follow the red cells into the channels between liver cells.",
    },
    {
      id: "artery",
      name: "Artery",
      color: "#fa6c56",
      note: "A smaller vessel with a muscular wall brings oxygenated blood. It joins the blood from the portal vein in the channels beside liver cells.",
    },
    {
      id: "blood",
      name: "Sinusoids",
      color: "#df394b",
      trace: "portal",
      note: "These tiny channels carry mixed blood inwards. Follow a red cell toward the middle. The cells at the sides can take up sugar from the blood.",
    },
    {
      id: "central",
      name: "Central vein",
      color: "#bd99d4",
      note: "Blood converges here. These outlets connect to larger veins that take blood out of the liver and back toward the heart.",
    },
    {
      id: "tissue",
      name: "Liver cells",
      color: "#f2a96c",
      trace: meal ? "mealLiver" : "stored",
      note: "These cells face blood on one surface. Between adjacent cells a fine groove collects bile. Choose Storage to see how sugar leaves blood and builds a reserve.",
    },
    {
      id: "bile",
      name: "Bile",
      color: "#b5df5f",
      note: "Green light follows bile outwards. Fine grooves between cells called canaliculi feed small ductules and then a ring of cells around a bile duct at the edge. Follow Secretions to see where it goes.",
    },
  ];
  if (signal) {
    const notes: Record<string, [Metric, string]> = {
      portal: [
        "portalInsulin",
        "Insulin from the pancreas enters with blood from the gut. Compare the portal reading with the lower level once arterial blood joins it.",
      ],
      artery: [
        "liverIn",
        "The smaller red opening brings arterial blood. Both the flow and the insulin level in each inlet determine the concentration after mixing.",
      ],
      blood: [
        "liverIn",
        "These fine blood channels run between liver cells. Follow the teal signal from the two inlets toward the central vein. Some insulin leaves the blood along the way.",
      ],
      central: [
        "liverInsulin",
        "This vein collects blood after it has passed between the liver cells. Blood leaving the liver mixes with blood from other organs on the way back to the heart.",
      ],
      tissue: [
        "removedInsulin",
        "Liver cells take up insulin through receptors and can break it down. Watch teal appear at the cell edges facing blood. The reading covers the whole liver.",
      ],
      bile: [
        "liverInsulin",
        "Green marks bile flowing out toward ducts. It travels separately from the blood that carries insulin toward the central vein.",
      ],
    };
    for (const s of sites) [s.trace, s.note] = notes[s.id];
  }
  if (inlet) {
    const notes: Record<string, [Metric, string]> = {
      portal: [
        incoming,
        "Follow the " +
          (amino ? "coral" : "gold") +
          " from the larger openings toward the centre. Stronger colour means more " +
          solute +
          " from this meal. Select a channel to follow a red cell.",
      ],
      artery: [
        artery,
        "The smaller opening supplies oxygenated blood. It can also bring back " +
          solute +
          " from the meal after a trip around the body.",
      ],
      blood: [
        outgoing,
        "The two supplies mix in these narrow channels. Follow the blood between rows of liver cells toward the centre.",
      ],
      central: [
        outgoing,
        "The central vein collects blood from both supplies. Some " +
          solute +
          " can leave the blood along the way. Larger veins carry the rest toward the heart.",
      ],
      tissue: [
        tissue,
        amino
          ? "Amino acids can leave the small channels and enter the fluid around liver cells. The amount in that fluid covers the whole liver."
          : "Liver cells can store some of the incoming glucose as glycogen. Open storage to see the branching reserve.",
      ],
      bile: [
        outgoing,
        "Green marks bile moving in the opposite direction. It drains to ducts near the corners.",
      ],
    };
    for (const s of sites) [s.trace, s.note] = notes[s.id];
  }
  const canal = /^canal-(?:[0-9]|1[0-9]|2[0-3])$/.test(target) ? Number(target.slice(6)) : undefined;
  // Blood measurements in this view do not measure the release of bile.
  for (const s of sites) if (s.id === "bile") delete s.trace;
  const plate = sectionCell(target);
  const site = sites.find((s) => s.id === (plate ? "tissue" : canal !== undefined ? "bile" : target));
  const role =
    target === "artery" ? "supply" : target === "central" ? "hepatic" : target === "bile" ? "ducts" : "";
  const context = meal && !inlet && !signal ? branchContext(role) : undefined;
  const seat = plate ? besideChannel(sample) : undefined;
  const cell = cellRoute(seat ? "cell-" + seat.index : target);
  if (cell) {
    cell.held = seat?.at;
    const where = amino
      ? "Amino acids can leave the blood and reach this liver cell."
      : signal
        ? "The liver cell receives insulin from the fluid beside it."
        : "This liver cell can take up sugar from nearby blood and store it as glycogen.";
    cell.besideNote = where + " Move the slider to watch blood pass this spot.";
  }
  const inflow =
    signal &&
    (sample === "inflow" || (!!plate && /^inflow-edge-[0-5]$/.test(sample ?? ""))) &&
    !cell &&
    canal === undefined;
  const inside =
    !!cell && (sample === "inside" || sample === "side" || sample === "red" || sample === "lining");
  const parts: Site[] = [
    {
      id: "red",
      name: "Red cell",
      color: "#f25e63",
      note: "The soft red disc carries oxygen. Watch it turn as the vessel narrows. It stays in the blood even where small dissolved molecules can leave.",
    },
    {
      id: "lining",
      name: "Channel lining",
      color: "#ecad99",
      note: inlet
        ? "Small pores cluster in this lining. Dissolved nutrients fit through. Red cells stay in blood. Choose Through a pore for an enlarged crossing."
        : "Past the inlet, look for groups of small openings in the thin lining. Water and dissolved substances can pass through them to the space by the liver cells. The openings are enlarged here.",
    },
    {
      id: "side",
      name: "Side stream",
      color: "#ec765a",
      note: "This red cell comes in from a neighbouring vessel. Follow its route with Trace inlet, then move the slider toward the start to see where its blood came from.",
    },
  ];
  const selected = inside ? parts.find((s) => s.id === sample) : undefined;
  return {
    kind: "sinusoids",
    parent,
    portalCargo: inlet,
    insulinInflow: inflow || undefined,
    portalReturn: vein,
    back: vein
      ? "Back to portal vein"
      : inlet && !parent.startsWith("liver-cut")
        ? "Back to absorption"
        : signal
          ? "Back to insulin"
          : parent.startsWith("liver-cut")
            ? "Back to section"
            : "Back to liver",
    lumen: inside || undefined,
    sites: inside ? parts : sites,
    canal,
    target: plate || cell || canal !== undefined ? target : (site?.id ?? ""),
    targetGroup: plate
      ? "tissue"
      : inside
        ? (selected?.id ?? "")
        : cell
          ? "blood"
          : canal !== undefined
            ? "bile"
            : undefined,
    lobularCell: cell,
    replay: inflow
      ? {
          name: "Insulin in liver blood",
          start: 0.15,
          span: 7,
          label: (t) => inflowSteps.findLast((s) => s.start <= t)!.name,
        }
      : canal !== undefined && sample === "trace"
        ? {
            name: "Bile salt spread",
            start: 0.32,
            span: 9,
            label: (t) => bileSteps.findLast((s) => s.start <= t)!.name,
          }
        : cell
          ? {
              name: "Red cell passage",
              start: cell.held ?? 0.065,
              span: 10,
              label: (t) => cell.steps.findLast((s) => s.start <= t)!.name,
            }
          : undefined,
    title: plate
      ? "Liver cell " + plate
      : canal !== undefined
        ? "Bile channel"
        : inside
          ? (selected?.name ?? "Inside a liver vessel")
          : cell
            ? cell.arterial
              ? "From the artery"
              : "From the portal vein"
            : (site?.name ??
              (inlet
                ? "From gut to liver"
                : signal
                  ? "Where does insulin go?"
                  : "Two directions in one lobule")),
    note: plate
      ? signal
        ? "Insulin reaches this cell from the blood channel. Follow its uptake or open the cell to look at its stores."
        : amino
          ? "Amino acids reach liver cells from the fluid around the blood channels. The reading covers the whole liver."
          : "This is a hepatocyte. Glucose can enter or leave it. Gold in the blood marks sugar from the meal. The wave at the edge shows net movement of all glucose across the liver."
      : canal !== undefined
        ? "A fine space between liver cells collects bile. This channel leads to a small duct near the incoming blood vessels. Choose Trace bile to follow a release."
        : inside
          ? (selected?.note ??
            "Ride behind the bright red cell. Drag to look around. Choose Side stream to stop where another vessel joins, or select the lining to see how small molecules get through.")
          : cell
            ? inlet === "glucose"
              ? "The red cell stays in blood. Gold traces sugar from the meal. A wave crosses the edge in the direction of net glucose transfer for the whole liver. Try Track glucose to follow one crossing."
              : "Follow one red cell to the central vein. The lit channel shows one possible route through the branches. Timing is illustrative."
            : (site?.note ??
              (inlet
                ? "Follow " +
                  (amino ? "coral" : "gold") +
                  " between the red cells toward the centre. The colour marks " +
                  solute +
                  " from this meal. Green bile travels the other way."
                : signal
                  ? "Follow the teal signal inward. It fades as liver cells take up insulin. Select a blood channel, a cell or the central vein to inspect that step."
                  : "Red blood cells travel toward the central vein. Green bile travels the other way. Zoom to the edge to see two blood vessels beside a bile duct.")),
    scope:
      context?.scope ??
      (canal !== undefined
        ? "One illustrated route"
        : inlet
          ? "From this meal · whole liver"
          : signal
            ? "Whole liver · insulin"
            : "Whole liver"),
    metrics:
      context?.metrics ??
      (inlet
        ? [incoming, artery, outgoing, tissue]
        : signal
          ? ["portalInsulin", "liverIn", "liverInsulin", "removedInsulin"]
          : meal
            ? ["portal", "mealLiver", "stored"]
            : ["portal", "glucose", "stored"]),
    reading: (f, m) =>
      context?.note
        ? context.note
        : canal !== undefined
          ? "The glow traces a release of bile salts. Its timing and brightness are illustrative. The gallbladder holds a separate store further along."
          : inlet
            ? f[incoming] === 0 && f[outgoing] === 0 && f[artery] === 0
              ? "All three blood samples show " +
                sampleReading(f, incoming) +
                " mg/dL of " +
                solute +
                " from this meal. Advance the meal clock to see the colour arrive."
              : "Portal blood brings " +
                sampleReading(f, incoming) +
                " mg/dL of " +
                solute +
                " from this meal. Arterial blood adds a second supply at " +
                sampleReading(f, artery) +
                " mg/dL. The mixture leaving the liver carries " +
                sampleReading(f, outgoing) +
                " mg/dL. Colour follows the three samples. Its spread inside the lobule is illustrative."
            : signal
              ? insulinReading(f, m)
              : (meal
                  ? mealStoreLabel(f.mealLiver) +
                    " from this meal is stored across the liver. Gold in the blood marks incoming sugar. "
                  : "No meal is arriving. ") +
                "Sizes, colours and speeds are exaggerated. Bile here is made by the liver. Its flow is separate from gallbladder emptying.",
  };
}
function insulinReading(f: import("./model").Frame, m?: Metric) {
  if (m === "liverIn" || m === "portalInsulin")
    return (
      "The portal vein brings " +
      display(f, "gutFlow") +
      " L/min at " +
      display(f, "portalInsulin") +
      "×. The artery adds " +
      display(f, "hepaticArtery") +
      " L/min at " +
      display(f, "insulin") +
      "×. The mixture enters at " +
      display(f, "liverIn") +
      "×."
    );
  const b = f.insulinBalance;
  if (!b)
    return "Move forward to measure insulin removal over the preceding interval. All concentrations use resting arterial insulin as 1×.";
  if (m === "removedInsulin") {
    const change = (100 * b.change) / b.entering;
    const held =
      Math.abs(change) < 0.05
        ? "The amount held hardly changed."
        : (change > 0 ? "The blood here gained another " : "Blood here released an extra ") +
          Math.abs(change).toFixed(1) +
          "%.";
    return (
      "Over " +
      Math.round(b.seconds) +
      " seconds, the liver cleared " +
      display(f, "removedInsulin") +
      "% of inflow. The veins carried out " +
      ((100 * b.out) / b.entering).toFixed(1) +
      "%. " +
      held
    );
  }
  return (
    "Mixed blood enters at " +
    display(f, "liverIn") +
    "× and leaves at " +
    display(f, "liverInsulin") +
    "×. Over " +
    Math.round(b.seconds) +
    " seconds, the liver removed " +
    display(f, "removedInsulin") +
    "% of incoming insulin."
  );
}
