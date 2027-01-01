import { display, type Frame } from "./model";
import type { Study, Site } from "./depth";
import { noise, sat } from "./tissue";
import { isDrainage } from "./mealRoute";

// Fixed sites make it possible to compare the same patch after a drink.
// They sample the visual response, never the number of AQP2 proteins.
export const ductRows = 9;
export const aqp2Sites = Array.from({ length: ductRows * 4 }, (_, i) => {
  const cell = Math.floor(i / 4),
    across = i % 4;
  const threshold = (((across * 3 + cell) % 4) + 0.15 + 0.7 * noise(215 + i)) / 4;
  return { id: "aqp2-" + (i + 1), i, cell, across, threshold };
});
export const waterSite = (id: string) => aqp2Sites.find((s) => s.id === id);

// One address on either cut edge for each row. The enlarged wall
// resolves four sites along that same row. The address is independent
// of which channels happen to be at the surface at this instant.
export const ductEdges = Array.from({ length: ductRows }, (_, cell) => [
  aqp2Sites[4 * cell + (cell % 2)],
  aqp2Sites[4 * cell + 2 + (1 - (cell % 2))],
]);
export function edgeSite(target: string) {
  const site = waterSite(target);
  return site && ductEdges[site.cell].includes(site) ? site : undefined;
}
export function surfaceLabel(site: (typeof aqp2Sites)[number], f: Frame) {
  return site.threshold < waterState(f).surface ? "Surface" : "Stored";
}

