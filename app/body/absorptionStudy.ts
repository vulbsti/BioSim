import type { Study } from "./depth";
import type { Portion } from "./balance";
import { rateLabel, type Case, type Frame, type Metric } from "./model";
import type { Moment } from "./replaySteps";

export const uptakeKinds = {
  glucose: { name: "Glucose", metric: "absorption", cue: "gold ring" },
  amino: { name: "Amino acid", metric: "proteinUptake", cue: "peach ring" },
  fat: { name: "Food fat", metric: "fatUptake", cue: "gold chains" },
  water: { name: "Water", metric: "waterUptake", cue: "blue cluster" },
} as const;
export type Crossing = keyof typeof uptakeKinds;
export function inTransit(f: Frame, k: Crossing) {
  return f[uptakeKinds[k].metric] > 0;
}
// Use the same material selected in the whole-meal balance. A zero
// uptake frame must not show a crossing of an unrelated nutrient.
function materialOf(portion: Portion) {
  return portion === "Fat" ? "fat" : portion === "Protein" ? "amino" : "glucose";
}
export function mealCrossing(f: Frame, portion: Portion) {
  const kind = materialOf(portion);
  return inTransit(f, kind) ? kind : undefined;
}
export function opportunities(f: Frame) {
  return (Object.keys(uptakeKinds) as Crossing[]).filter((k) => inTransit(f, k));
}
// Set the example before testing its availability. A moment without
// this nutrient must not turn into an animation of another nutrient.
// A chosen vessel restricts the possible route. Glucose and amino
// acids both use blood in the meal model.
export function mealSample(d: Study, portion: Portion): Crossing | undefined {
  if (d.kind !== "bend" && d.kind !== "tunnel" && d.kind !== "passage" && d.kind !== "villus") return;
  if (d.transfer) return d.transfer;
  if (d.tipCell === "goblet" || d.target === "goblet") return;
  const flow = d.tipFlow ?? d.target;
  if (flow === "lymph") return "fat";
  if (flow === "blood" && portion === "Fat") return "glucose";
  return materialOf(portion);
}
// Keep this cue and its shortcut in agreement. A vessel selection
// filters the incoming example. A goblet cell has a separate role.
export function tipCrossings(f: Frame, d: Study) {
  if (d.tipCell === "goblet" || d.target === "goblet") return [];
  const flow = d.tipFlow ?? d.target;
  return opportunities(f).filter((k) => {
    if (d.mealSample && k !== d.mealSample) return false;
    return flow === "lymph" ? k === "fat" : flow === "blood" ? k !== "fat" : true;
  });
}
// The rate belongs to the model's entire intestine. The chosen
// projection only anchors an enlarged crossing at the same instant.
export function gutUptake(f: Frame, k: Crossing) {
  return rateLabel(f, uptakeKinds[k].metric) + (k === "water" ? " mL/min" : " g/min");
}
// Local replay fractions. The illustration reaches the vessel wall
// just before the handover to flowing blood or lymph.
export const leaveCell = 0.45;
// The chylomicron leaves after a second vesicle docks and opens.
// Use the same handoff for the tissue, the caption and the body window.
export const fatRelease = 0.507;
export const lactealEntry = 0.625;
export const capillaryEntry = 0.64;
export const joinVessel = 0.685;
// Start just outside the vessel, close enough to see how the sample gets in.
export const outflowStart = 0.61;
export const outflowSpeed = 0.47;
export const absorptionEye = [0.79, 0.15, 1] as const;
export const firstContact = 0.075;
export const crossingSeconds = 9;

