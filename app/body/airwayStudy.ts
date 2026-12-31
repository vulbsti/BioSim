import { cellOnFilm } from "./airwayRow";
import type { Study, Site } from "./depth";
import { address, unpackStudy } from "./studyAddress";
import { cellCount, cellId } from "./oxygenCarrier";
import { airwayOrigin, branchTo } from "./bronchialRoutes";
const parts: Site[] = [
  {
    id: "muscle",
    name: "Muscle",
    color: "#f17f74",
    note: "Bands of smooth muscle wrap around the airway. Tighten them and the lining folds inward, leaving less room for air to pass.",
  },
  {
    id: "lining",
    name: "Lining",
    color: "#f5b28f",
    note: "This layer of cells separates inhaled air from deeper tissue. Its folds grow more pronounced as the muscle closes around it.",
  },
  {
    id: "mucus",
    name: "Mucus",
    color: "#bde2cb",
    note: "The green mucus traps dust. Below it, the hairs move through a watery layer. In Side view the film moves left toward the throat, even when air reverses.",
  },
  {
    id: "cilia",
    name: "Cilia",
    color: "#f6dca4",
    note: "The hairs push mucus toward the throat, then bend back below it. In Side view, tap a tuft or choose One cell to follow its stroke. Five slow sweeps stand in for many faster strokes.",
  },
  {
    id: "stream",
    name: "Air",
    color: "#78deff",
    note: "Air moves in and out. Blue sweeps inward, amber outward. This colour traces the air’s direction. Watch it lag when you tighten the wall.",
  },
  {
    id: "sacs",
    name: "Air sacs",
    color: "#e796a5",
    note: "Choose Upper or Lower to inspect a branch, then Duct for its air pockets. Narrowing this small airway slows filling and emptying. The illustration skips several branches.",
  },
];
// Six particles per lane plus a new arrival from the far end.
export const fleckId = (value: string) => {
  const m = /^dust-([1-9]\d?)$/.exec(value);
  return m && +m[1] <= 84 ? +m[1] : 0;
};

export const filmFleck = (zone: string) => (zone.startsWith("film-") ? fleckId("dust-" + zone.slice(5)) : 0);

// Hold the current stroke and its fleck while the air keeps reversing.
// Older links without a timestamp start at the beginning of the stroke.
export function ciliaSetting(at?: number) {
  if (at === undefined) return "";
  const n = Math.round(at * 1e6);
  return n ? "still-" + n : "still";
}
export function airwayStudy(parent: string, target: string, sample?: string): Study {
  const held = /^still-([1-9]\d{0,5}|1000000)$/.exec(sample ?? "");
  const ciliaAt = sample === "still" ? 0 : held ? Number(held[1]) / 1e6 : undefined;
  const stopped = ciliaAt !== undefined;
  const grain = fleckId(target);
  const tuft = cellOnFilm(target);
  const arm = target === "upper" || target === "lower";
  const s = parts.find((p) => p.id === target);
  return {
    kind: "bronchiole",
    parent: parent || "activity",
    blocked: stopped,
    ciliaAt,
    target: grain || arm || tuft ? target : (s?.id ?? ""),
    targetGroup: grain ? "mucus" : arm ? "sacs" : undefined,
    title: tuft
      ? "Ciliated cell"
      : grain
        ? "Dust fleck " + grain
        : arm
          ? target === "upper"
            ? "Upper branch"
            : "Lower branch"
          : (s?.name ?? "Inside a small airway"),
    note: tuft
      ? (stopped
          ? "The hairs and the film are held together. Restart the cilia to watch this one cell work. "
          : "These hairs reach into the green film as they push left toward the throat. They bend low on the way back. ") +
        "The amber cluster just under the roots shows mitochondria. They help supply energy for beating."
      : stopped && (grain || (!s && !arm) || s?.id === "mucus" || s?.id === "cilia")
        ? "The cilia are still. The trapped dust and film stay where you stopped them even as the air reverses. Restart the cilia to see their position at the current breath phase. This example leaves out coughing and other ways mucus moves."
        : grain
          ? "This fleck is caught in mucus. Ride with it or choose Side view to watch cilia push the film left toward the throat, even while you breathe in. Stop the cilia to compare the same breath."
          : arm
            ? "In Look down, choose Enter to travel through this opening. Duct shows the pockets farther on. Both branches share one breath. Several smaller forks are omitted."
            : (s?.note ??
              "Narrow the tube. See the lining fold inward and the sacs expand less with each breath. Choose Look down. Ride to the fork, then tap the upper or lower opening. This example skips several generations of branches."),
    back: parent.startsWith("air-entry~") ? "Back to branch" : "Back to lungs",
    metrics: ["breaths", "tidal", "ventilation"],
    scope: "Both lungs",
    sites: parts,
    reading: () =>
      "Narrowing changes only this small airway example. Both lungs keep the original experiment’s readings.",
  };
}
const passages: Site[] = [
  {
    id: "rims",
    name: "Entrances",
    color: "#ffbb92",
    note: "The rings outline the mouths of neighboring air pockets. Together they form the edge of this passage. Look down the duct to see the openings on every side.",
  },
  {
    id: "pockets",
    name: "Air pockets",
    color: "#ea907b",
    note: "These pockets are alveoli. Their walls stretch as air arrives. Select Air sac to examine a shared wall and see oxygen pass into a capillary.",
  },
  {
    id: "sleeve",
    name: "Outer surface",
    color: "#d35551",
    note: "Close the cut to see the pockets packed together around the passage. The fine pattern represents small blood vessels at the exchange surface.",
  },
  {
    id: "stream",
    name: "Air",
    color: "#78deff",
    note: "Blue marks air entering the pockets. Amber marks air leaving. Try 45% of the breath and change the upstream opening. Can air still be coming in here after exhalation begins elsewhere?",
  },
];
// Display numbers identify the same opening across cuts and breaths.
// They are local to this example, never patient or atlas identifiers.
const airAddress = /^pocket-([1-9]|[1-3][0-9]|4[0-8])(?:-red-([1-9]|1[01]))?$/;
export function pocketId(target: string) {
  return Number(airAddress.exec(target)?.[1] ?? 0);
}
export function pocketCell(target: string) {
  return Number(airAddress.exec(target)?.[2] ?? 0);
}
// Choose the sample closest to this point along the central capillary.
// Phase and offset are fractions of one replay, just as in the enlarged wall.
export function wallSample(pocket: number, phase: number, station = 0.5) {
  const slot = Math.round((station - phase) * cellCount);
  return "pocket-" + pocket + "-red-" + (1 + (((slot % cellCount) + cellCount) % cellCount));
}