export function waterState(f: Frame) {
  const drain = sat(f.urine / 15);
  return {
    // Both kidneys together. Magnify low urine flows for visibility.
    filtered: f.gfr,
    recovered: f.reclaimed,
    leaving: f.urine,
    fraction: f.gfr > 0 ? sat(f.reclaimed / f.gfr) : 0,
    outflow: Math.sqrt(drain),
    signal: sat(f.adh / 2.25),
    surface: Math.sqrt(sat(f.adh / 2.25)),
    stored: f.bladder,
  };
}
const kidney: Site[] = [
  {
    id: "cortex",
    trace: "gfr",
    name: "Cortex",
    note: "Tiny filters sit in this outer band. They pass water and small solutes out of blood. Enter one nephron to see how.",
  },
  {
    id: "medulla",
    trace: "reclaimed",
    name: "Medulla",
    note: "Each striped pyramid contains loops of tubule and collecting ducts. Select a pyramid to see which cup collects its urine.",
  },
  {
    id: "cups",
    trace: "urine",
    name: "Cups",
    note: "Each cup, or calyx, catches urine from a pyramid. The cups join at a funnel called the renal pelvis.",
  },
  {
    id: "ureter",
    trace: "urine",
    name: "Ureter",
    color: "#ffcf66",
    note: "Waves of muscle push urine toward the bladder. The gold current gets stronger as more urine leaves.",
  },
  {
    id: "blood",
    trace: "gfr",
    name: "Blood",
    note: "The red renal artery brings blood to the filters. Go back to the kidneys to see veins carrying blood away.",
  },
];
// Indices follow the order of the HRA parts in scripts/kidneys.py.
// Match papillae to the nearest calyx surface. Minor and major cups
// share edges. Two left papillae face the same minor cup in this model.
export function kidneyBranch(right: boolean, index: number) {
  const minor = (right ? [1, 0, 3, 2, 5, 4, 6, 8, 7, 9] : [0, 1, 2, 2, 3, 5, 4, 6, 7, 8, 9])[index];
  const major = (right ? [0, 0, 0, 0, 1, 1, 2, 2, 2, 2] : [0, 0, 0, 0, 1, 2, 2, 3, 3, 3])[minor];
  return [minor, major];
}
export function kidneyStudy(parent: string, target: string): Study {
  const site = kidney.find((s) => s.id === target);
  const right = /^surface~(kidney|renalA|renalV|ureter)-right(?:~activity)?$/.test(parent);
  const number = Number(target.match(/^pyramid-([1-9]|10|11)$/)?.[1]);
  const pyramid = number > 0 && number <= (right ? 10 : 11);
  return {
    kind: "kidney",
    kidneySide: right ? "right" : "left",
    sites: kidney,
    parent,
    target: pyramid ? target : (site?.id ?? ""),
    title: pyramid
      ? "Pyramid " + number
      : (site?.name ?? (right ? "Right kidney" : parent.startsWith("surface~") ? "Left kidney" : "Kidneys")),
    scope: "Both kidneys",
    back: "Back to kidneys",
    opening: "Open kidney section",
    note: pyramid
      ? "The stripes converge at a tip called a papilla. " +
        (!right && (number === 3 || number === 4)
          ? "Here two tips share one cup. "
          : "A small cup catches urine from this tip. ") +
        "Follow the gold wave down to the ureter."
      : (site?.note ??
        "Follow urine from the striped pyramids to the pale cups and down the ureter. The section uses a separate reference. The gold wave illustrates flow."),
    metrics: ["gfr", "reclaimed", "urine", "adh"],
    reading: (f) =>
      display(f, "gfr") +
      " mL/min filtered. " +
      display(f, "reclaimed") +
      " returns to blood and " +
      display(f, "urine") +
      " leaves as urine.",
  };
}
const nephron: Site[] = [
  {
    id: "interstitium",
    name: "Between limbs",
    trace: "reclaimed",
    note: "The fluid outside the tubule contains dissolved salts. Water can move out of the descending limb into this concentrated fluid and then into nearby vessels. The long cells support the surrounding tissue.",
  },
  {
    id: "filter",
    trace: "gfr",
    name: "Filter",
    note: "This knot of capillaries is a glomerulus. Small molecules and water enter the surrounding cup. Large proteins and red cells normally stay in blood.",
  },
  {
    id: "blood",
    trace: "reclaimed",
    name: "Blood",
    note: "Blood leaves the filter through a second vessel. The smaller vessels around the tubule take water and useful solutes back.",
  },
  {
    id: "tubule",
    trace: "reclaimed",
    name: "Tubule",
    note: "Choose a coil or a side of the loop. Compare where water crosses into the surrounding tissue and where it stays inside.",
  },
  {
    id: "recovery",
    trace: "reclaimed",
    name: "Return",
    color: "#77e3f6",
    note: "Blue spreads from the tubule to nearby vessels. Compare the water filtered each minute with the amount returned to blood.",
  },
  {
    id: "gate",
    trace: "adh",
    name: "ADH",
    color: "#a2f0f8",
    note: "The hormone ADH helps water channels reach the surface of collecting duct cells. Tap a blue ring to inspect a site. More rings at the surface illustrate a stronger signal.",
  },
  {
    id: "duct",
    trace: "urine",
    name: "Duct",
    color: "#ffcd6c",
    note: "This collecting duct joins many tubules. Less water recovered here leaves more urine to drain toward the bladder.",
  },
];
export const nephronSegments: Site[] = [
  {
    id: "proximal",
    name: "Proximal tubule",
    trace: "reclaimed",
    note: "The blue stream comes from the cup beside this first coil. The coil recovers much of the filtered water. Its brush border gives the lining a large area to take back useful solutes.",
  },
  {
    id: "descending",
    name: "Descending limb",
    trace: "reclaimed",
    note: "Blue spreads out of this thin wall. Water moves into the saltier tissue around the loop, where nearby vessels take it up. The fluid in the tube becomes more concentrated.",
  },
  {
    id: "ascending",
    name: "Ascending limb",
    trace: "reclaimed",
    note: "Amber shows salt moving out of the thick part of this rising limb. Its cells move salt into the surrounding tissue while very little water crosses. The fluid in the tube becomes more dilute.",
  },
  {
    id: "distal",
    name: "Distal tubule",
    trace: "reclaimed",
    note: "The last coil adjusts the salts that remain. Choose Calcium to see how a hormone changes calcium recovery across its cells.",
  },
];
const outletSites: Site[] = [
  {
    id: "papilla",
    name: "Papilla",
    trace: "urine",
    note: "The tip of a kidney pyramid projects into a small cup. Several ducts empty here. This cut enlarges one of them so you can follow its lining to the opening.",
  },
  {
    id: "calyx",
    name: "Small cup",
    trace: "urine",
    note: "The minor calyx catches urine from the tip of a pyramid. The gold wash continues into a larger cup and the funnel that drains to the ureter. The terminal duct is enlarged here.",
  },
];
export function nephronStudy(parent: string, target: string): Study {
  const dest = outletSites.find((s) => s.id === target);
  const site = dest ?? [...nephron, ...nephronSegments].find((s) => s.id === target);
  const gate = edgeSite(target);
  return {
    kind: "nephron",
    opening: "Open nephron",
    sites: [...nephron, ...outletSites],
    parent: parent || "kidney",
    target: gate?.id ?? site?.id ?? "",
    targetGroup: gate ? "gate" : undefined,
    title: gate ? "Water channel " + (gate.i + 1) : (site?.name ?? "One nephron"),
    scope: dest
      ? "Duct enlarged · both kidneys"
      : gate
        ? "Duct cell " + (gate.cell + 1) + " · illustrated site"
        : "Both kidneys",
    back: parent.startsWith("adrenal")
      ? "Back to salt layer"
      : parent.split("~")[0] === "pituitary"
        ? "Back to water signal"
        : "Back to section",
    note: gate
      ? "This ring marks an aquaporin-2 (AQP2) water channel on the collecting duct. Open the duct to inspect this same site. A channel at the surface can admit water. A stored one cannot."
      : (site?.note ??
        "Drag the slider to follow a bright band of filtered fluid. Where blue spreads out toward red vessels, water returns to blood. The gold duct carries what remains. Rates cover both kidneys."),
    metrics:
      target === "duct"
        ? ["urine", "urinarySodium", "saltResponse", "kidneySodium"]
        : ["adh", "gfr", "reclaimed", "urine"],
    reading: (f) =>
      dest
        ? display(f, "urine") +
          " mL/min leaves both kidneys. The flow through this one opening is illustrative."
        : gate
          ? (surfaceLabel(gate, f) === "Surface"
              ? "At the surface. Water can cross here. "
              : "Stored inside the cell. Water passes this site. ") +
            display(f, "urine") +
            " mL/min leaves both kidneys."
          : target === "duct"
            ? "Both kidneys filter " +
              display(f, "filteredSodium") +
              " mg of sodium per minute. Only " +
              display(f, "kidneySodium") +
              " mg/min escapes in urine. More water can dilute the sodium without a large change in the amount lost."
            : ((100 * f.reclaimed) / f.gfr).toFixed(1) +
              "% of filtered water returns to blood. " +
              display(f, "urine") +
              " mL/min continues to the bladder.",
  };
}
const bladder: Site[] = [
  {
    id: "dome",
    name: "Dome",
    trace: "bladder",
    note: "This upper wall rises as urine collects. Compare it with the position of the neck at the bottom. Drag the experiment time back to see the smaller, wrinkled wall.",
  },
  ...(["right", "left"] as const).map((side): Site => ({
    id: side + "-inlet",
    trace: "urine",
    name: (side === "left" ? "Left" : "Right") + " inlet",
    color: "#ffbd73",
    note:
      "This ureter delivers urine from the " +
      side +
      " kidney. The wall stretches around each pocket. A ring of muscle tightens behind it. The pulse is enlarged and slowed for clarity. The rate combines both kidneys.",
  })),
  {
    id: "trigone",
    name: "Trigone",
    trace: "bladder",
    color: "#ffb674",
    note: "Find the two upper corners where urine enters from the kidneys. The lower corner leads to the outlet. This triangular floor stays relatively smooth while folds around it flatten as the bladder fills.",
  },
  {
    id: "wall",
    trace: "bladder",
    name: "Wall",
    note: "The muscular wall accommodates incoming urine. During emptying the muscle squeezes and the outlet relaxes.",
  },
  {
    id: "lining",
    trace: "bladder",
    name: "Folds",
    note: "The lining forms folds when the bladder is empty. As it fills, those folds flatten and the dome expands.",
  },
  {
    id: "ureters",
    trace: "urine",
    name: "Ureters",
    note: "These two tubes bring urine from the kidneys into the back of the bladder. Bright pulses illustrate the arrivals.",
  },
  {
    id: "urine",
    trace: "bladder",
    name: "Urine",
    color: "#ffce6b",
    note: "Urine collects continuously, even before a drink is absorbed. It contains water from across the body.",
  },
  {
    id: "outlet",
    trace: "voided",
    name: "Outlet",
    note: "The urethra carries urine out. Try Empty now and rewind to see the change in stored volume.",
  },
];
export function bladderStudy(parent: string, target: string, bladderView?: "surface" | "activity"): Study {
  const sites = bladder.filter((s) => s.id !== "ureters");
  const site =
    target === "ureters" ? bladder.find((s) => s.id === "ureters") : sites.find((s) => s.id === target);
  return {
    kind: "reservoir",
    sites,
    bladderView,
    parent,
    target: site?.id ?? "",
    title: site?.name ?? "Bladder",
    scope: "Stored and released",
    back: parent.startsWith("surface~ureter-")
      ? "Back to wave"
      : parent.startsWith("ureter~")
        ? "Back to ureter"
        : "Back to bladder",
    opening: "Open bladder wall",
    note:
      site?.note ??
      (bladderView === "activity"
        ? "The wall fades so you can see urine accumulating. Watch a pulse move down either ureter, then open the wall to see the two inlets."
        : bladderView
          ? "Watch the two ureters squeeze urine toward the bladder. Scrub forward to watch its dome rise. Open the wall to see the lining and the arriving fluid."
          : "Choose Inlets to see urine arrive from each kidney. Scrub forward to watch the dome stretch. Empty now releases stored urine at this instant."),
    metrics: ["bladder", "urine", "urineTotal", "voided"],
    reading: (f) =>
      f.bladder > 640
        ? "Long run. The model keeps collecting until you empty it. The drawing limits stretch."
        : display(f, "urineTotal") +
          " mL produced. " +
          display(f, "bladder") +
          " mL stored and " +
          display(f, "voided") +
          " mL emptied.",
  };
}
const ductSites: Site[] = [
  {
    id: "lumen",
    name: "Flow",
    trace: "urine",
    color: "#ffbd52",
    note: "Fluid travels along the collecting duct. The brighter gold current widens and moves faster when more urine leaves the kidneys. The walls stay in place.",
  },
  {
    id: "wall",
    name: "Lining",
    color: "#f5aa87",
    note: "This opened duct shows a row of cells in section. Their inner surface faces the fluid. The other side faces tissue and blood vessels.",
  },
  {
    id: "cell",
    name: "One cell",
    color: "#ffce96",
    trace: "adh",
    note: "This is a principal cell. Hormone from blood reaches the outer side. The cell can add water channels to its opposite surface, facing the duct.",
  },
  {
    id: "gate",
    name: "AQP2",
    color: "#6fefff",
    trace: "adh",
    note: "Aquaporin-2 is a water channel. More circulating ADH brings more channels to the duct surface. When the signal falls, many return to small sacs in the cell.",
  },
  {
    id: "return",
    name: "Water",
    color: "#99e7f8",
    trace: "reclaimed",
    note: "Water can cross the lining when channels are present. Here the more concentrated fluid outside draws water out of the duct. Blue paths illustrate this transfer.",
  },
  {
    id: "exit",
    name: "Exit",
    color: "#66d3cf",
    trace: "reclaimed",
    note: "Other water channels, AQP3 and AQP4, let water leave the tissue side of the cell. Water enters the surrounding fluid before reaching nearby blood.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#e46b6d",
    trace: "adh",
    note: "Blood supplies the water signal and carries recovered water away. The recovery reading covers both kidneys, including earlier segments of the tubule.",
  },
];
export function collectingStudy(parent: string, target: string): Study {
  const gate = waterSite(target);
  const site = ductSites.find((s) => s.id === target);
  return {
    kind: "collecting",
    parent: parent || "nephron",
    target: gate?.id ?? site?.id ?? "",
    targetGroup: gate ? "gate" : undefined,
    sites: ductSites,
    title: gate ? "Water channel " + (gate.i + 1) : (site?.name ?? "Collecting duct"),
    back: "Back to nephron",
    scope: gate ? "Duct cell " + (gate.cell + 1) + " · illustrated site" : "Both kidneys",
    opening: "Open collecting duct",
    note: gate
      ? "The bright ring marks one aquaporin-2 (AQP2) water channel site. At the surface, water can enter and continue through the cell to blood. When stored inside, this site no longer takes water from the duct."
      : (site?.note ??
        "Gold flows along the duct. Blue crosses the lower wall toward blood. Scrub time after a drink and watch the surface channels retreat as the hormone signal falls."),
    metrics: ["adh", "reclaimed", "urine", "bladder"],
    reading: (f) =>
      gate
        ? (surfaceLabel(gate, f) === "Surface"
            ? "At the surface. A blue current reaches the vessel below. "
            : "Stored in a sac. Water here continues along the duct. ") +
          display(f, "urine") +
          " mL/min leaves both kidneys."
        : display(f, "urine") +
          " mL/min leaves both kidneys. " +
          (f.adh < 0.55
            ? "Fewer surface channels allow more water to continue down the duct."
            : "The water signal helps move channels to the surface."),
  };
}