// The detailed cell is one real column on the exposed edge. Keep the
// rest of the crop on the ordinary exchange scene until it is uncovered.
export function visibleCrossing(f: Frame, d: Study | null | undefined, opening: number) {
  if (d?.kind !== "villus" || d.transfer || d.target !== "uptake" || opening < 1) return;
  return tipCrossings(f, d)[0];
}
export function crossingPlace(k: Crossing, t: number) {
  if (t < 0.16) return "In the fluid";
  if (t < 0.24) return "At the brush";
  if (t < (k === "fat" ? fatRelease : leaveCell)) return "Inside the cell";
  if (t < 0.59) return "Outside the cell";
  if (t < joinVessel) return k === "fat" ? "Lymph inlet" : "Vessel wall";
  return k === "fat" ? "In lymph" : "In blood";
}
// A short look at the vessel opening uses the same time axis as the
// full replay. The sample passes the lip and reaches the moving fluid.
export const entryWindow = { start: 0.61, end: 0.688, speed: 0.145 } as const;
// The flaps begin opening before the package arrives and close behind it.
export const flapWindow = { start: 0.526, end: 0.74, speed: 0.335 } as const;
export const atVesselEntry = (k: Crossing) => (k === "fat" ? lactealEntry : capillaryEntry);
// Choosing the pump keeps the same clock and changes only the points
// where the step arrows stop. The two transporters have no fixed ratio.
const sodiumSteps: Moment[] = [
  {
    start: 0,
    at: 0.11,
    name: "Meet the brush",
    what: "Two blue sodium ions approach the green carrier. The purple pump keeps sodium low inside.",
  },
  {
    start: 0.174,
    at: 0.21,
    name: "In with glucose",
    what: "The green carrier brings in two sodium ions with one glucose. Sodium moves down its gradient.",
  },
  {
    start: 0.246,
    at: 0.27,
    name: "Separate paths",
    what: "Glucose heads for the blue exit. Two blue ions join sodium already inside the cell.",
  },
  {
    start: 0.337,
    at: 0.37,
    name: "Power the pump",
    what: "One ATP powers the purple pump. It turns to release three sodium ions into tissue fluid.",
  },
  {
    start: 0.404,
    at: 0.44,
    name: "Three out",
    what: "Three sodium ions leave. Two pink potassium ions approach from the tissue side.",
  },
  {
    start: 0.472,
    at: 0.53,
    name: "Two in",
    what: "The pump turns back, bringing both potassium ions into the cell.",
  },
  {
    start: 0.554,
    at: 0.7,
    name: "Ready again",
    what: "Removing sodium helps the cell take up more glucose. The pump and the green carrier run independently.",
  },
];
// Inspecting the blue face puts extra stops on the same glucose path.
// The carrier surface is sectioned to see the ring, not animated as a
// measured series of protein conformations.
const exitSteps: Moment[] = [
  {
    start: 0,
    at: 0.21,
    name: "From the meal",
    what: "Look across the cell from blue GLUT2. Green SGLT1 brings glucose in with sodium.",
  },
  {
    start: 0.27,
    at: 0.33,
    name: "Across the lining",
    what: "Blue GLUT2 faces tissue fluid. Follow the gold ring past the nucleus to this side of the cell.",
  },
  {
    start: 0.362,
    at: 0.38,
    name: "Inside the cell",
    what: "This example assumes more glucose inside the cell than in tissue fluid. It tends to move out through GLUT2.",
  },
  {
    start: 0.412,
    at: leaveCell,
    name: "At GLUT2",
    what: "The section opens to show glucose in blue GLUT2. This carrier moves sugar without taking sodium along.",
  },
  {
    start: 0.477,
    at: 0.51,
    name: "Just outside",
    what: "The gold ring has left the cell. It still has to cross the space between the lining and a blood vessel.",
  },
  {
    start: 0.551,
    at: 0.59,
    name: "In tissue fluid",
    what: "Follow the gold ring toward the red vessel. Glucose has to cross that vessel wall to reach plasma.",
  },
  {
    start: joinVessel,
    at: 0.76,
    name: "Into blood",
    what: "The gold ring travels in the fluid around the red cells. Blood carries absorbed glucose toward the liver.",
  },
];
// Inspect the same journey at the points where a membrane changes the cargo.
const packingSteps: Moment[] = [
  {
    start: 0.21,
    at: 0.292,
    name: "Rebuild fat",
    what: "The peach network is the endoplasmic reticulum (ER). Enzymes here join the pieces into a triglyceride.",
  },
  {
    start: 0.302,
    at: 0.34,
    name: "A new particle",
    what: "Other lipids join in. A protein called apoB-48 helps hold the new package together. A green vesicle carries it from the ER.",
  },
  {
    start: 0.356,
    at: 0.379,
    name: "Through the Golgi",
    what: "The rose stack is the Golgi. It modifies proteins on the growing particle before the package leaves.",
  },
  {
    start: 0.401,
    at: 0.432,
    name: "Secretory vesicle",
    what: "A fresh green membrane encloses the gold chylomicron. This vesicle takes it to the tissue side.",
  },
  {
    start: 0.454,
    at: 0.486,
    name: "Membranes fuse",
    what: "The vesicle joins the cell surface. Watch its green rim open as the gold particle slips out.",
  },
  {
    start: fatRelease,
    at: 0.554,
    name: "Outside the cell",
    what: "The membrane stays with the cell. The chylomicron crosses tissue fluid on its way to lymph.",
  },
];
export function crossingSteps(k: Crossing, edge = false, part?: CrossingPart): Moment[] {
  if (k === "glucose" && edge && part === "base") return exitSteps;
  if (k === "glucose" && part === "sodium") return sodiumSteps;
  const fat = k === "fat",
    water = k === "water";
  const approach: Moment[] = fat
    ? [
        {
          start: 0,
          at: 0.075,
          name: "Mixed micelle",
          what: "Two fatty acids and a monoglyceride with a pink backbone travel with green bile salts. The imaginary cut in this tiny cluster lets you see inside.",
        },
        {
          start: 0.127,
          at: 0.195,
          name: "Leave the carrier",
          what: "The three products leave the cluster at the brush border. The green bile salts stay in the passage for reuse farther along the intestine.",
        },
      ]
    : [
        {
          start: 0,
          at: 0.08,
          name: "At the surface",
          what:
            edge && k === "glucose"
              ? "The gold ring is glucose. Tap the green carrier for entry or the purple pump to follow sodium."
              : edge
                ? "Find the " +
                  uptakeKinds[k].cue +
                  " beside this fold. The replay holds the lining still while liquid moves past."
                : water
                  ? "The blue cluster represents some of the water bathing this cell. Water moves with the absorption of dissolved substances."
                  : "Find the " +
                    uptakeKinds[k].cue +
                    " in the fluid beside the right edge. The short bristles belong to a lining cell.",
        },
      ];
  const amino = k === "amino";
  if (amino) {
    approach[0].what =
      "Find the peach ring. It belongs to phenylalanine. A red bond joins it to a smaller amino acid, alanine.";
    approach.push({
      start: 0.168,
      at: 0.211,
      name: "Enter as a pair",
      what: "PepT1 takes both amino acids through the brush border together. Other amino acids can enter individually.",
    });
  }
  const twoFaces = k === "glucose";
  if (twoFaces)
    approach.push({
      start: 0.178,
      at: 0.21,
      name: "Through the brush",
      what: "The green carrier, SGLT1, brings glucose in with sodium. Tap the brush to watch it work.",
    });
  const assembly = fat && part === "packing";
  return [
    ...approach,
    ...(assembly
      ? packingSteps
      : [
          {
            start: twoFaces || amino ? 0.27 : 0.21,
            at: fat ? 0.397 : twoFaces ? 0.33 : amino ? 0.346 : 0.36,
            name: fat ? "Pack inside a cell" : amino ? "Separate inside" : "Across the lining",
            what: amino
              ? "An enzyme cuts the red link inside the cell. Follow the peach ring. Its smaller partner leaves this view."
              : fat
                ? !edge
                  ? "The cell makes a gold package called a chylomicron. Choose Pack fat to follow each step from the brush to the exit."
                  : "The cell builds a gold particle called a chylomicron. Tap the rose folds or choose Pack fat to watch the cell move it to the exit."
                : water
                  ? "This example follows water through a lining cell. Water also moves between cells."
                  : "Glucose heads for the blue exit. Select the purple pump to see where the sodium goes.",
          },
          ...(twoFaces
            ? [
                {
                  start: 0.399,
                  at: leaveCell,
                  name: "Out of the cell",
                  what: "The blue carrier, GLUT2, lets glucose out into tissue fluid. Look for the red vessel beyond it.",
                },
              ]
            : []),
          {
            start: fat ? fatRelease : twoFaces ? 0.502 : leaveCell,
            at: 0.585,
            name: "Into tissue fluid",
            what: fat
              ? "The new package leaves the cell and crosses the tissue toward the central lymph vessel."
              : amino
                ? "A different carrier releases the free amino acid into tissue fluid. It still has to enter a tiny blood vessel."
                : "The cell releases material on the tissue side. It still has to enter a tiny blood vessel.",
          },
        ]),
    fat
      ? {
          start: 0.595,
          at: lactealEntry,
          name: "Between cells",
          what: "One possible route into lymph. The gold package slips between overlapping cells in the vessel wall. The joining points at the sides stay attached.",
        }
      : {
          start: 0.607,
          at: capillaryEntry,
          name: "Through a pore",
          what: !edge
            ? "The " +
              uptakeKinds[k].cue +
              " crosses an enlarged pore. Look for a red cell arriving through a side vessel."
            : "One possible way into blood. The " +
              uptakeKinds[k].cue +
              " passes through a tiny window in the vessel lining. The opening is enlarged here.",
        },
    {
      start: joinVessel,
      at: 0.76,
      name: fat ? "Into lymph" : "Into blood",
      what: fat
        ? "The package enters the lacteal, the pale vessel with a closed tip. The red vessels remain separate."
        : "Look at the red vessel. The " +
          uptakeKinds[k].cue +
          " joins the flowing plasma between red blood cells.",
    },
    {
      start: 0.84,
      at: 0.98,
      name: fat ? "Down the lacteal" : "Out of the villus",
      what: fat
        ? "Lymph carries these packages away from the intestine. They reach circulating blood later."
        : water
          ? "Water mixes with plasma and contributes to the body's fluid. The cluster illustrates a route only."
          : edge
            ? "Blood takes absorbed nutrients from the small intestine toward the liver through the portal vein."
            : "Blood from a neighbouring patch joins here. Both streams flow toward the liver through the portal vein.",
    },
  ];
}
// A held crossing can be inspected without changing its timing, the
// nutrient in transit, the projection or the position of the camera.
export const crossingParts = {
  brush: "Brush border",
  sodium: "Sodium pump",
  packing: "Fat packaging",
  cell: "Absorptive cell",
  nucleus: "Nucleus",
  mitochondria: "Mitochondria",
  base: "Tissue side",
  blood: "Blood vessels",
  lymph: "Lacteal",
  cargo: "Material in transit",
  entry: "Vessel entry",
} as const;
export type CrossingPart = keyof typeof crossingParts;
export const liningChoices: Record<CrossingPart, string> = {
  brush: "Brush",
  sodium: "Sodium",
  packing: "Pack fat",
  cell: "Cell",
  nucleus: "Nucleus",
  mitochondria: "Mitochondria",
  base: "Exit",
  blood: "Blood",
  lymph: "Lymph",
  cargo: "Cargo",
  entry: "Vessel entry",
};
export function crossingPart(key?: string): CrossingPart | undefined {
  return key && Object.hasOwn(crossingParts, key) ? (key as CrossingPart) : undefined;
}
export function crossingCaption(part: CrossingPart, k: Crossing, t: number, villus = false) {
  const fat = k === "fat";
  switch (part) {
    case "brush":
      return fat
        ? "The short bristles face the meal. Fat fragments leave the carrier here."
        : k === "glucose"
          ? "The bristles are microvilli. Green SGLT1 brings glucose and sodium into the cell."
          : k === "amino"
            ? "The blue carrier is PepT1. It carries a proton into the lining cell along with the linked pair."
            : "Tiny projections called microvilli give the cell more surface for absorption.";
    case "packing":
      return crossingSteps("fat", false, "packing").reduce(
        (what, step) => (t >= step.start ? step.what : what),
        "",
      );
    case "sodium":
      return sodiumSteps.reduce((what, step) => (t >= step.start ? step.what : what), sodiumSteps[0].what);
    case "cell":
      return fat
        ? "Inside this cell, fat is rebuilt and packed for the journey into lymph."
        : k === "water"
          ? "Water also passes between cells. This replay takes the route through one."
          : k === "amino"
            ? "The pair enters through PepT1. An enzyme separates the two inside. Follow the larger one toward blood."
            : "The cell takes glucose in at its brush and releases it on the tissue side.";
    case "mitochondria":
      return k === "glucose"
        ? "The orange folds house motors that make ATP. The purple pump uses ATP to move sodium out."
        : "Motors on the folded inner membrane make ATP, a source of energy for the cell.";
    case "nucleus":
      return "This oval holds the cell’s DNA. The material passes beside it.";
    case "base":
      return fat
        ? "The package leaves here. It crosses tissue fluid before reaching lymph."
        : k === "glucose"
          ? exitSteps.reduce((what, step) => (t >= step.start ? step.what : what), exitSteps[0].what)
          : "The cell releases material here. Tissue fluid separates it from blood.";
    case "blood":
      if (villus && !fat && t >= 0.51 && t < 0.76)
        return t < 0.68
          ? "A red cell bends through a side vessel. The sample crosses a pore into plasma."
          : "The red cell spreads out again. Plasma carries the sample along behind it.";
      return fat
        ? "Red cells pass through this loop. The large fat package takes the pale vessel."
        : "Material enters the plasma between red cells. The blood heads to the liver.";
    case "lymph":
      return fat
        ? "The edges of neighbouring cells overlap here. The replay shows one possible way for a fat package to enter this lymph vessel."
        : "This lymph vessel carries large fat packages. This example takes the red loop.";
    case "entry":
      return fat
        ? "The two pale edges part and meet again. The sides stay joined while the package slips into lymph."
        : "This enlarged pore is open. Protein strands span the smaller windows. Red cells stay inside the vessel.";
    case "cargo":
      return fat
        ? t < 0.165
          ? "Green bile salts surround the products of fat digestion."
          : t < 0.385
            ? "Two fatty acids and a monoglyceride leave the green carrier behind."
            : "The gold coat marks a chylomicron, a new package bound for lymph."
        : k === "water"
          ? "The blue cluster follows one route taken by water through the lining."
          : k === "amino"
            ? t < 0.293
              ? "A red bond holds alanine to phenylalanine. The peach ring is part of phenylalanine."
              : "The peach ring belongs to phenylalanine. It travels on as a free amino acid."
            : "The gold ring represents one glucose molecule on its way into blood.";
  }
}