// A path shortcut should arrive at the same sample as opening the tissue.
// Treat the exact parent as the source. Even two pockets under one bronchus
// or two patches on one tree may represent different local comparisons.
export function breathDestination(view: string, destination: string, saved?: string) {
  const to = unpackStudy(destination).name;
  const current = unpackStudy(view);
  const back = current.name === "hemoglobin" ? current.parent : view;
  const here = unpackStudy(back);
  const prior = saved ? unpackStudy(saved) : undefined;
  const fallback = saved ?? destination;
  if (to === "activity" && here.name === "air-sac") {
    const source = unpackStudy(here.parent);
    if (source.name === "bronchiole" || source.name === "alveoli" || airwayOrigin(here.parent)) {
      if (source.name === "bronchiole" && saved === source.parent) return saved;
      return here.parent;
    }
    return fallback;
  }
  if (to !== "air-sac" && to !== "hemoglobin") return fallback;
  if (here.name === "air-sac" && to === "air-sac") return back;
  let parent = "";
  if (
    here.name === "alveoli" ||
    here.name === "bronchiole" ||
    (here.name === "activity" && airwayOrigin(back))
  )
    parent = back;
  if (here.name === "air-entry") {
    if (!here.sample?.startsWith("to-") && (here.target === "left-main" || here.target === "right-main"))
      parent = address("bronchiole", address("air-entry", back) + "~~to-" + branchTo(here.target));
    else if (airwayOrigin(back)) parent = address("bronchiole", back);
  }
  if (!parent && here.name !== "air-sac") return saved && airwayOrigin(saved) ? destination : fallback;
  const cell = here.name === "alveoli" ? pocketCell(here.target) : 0;
  const sac = here.name === "air-sac" ? back : address("air-sac", parent, cell ? "red-" + cell : "");
  if (to === "air-sac")
    return prior?.name === to && prior.parent === parent && (!cell || prior.target === "red-" + cell)
      ? saved!
      : sac;
  if (prior?.name === to && prior.parent === sac) return saved!;
  const sample = cellId(unpackStudy(sac).target);
  return address("hemoglobin", sac) + (sample ? "~~here" : "");
}

export function ductStudy(parent: string, target: string): Study {
  const single = pocketId(target),
    cell = pocketCell(target);
  const picked = passages.find((p) => p.id === target);
  const origin = unpackStudy(parent);
  const arm =
    origin.name === "bronchiole" && (origin.target === "upper" || origin.target === "lower")
      ? origin.target
      : undefined;
  return {
    kind: "alveoli",
    ductArm: arm ?? "upper",
    // Direct duct links can start without a named bronchus. Selecting
    // a pocket must keep that sample's airway setting through the sac.
    parent:
      origin.name === "bronchiole"
        ? parent
        : address(
            "bronchiole",
            origin.name === "activity" || origin.name === "air-entry" ? parent : "activity",
            "sacs",
          ),
    target: single ? target : (picked?.id ?? ""),
    targetGroup: single ? "pockets" : undefined,
    sites: passages,
    back: "Back to airway",
    opening: "Open alveolar duct",
    title: cell
      ? "Cell " + cell + " · pocket " + single
      : single
        ? "Air pocket " + single
        : (picked?.name ??
          (arm ? (arm === "upper" ? "Upper" : "Lower") + " branch · duct" : "Inside an alveolar duct")),
    note: cell
      ? "Follow the marked blood sample along the wall. As oxygen enters, its content rises. Enlarge the same cell to see oxygen cross the lining. Cell size and timing are illustrative."
      : single
        ? "Blue marks air entering, amber marks it leaving. At the rim, tap a red cell crossing the middle of the wall or choose Blood. Then enlarge the cell to see oxygen enter."
        : (picked?.note ??
          (arm
            ? "These pockets belong to the " + arm + " branch you chose. "
            : "Air reaches these pockets through one passage. ") +
            "Tap an opening, then choose At rim. Follow the breath or switch to Section to see the outside."),
    metrics: cell ? ["venousContent", "content", "capacity"] : ["breaths", "tidal", "ventilation"],
    scope: cell ? "Blood entering and leaving" : "Both lungs",
    reading: () =>
      cell
        ? "The cell stands for one blood sample. The local airway control changes the illustrated airflow. Oxygen content comes from the whole-body model."
        : "This example follows the selected airway. Narrowing it changes the local movement of air. The figures above cover both lungs.",
  };
}