const waterSample: Site = {
  id: "sample",
  name: "Water",
  color: "#ffdc64",
  note: "Gold marks an enlarged water molecule. The two small white atoms are hydrogen. The path is an illustration of net movement through this section.",
};
const atDuct = ductSites.filter((s) => s.id !== "return" && s.id !== "wall");
export function waterMoments(stored: boolean) {
  const start = {
    start: 0,
    at: 0.061,
    name: "In the duct",
    what: "Find the gold water molecule in the fluid above the cell.",
  };
  if (stored)
    return [
      start,
      {
        start: 0.14,
        at: 0.236,
        name: "Stored",
        what: "The blue AQP2 site is inside the cell. There is no entry here.",
      },
      {
        start: 0.36,
        at: 0.54,
        name: "Pass the cell",
        what: "The sample moves along the duct with the remaining fluid.",
      },
      {
        start: 0.68,
        at: 0.904,
        name: "Downstream",
        what: "Another site may still recover this water farther along.",
      },
    ];
  return [
    start,
    {
      start: 0.14,
      at: 0.22,
      name: "Enter AQP2",
      what: "Water enters from the duct through a channel on the upper surface.",
    },
    {
      start: 0.302,
      at: 0.417,
      name: "Inside the cell",
      what: "Water moves through the cell. The surrounding tissue draws water out by osmosis.",
    },
    {
      start: 0.55,
      at: 0.63,
      name: "Leave the cell",
      what: "Other channels, AQP3 and AQP4, allow water out on the tissue side.",
    },
    {
      start: 0.71,
      at: 0.768,
      name: "In tissue",
      what: "The water is outside the cell, still short of the small blood vessel.",
    },
    {
      start: 0.837,
      at: 0.917,
      name: "Return to blood",
      what: "The water joins plasma around the red cells and moves with blood.",
    },
  ];
}
export function waterTravelStudy(parent: string, target: string): Study | null {
  const gate = waterSite(parent.split("~")[2] ?? "");
  if (!parent.startsWith("collecting~") || !gate) return null;
  const sites = [waterSample, ...atDuct];
  const site = sites.find((s) => s.id === target);
  return {
    kind: "water-crossing",
    parent,
    back: "Back to duct",
    title: site?.name ?? "Water at site " + (gate.i + 1),
    scope: "One illustrative path",
    target: site?.id ?? "",
    sites,
    ductGate: gate.i,
    metrics: ["adh", "urine"],
    note:
      site?.note ??
      "Follow the gold molecule near this cell. The water signal controls which sites are at the surface at this minute.",
    reading: (f) =>
      "Both kidneys produce " +
      display(f, "urine") +
      " mL/min of urine. This slowed replay leaves the experiment clock in place.",
    replay: {
      name: "Water at one duct site",
      start: 0.22,
      span: 12.6,
      label: (t) =>
        waterMoments(false)
          .filter((m) => m.start <= t)
          .at(-1)!.name,
    },
  };
}
export function setWaterPath(d: Study, frame: Frame) {
  if (d.ductGate === undefined || !d.replay) return;
  d.blocked = surfaceLabel(aqp2Sites[d.ductGate], frame) === "Stored";
  const steps = waterMoments(d.blocked);
  d.replay.label = (t) => steps.filter((m) => m.start <= t).at(-1)!.name;
  if (d.blocked && !d.target)
    d.note =
      "This site is stored inside its cell. Follow the water past it. Return to the duct and try the same site at a time with a stronger water signal.";
}