export function withCrossing(d: Study, id: Case, mixed: boolean, sample?: string, picked = d.target): Study {
  const selectedTip = (d.kind === "bend" || d.kind === "tunnel") && d.atTip;
  const edge =
    selectedTip || (d.kind === "tunnel" && d.target === "uptake" && d.parent.split("~")[0] === "tunnel");
  const part = edge ? crossingPart(sample?.split("-")[1]) : undefined;
  if (part === "mitochondria" || (part === "packing" && sample !== "fat-packing")) return d;
  if (part && sample) sample = sample.slice(0, -part.length - 1);
  if ((!edge && d.kind !== "villus") || !sample || !Object.hasOwn(uptakeKinds, sample)) return d;
  const k = sample as Crossing;
  if (id === "drink" ? k !== "water" : id !== "meal" || k === "water" || (!mixed && k !== "glucose"))
    return d;
  const { name, metric, cue } = uptakeKinds[k],
    fat = k === "fat",
    steps = crossingSteps(k, edge, d.kind === "villus" ? crossingPart(picked) : part);
  // Only the active replay opens a cell. Validate the transfer before
  // accepting a link to its contents or its tissue-facing edge.
  if (d.kind === "villus") {
    // The inspection card identifies the structure. The replay explains
    // what happens to the selected material there.
    const info = {
      mitochondria:
        "Each orange body is a mitochondrion. Its inner membrane folds into ridges called cristae. Here the cell uses a proton gradient to make ATP.",
      cell: "One cell spans the lining. Its brush faces the passing liquid. Its opposite end faces tissue fluid.",
      nucleus:
        "Look for the purple oval near the tissue side of the cell. Keep it in view as you move the sample from one face to the other.",
      base: "This folded edge faces the vessels inside the villus. A layer of tissue separates it from them.",
    };
    const extra = (["cell", "nucleus", "base", "mitochondria"] as const).map((id) => ({
      id,
      name: id === "base" ? "Exit face" : liningChoices[id],
      note: info[id],
    }));
    const sites: Study["sites"] = [...d.sites, ...extra];
    if (k === "glucose")
      sites.push({
        id: "sodium",
        name: crossingParts.sodium,
        color: "#d1a1ff",
        note: "Find the purple pump on the side of the cell. It uses ATP to keep sodium low inside. Follow the two blue ions from the brush and see where they part from glucose. The carrier and pump run independently.",
      });
    if (fat)
      sites.push({
        id: "packing",
        name: liningChoices.packing,
        color: "#89deda",
        note: "Follow one long-chain fat sample through the peach network and the rose stack. Use the arrows to see how the cell builds, moves and releases a chylomicron.",
      });
    if (fat)
      sites.push({
        id: "junction",
        name: "Entry flaps",
        color: "#a6ead0",
        note: "Overlapping edges of the cells lining the lacteal can let fluid and fat packages enter. The brighter patches show where the edges remain attached. This is one illustrated route.",
      });
    else
      sites.push({
        id: "pore",
        name: "Blood pore",
        color: "#ffa994",
        note: "A window in a capillary lining cell is called a fenestra. Fine protein strands cross some windows. The replay follows a small dissolved molecule through one open window. Red cells stay inside.",
      });
    const active = sites.find((s) => s.id === picked);
    const inspection = crossingPart(active?.id);
    d = {
      ...d,
      sites,
      ...((active?.id === "junction" || active?.id === "pore") && {
        target: active.id,
        title: active.id === "junction" ? "Lacteal entry flaps" : "Capillary pore",
        note: active.note,
      }),
      ...(inspection &&
        active && {
          target: inspection,
          title: crossingParts[inspection],
          note: active.note,
        }),
    };
  }
  const metrics: Metric[] = [metric, ...d.metrics.filter((key) => key !== metric)];
  return {
    ...d,
    transfer: k,
    crossingPart:
      d.kind === "villus" ? crossingPart(d.target) : part === "sodium" && k !== "glucose" ? undefined : part,
    back: selectedTip ? "Back to selected villus" : edge ? "Back to folds" : d.back,
    metrics,
    opening: undefined,
    title: edge
      ? name + " at the lining"
      : d.target && d.target !== "uptake"
        ? d.title
        : name + (fat ? " into lymph" : " into blood"),
    note:
      k === "amino" && (edge || !d.target || d.target === "uptake")
        ? "Watch two linked amino acids enter a lining cell. Find the red bond, then follow the peach ring after they separate. The example is enlarged."
        : part === "packing" && fat
          ? "Follow the gold sample from the peach network to the rose stack. Step forward to see how a green vesicle opens at the exit. The open cell is enlarged on this villus."
          : part === "sodium" && k === "glucose"
            ? "Follow the blue sodium ions. Use the arrows to pause at the green carrier, the purple pump and the return of potassium. The two events run independently in living tissue."
            : edge && k === "glucose" && part === "base"
              ? "Follow the gold ring through blue GLUT2. Step out of the cell and into tissue fluid, then look for the first red vessel."
              : edge && k === "glucose"
                ? "Follow the gold ring. Tap the green carrier for entry, the purple pump for sodium, or the blue carrier for exit. Use the arrows to step through."
                : selectedTip
                  ? "Follow the " +
                    cue +
                    " across a cell on this villus. A thin film shows a possible crossing here. Travel with it to see the enlarged " +
                    (k === "fat"
                      ? "fat package."
                      : k === "glucose"
                        ? "ring."
                        : k === "water"
                          ? "cluster."
                          : "amino acid.")
                  : edge
                    ? "Track the " +
                      cue +
                      " from the liquid through the highlighted cell. Travel with it for a closer look. The symbol changes size to fit the view."
                    : d.target && d.target !== "uptake"
                      ? d.note
                      : d.target === "uptake"
                        ? fat
                          ? "The green carrier stays outside. The pink backbone and gold chains enter the lining. A new gold coat forms inside the cell."
                          : "The " +
                            cue +
                            " shows one enlarged example. Drag the replay to trace it from the lining to flowing blood."
                        : "Tap the " +
                          cue +
                          " to pause and isolate this enlarged example. Drag the replay to follow each stage.",
    reading: (f) =>
      gutUptake(f, k) + " across the whole intestine. The replay illustrates one route at this minute.",
    sites: d.sites.map((s) =>
      s.id === "uptake" || (selectedTip && s.id === d.targetGroup) ? { ...s, trace: metric } : s,
    ),
    replay: {
      name: edge ? "Scrub contact" : "Scrub absorption",
      start: fat || selectedTip ? firstContact : 0.25,
      span: crossingSeconds,
      label: (t) => steps.reduce((name, step) => (t >= step.start ? step.name : name), steps[0].name),
    },
  };
}