const returnSites: Site[] = [
  {
    id: "tubule",
    name: "Thin limb",
    trace: "reclaimed",
    color: "#78d8ed",
    note: "Filtered fluid moves down the tube on the right. Water can leave through this stretch of its thin wall. The fluid just outside is more concentrated.",
  },
  {
    id: "tissue",
    name: "Tissue",
    trace: "reclaimed",
    note: "Water spreads through the fluid between the tubes. The long cells and fibres support this region of the kidney. The moving blue colour makes the transfer visible.",
  },
  {
    id: "vessel",
    name: "Vessel",
    trace: "reclaimed",
    color: "#f99485",
    note: "This small vessel is on its way up through the kidney. Water enters across its lining and mixes with plasma, the liquid around the red cells.",
  },
  {
    id: "cells",
    name: "Red cells",
    trace: "reclaimed",
    color: "#ff7874",
    note: "These cells stay in the blood. Look between them to see the blue tint enter the liquid and travel up the vessel.",
  },
];
export function loopReturnStudy(parent: string, target: string): Study {
  const site = returnSites.find((s) => s.id === target);
  return {
    kind: "loop-return",
    parent: /^nephron(~|$)/.test(parent) ? parent : "nephron~kidney",
    title: site?.name ?? "Water to blood",
    target: site?.id ?? "",
    note:
      site?.note ??
      "Watch blue spread from the thin tubule on the right through the tissue and into blood on the left. The two streams flow in opposite directions.",
    scope: "One enlarged example · slow replay",
    sites: returnSites,
    metrics: ["reclaimed", "gfr", "urine"],
    back: "Back to loop",
    opening: "Open both walls",
    reading: (f) => display(f, "reclaimed") + " mL/min returned to blood across both kidneys.",
  };
}

export function waterDirection(rate: number, blood: boolean) {
  const [a, b] = blood ? ["Plasma", "Tissue fluid"] : ["Tissue fluid", "Cells"];
  if (rate === 0) return "No net shift recorded";
  const amount = Math.abs(rate) < 0.05 ? "<0.1" : Math.abs(rate).toFixed(1);
  return (
    (rate > 0 ? a + " to " + b.toLowerCase() : b + " to " + a.toLowerCase()) + " · " + amount + " mL/min"
  );
}
const waterSpaces: Site[] = [
  {
    id: "plasma-shift",
    name: "Plasma and tissue",
    note: "Water moves both ways. Blue shows the net change between plasma and tissue fluid across the body. Return to plasma includes lymph. Compare 24 and 50 minutes.",
  },
  {
    id: "cell-shift",
    name: "Across the cell membrane",
    note: "Water can cross the cell membrane in both directions. Compare 50 and 100 minutes. The blue wash shows which way more water moves.",
  },
  {
    id: "vessel",
    name: "Plasma",
    trace: "plasmaGain",
    color: "#ffb093",
    note: "Plasma is the liquid around red blood cells. Water from the gut mixes here. The kidneys also take water out of circulation.",
  },
  {
    id: "tissue",
    name: "Between cells",
    trace: "betweenGain",
    color: "#6fdbdd",
    note: "This fluid bathes the cells. It can supply the blood and the cells at the same time. Return to blood includes the lymph route.",
  },
  {
    id: "interior",
    name: "Inside cells",
    trace: "cellGain",
    color: "#efbd86",
    note: "Water crosses the cell membrane both ways. Compare the net shift at 24 and 100 minutes as the drink is absorbed and urine forms.",
  },
  {
    id: "cells",
    name: "Red cells",
    trace: "plasmaGain",
    color: "#f8737b",
    note: "These red cells travel with the blood. The plasma reading describes the liquid around them. The model pools water inside all cells together.",
  },
];

const heatSpaces = waterSpaces.map((s) => {
  switch (s.id) {
    case "plasma-shift":
      return {
        ...s,
        note: "As fluid leaves the blood, water can move in from the tissue around the cells. Blue shows the net direction, including lymph returning to blood.",
      };
    case "cell-shift":
      return {
        ...s,
        note: "Water moves in both directions. As the fluid around cells becomes more concentrated, more water can move out of the cells. Compare 12 and 60 minutes.",
      };
    case "vessel":
      return {
        ...s,
        note: "The sweat glands draw water from the circulation. Compare the plasma change with the larger change in total body water.",
      };
    case "interior":
      return {
        ...s,
        note: "Cells share the loss. Watch the blue wash move from cells into the fluid around them. This amount covers cells throughout the body.",
      };
    default:
      return s;
  }
});
export function bodyWaterStudy(target: string, parent = "body", heat = false): Study {
  const fromGut = !heat && isDrainage(parent);
  const fromPore = heat && parent.split("~")[0] === "sweat";
  const spaces = heat ? heatSpaces : waterSpaces;
  const site = spaces.find((s) => s.id === target);
  return {
    kind: "body-water",
    parent: fromGut || fromPore ? parent : "body",
    title: site?.name ?? (heat ? "Where sweat comes from" : "Where water goes"),
    target: site?.id ?? "",
    sites: spaces,
    metrics: ["waterGain", "plasmaGain", "betweenGain", "cellGain"],
    back: fromPore ? "Back to pore" : fromGut ? "Back to gut veins" : "Back to body",
    opening: "Open vessel and cell",
    scope: "Whole-body changes · example tissue",
    note:
      site?.note ??
      (heat
        ? "Sweat draws from the blood. Follow the blue arrows to see how water from between cells and inside them helps replace the loss. Open the totals above for the full balance."
        : fromGut
          ? "Water from the gut mixes with the circulating blood. Tap a blue arrow to watch the exchange. The kidneys draw from this shared supply."
          : "Blue shows the net movement of water. Tap an arrow to isolate a shift. At 50 minutes, does the fluid between cells feed one side or both?"),
    reading: (f) =>
      (target === "plasma-shift" || target === "cell-shift"
        ? waterDirection(target === "plasma-shift" ? f.tissueShift : f.cellShift, target === "plasma-shift") +
          ". "
        : "") +
      (heat
        ? Math.round(f.vapor + f.runoff) + " mL of sweat has left the body. "
        : display(f, "absorbed") + " mL absorbed. ") +
      "Body water has changed by " +
      display(f, "waterGain") +
      " mL since the start.",
  };
}
