import { address, unpackStudy } from "./studyAddress";
import { trackedPit } from "./gastricPits";
import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import type { Case } from "./model";
import { display } from "./model";

export const juiceSteps: Moment[] = [
  {
    start: 0,
    at: 0.07,
    name: "Into the current",
    what: "The blue-green shapes are two examples of microbes that can arrive with swallowed material. Their size and color are exaggerated.",
  },
  {
    start: 0.24,
    at: 0.36,
    name: "The fluid turns",
    what: "This microbe turns with the liquid. In the whole sample, look for a slower pair just above the mucus.",
  },
  {
    start: 0.51,
    at: 0.62,
    name: "Across the surface",
    what: "Juice sweeps over the gel. In the whole sample, open the wall to see where acid meets the buffer.",
  },
  {
    start: 0.78,
    at: 0.94,
    name: "Onward",
    what: "The moving fluid carries material along the wall. Seeing a microbe pass through the stomach cannot tell us whether it will stay.",
  },
];
const pairSteps: Moment[] = [
  {
    ...juiceSteps[0],
    name: "Beside the mucus",
    what: "These two enlarged examples drift together just above the mucus. Watch the film move beneath them.",
  },
  {
    ...juiceSteps[1],
    name: "Acid arrives",
    what: "Amber marks acid in the juice. Slide toward Wall to see how far it reaches below the pair.",
  },
  {
    ...juiceSteps[2],
    name: "Below the pair",
    what: "At Wall, look for the pale band where acid meets bicarbonate. Surface cells keep a supply of bicarbonate in the turquoise layer.",
  },
  {
    ...juiceSteps[3],
    name: "After the pulse",
    what: "The amber tint fades as the pair moves on. This example cannot tell us how many stay.",
  },
];
const foodSteps: Moment[] = [
  {
    start: 0,
    at: 0.06,
    name: "One piece",
    what: "Watch the outside of this porous piece darken and swell as it takes up liquid.",
  },
  {
    start: 0.24,
    at: 0.39,
    name: "The edge loosens",
    what: "The softened edge bends. Part of the seam holds while the rest opens. Look for the pale crumb inside.",
  },
  {
    start: 0.51,
    at: 0.62,
    name: "The piece tears",
    what: "The exposed faces fit together. Rewind to see them meet. This physical tear happens at a much larger scale than a cut in a protein.",
  },
  {
    start: 0.78,
    at: 0.91,
    name: "Separate pieces",
    what: "Both pieces are still in the stomach. At the outlet, compare what happens to a large piece and a small flake when the ring opens.",
  },
];
export function gelSteps(low: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.023,
      name: "Before the pulse",
      what: "Follow the pair carried near the wet surface. Turquoise marks bicarbonate in the mucus below them. Surface cells supply it.",
    },
    {
      start: 0.05,
      at: 0.168,
      name: "Acid washes over",
      what: "Amber marks an incoming pulse of acid. The current carries the pair above the gel. The color shows where the acid goes.",
    },
    {
      start: 0.26,
      at: 0.49,
      name: "Inside the gel",
      what: "Acid spreads down. Bicarbonate spreads up. The pale band marks the zone where the two react.",
    },
    {
      start: 0.67,
      at: 0.787,
      name: "The pulse ends",
      what: low
        ? "The amber pulse is ending. With less buffer from the cells the neutralization zone moves closer to the wall."
        : "The incoming tint fades. Bicarbonate supplied below keeps a turquoise layer against the cells.",
    },
    {
      start: 0.92,
      at: 0.973,
      name: "At the cells",
      what: low
        ? "In this illustration acid reaches the cell surface. Choose Restore buffer and compare the same instant."
        : "Buffer remains at the cells. Choose Less bicarbonate to see how the same incoming pulse behaves.",
    },
  ];
}
export const sampleSteps = (target: string) =>
  target === "near" ? pairSteps : target === "flake" || target === "crumb" ? foodSteps : juiceSteps;
// A sample can open the mucus section or its buffer comparison. Keep
// the original pool paused through those nested local views.
export function overFillingPool(view: string, fromBody = false) {
  let source = unpackStudy(view);
  if (source.name === "pepsin") source = unpackStudy(source.parent);
  if (source.name !== "gastric-fluid" && source.name !== "barrier") return false;
  do {
    source = unpackStudy(source.parent);
  } while (source.name === "gastric-fluid" || source.name === "barrier");
  return (
    source.name === "swallow" &&
    source.target === "meal" &&
    (!fromBody || source.parent === "surface~esophagus~body")
  );
}
// A surface selection remains in place until the visitor explicitly
// enters. Only offer a solid-food sample when that meal is present.
export function wetSample(d?: Study | null): "juice" | "lining" | "" {
  // The sample belongs to swallowed material above the surface.
  // A pit or a secreting cell alone is never a source of microbes.
  if (d?.kind === "swallow" && d.lumen && d.arrival !== undefined && d.target === "meal") return "juice";
  if (d?.kind === "gland" && d.target === "juice") return "juice";
  if (!(d?.kind === "cutaway" && d.arrival === undefined) && !(d?.kind === "antrum" && !d.submerged))
    return "";
  return d.target === "juice" || d.target === "lining" ? d.target : "";
}

export const currentSpan = 12;

// Choosing a target preserves the camera. Only the separate follow
// action changes the frame, even when already riding another object.
export function currentDestination(target: string, food: boolean, ride: string) {
  const dest =
    food && (target === "flake" || target === "crumb")
      ? { zone: "with-flake", label: "Follow edge", target: "flake" }
      : target === "near"
        ? { zone: "with-pair", label: "Follow pair", target: "near" }
        : !ride || target === "passing"
          ? { zone: "with-current", label: "Follow drifter", target: target ? "passing" : "" }
          : undefined;
  return dest?.zone === ride ? undefined : dest;
}
// An enlarged tear, a secretion, a squeeze and an enzyme cut have
// different clocks. Keep the current in the next view's return address.
export function heldFragment(d: Study, at: number, wave: number, cut: number, ride: string) {
  const site = address("gastric-fluid", d.parent, d.target);
  const moment = [Math.round(at * 1e6), Math.round(wave * 1e6), Math.round(cut)].join("-");
  const mode = ride === "with-flake" ? "follow" : ride === "with-current" ? "drift" : "piece";
  return site + "~" + mode + "-" + moment;
}

export function fragmentOrigin(parent: string) {
  const { name, parent: source, target, sample } = unpackStudy(parent);
  if (name !== "gastric-fluid" || (target !== "crumb" && target !== "flake")) return;
  const m = /^(follow|piece|drift)-(\d{1,7})-(\d{1,7})-(\d{1,3})$/.exec(sample ?? "");
  if (!m || +m[2] > 1e6 || +m[3] > 1e6 || +m[4] > 100) return;
  return {
    view: address("gastric-fluid", source, target),
    ride: m[1] === "follow" ? "with-flake" : m[1] === "drift" ? "with-current" : "",
    at: +m[2] / 1e6,
    wave: +m[3] / 1e6,
    cut: +m[4],
  };
}

export function stomachSample(target: string, meal: boolean) {
  if (target === "juice") return { name: "In the juice", focus: "", opening: 0 };
  if (target === "lining") return { name: "Acid in mucus", focus: "", opening: 100 };
  if (target === "meal" && meal) return { name: "Watch food tear", focus: "flake", opening: 0 };
}
// Addresses belong to the enlarged section below the moving current.
export const juiceCellCount = 27;
export function juiceCell(id: string) {
  const i = /^surface-cell-([1-9]\d?)$/.exec(id);
  return i && Number(i[1]) <= juiceCellCount ? Number(i[1]) : 0;
}
// A separate replay enlarges one release. Its address holds the acid
// pulse so leaving the replay restores the exact selected cell and time.
export const gastricMucinSteps: Moment[] = [
  {
    start: 0,
    at: 0.105,
    name: "A packed granule",
    what: "The pale granule carries tightly packed mucins to the cell surface. The acid pulse is held still.",
  },
  {
    start: 0.26,
    at: 0.38,
    name: "A pore opens",
    what: "The granule membrane joins the cell membrane. Watch the narrow opening widen.",
  },
  {
    start: 0.45,
    at: 0.585,
    name: "Mucins expand",
    what: "The contents meet water outside the cell. Look for the strands uncoiling as the pocket empties.",
  },
  {
    start: 0.76,
    at: 0.935,
    name: "Into the gel",
    what: "Hydrated mucins spread over the lining. Bicarbonate in this layer helps neutralize incoming acid.",
  },
];
export function mucinAddress(place: NonNullable<Study["mucin"]>, target: string, low: boolean) {
  return (
    address("gastric-fluid", place.pool, target) +
    (target ? "~" : "~~") +
    "release-" +
    place.cell +
    "-" +
    Math.round(place.at * 1e6) +
    (low ? "-low" : "")
  );
}
function releaseStudy(pool: string, target: string, sample: string): Study | undefined {
  const m = /^release-([1-9]\d?)-(\d{1,7})(-low)?$/.exec(sample);
  if (!m || Number(m[1]) > juiceCellCount || Number(m[2]) > 1e6) return;
  const cell = Number(m[1]),
    at = Number(m[2]) / 1e6,
    low = !!m[3];
  const sites: Site[] = [
    {
      id: "packet",
      name: "Mucin granule",
      color: "#ffe9ae",
      note: "A tiny membrane surrounds a supply of packed, water-loving proteins. Watch them slip out through the opening.",
    },
    {
      id: "rim",
      name: "Cell membrane",
      color: "#f59f89",
      note: "The granule joins the cell surface here. The opening connects its contents to the fluid outside.",
    },
    {
      id: "strands",
      name: "Hydrated mucus",
      color: "#b9f5df",
      note: "Mucins take up water and expand into an interwoven gel. Its bicarbonate helps keep acid away from the cells.",
    },
    {
      id: "stores",
      name: "Stored granules",
      color: "#edbb87",
      note: "More packets sit beneath the surface of this cell. Only the central release is playing.",
    },
  ];
  const hit = sites.find((s) => s.id === target);
  return {
    kind: "gastric-fluid",
    byGel: true,
    blocked: low,
    mucin: { cell, at, pool },
    parent: address("gastric-fluid", pool, "surface-cell-" + cell) + (low ? "~gel-low" : "~gel"),
    target: hit?.id ?? "",
    sites,
    back: "Cell " + cell,
    title: hit?.name ?? "One mucus release",
    scope: "Surface cell " + cell + " · slowed illustration",
    note:
      hit?.note ??
      "Follow a pale granule up to the surface. Watch its contents unfurl into mucus above the cell.",
    metrics: [],
    reading: () =>
      "The acid pulse is held at " +
      Math.round(at * 100) +
      "%. This enlarged example slows the release. Changing the assumed buffer supply leaves the mucus motion alone.",
    replay: {
      name: "Scrub one mucus release",
      span: 8.4,
      start: 0.105,
      label: (t) =>
        gastricMucinSteps.reduce((s, step) => (t >= step.start ? step.name : s), gastricMucinSteps[0].name),
    },
  };
}
export function juiceStudy(id: Case, parent: string, target: string, sample?: string): Study {
  if (parent.startsWith("gastric-fluid~") && sample?.startsWith("release-")) {
    const held = releaseStudy(parent, target, sample);
    if (held) return held;
  }
  const byGel = parent.startsWith("gastric-fluid~") && (sample === "gel" || sample === "gel-low"),
    blocked = byGel && sample === "gel-low";
  const sites: Site[] = [
    {
      id: "passing",
      name: "Drifting microbe",
      color: "#74dac9",
      note: byGel
        ? "This enlarged example tumbles as juice flows over the wall. Return to Whole sample to follow it."
        : "This enlarged example turns as fluid carries it along. Watch its two ends trade places against the fold.",
    },
    {
      id: "near",
      name: "Near the mucus",
      color: "#b2e5c3",
      note: byGel
        ? "The pair stays in the juice. Look just below the pair for the pale band where acid meets bicarbonate."
        : "The pair drifts more slowly than the microbe higher up. Watch the protective layer underneath as the current moves past.",
    },
    {
      id: "gel",
      name: "Mucus",
      color: "#e68a89",
      note: byGel
        ? "This gel holds bicarbonate near the cells. The pale band moves as acid above meets the buffer rising from below. Choose Probe mucus to sample any depth."
        : "Mucus holds bicarbonate near the cells. Slide toward Wall. Amber shows acid and turquoise shows bicarbonate. The pale band is where they react.",
    },
    {
      id: "juice",
      name: "Gastric juice",
      color: "#ffbb68",
      note: byGel
        ? "Amber marks incoming acid in the moving juice. The tint illustrates the flow. You cannot read pH from this color."
        : "Stomach contractions move liquid and suspended material. The fine streaks show the current. Acid itself has no visible color.",
    },
  ];
  if (id === "meal")
    sites.push(
      {
        id: "crumb",
        name: "Meal fragment",
        color: "#ffc375",
        note: "Juice wets this porous piece. The current pulls a softer edge away and carries small flakes from the surface. A piece breaking apart is different from an enzyme cutting a protein.",
      },
      {
        id: "flake",
        name: "Loose edge",
        color: "#f8e0a7",
        note: byGel
          ? "The softer edge tears as the current pulls on it. Return to Whole sample to follow it."
          : "The current pulls a wet edge away. Watch the pale faces separate, then rewind to fit them together. This is one example of food breaking up in the stomach.",
      },
    );
  sites.push(
    {
      id: "lining",
      name: "Surface cells",
      color: "#e7817c",
      note: "Pale packets at the cell tops release mucus. Look for the wisps spreading above them. Turquoise marks bicarbonate from these cells. Amber marks acid arriving from above.",
    },
    {
      id: "blood",
      name: "Blood supply",
      color: "#d74858",
      note: "Blood passes below the surface cells. It supplies oxygen and nutrients. The red cells stay on this side of the lining.",
    },
  );
  const shown = byGel
    ? sites.filter((s) => s.id === target || !["passing", "crumb", "flake", "blood"].includes(s.id))
    : sites;
  const cell = byGel ? juiceCell(target) : 0;
  const chosen = shown.find((s) => s.id === target);
  const phases = byGel ? gelSteps(blocked) : sampleSteps(target);
  return {
    kind: "gastric-fluid",
    byGel,
    blocked,
    parent: parent || "antrum~cutaway~juice",
    target: cell ? target : (chosen?.id ?? ""),
    targetGroup: cell ? "lining" : undefined,
    sites: shown,
    opening: "Open the mucus layer",
    back: byGel
      ? "Whole sample"
      : parent.startsWith("swallow~")
        ? "Back to filling"
        : parent.startsWith("gland~")
          ? "Back to gland"
          : parent.startsWith("barrier")
            ? "Back to mucus"
            : trackedPit(parent.split("~")[3])
              ? "Back to stream"
              : parent.startsWith("cutaway") && parent.split("~")[3] === "inside"
                ? "Back to pool"
                : parent.startsWith("cutaway")
                  ? "Back to cutaway"
                  : "Back inside",
    title: cell
      ? "Surface cell " + cell
      : (chosen?.name ?? (byGel ? "Acid at the gel" : "Carried in gastric juice")),
    note: cell
      ? "The pale packets at the top hold material for mucus. Watch it spread above the cell. Turquoise shows the separate supply of bicarbonate."
      : (chosen?.note ??
        (byGel
          ? "Amber shows acid arriving from above. Turquoise marks the buffer supplied below. Tap a cell along the bottom to inspect it."
          : "Look for a drifting microbe and a pair near the mucus. The cell higher in the liquid turns with the current. Tap either, or travel with the first.")),
    scope: "Stomach · illustrated sample",
    metrics: [],
    reading: (f) =>
      byGel
        ? (blocked ? "12% of the example bicarbonate supply. " : "Usual example supply. ") +
          "This is a local illustration. It cannot show infection, tissue damage or measured acidity."
        : id === "meal" && (target === "crumb" || target === "flake")
          ? f.stomachProtein > 0.025
            ? display(f, "stomachPeptides") +
              " g of the " +
              display(f, "stomachProtein") +
              " g of protein still in the stomach is in shorter chains. Rewinding a tear leaves that amount unchanged."
            : display(f, "stomach") + " g of carbohydrate remains. This replay does not empty the stomach."
          : (id === "meal"
              ? display(f, "stomach") + " g of carbohydrate remains in the stomach. "
              : id === "drink"
                ? display(f, "water") + " mL of this drink remains. "
                : "") + "Microbes are examples. No species, counts or infection are inferred.",
    replay: {
      name: "Scrub the current",
      span: currentSpan,
      start: 0.39,
      label: (t) => phases.reduce((s, step) => (t >= step.start ? step.name : s), phases[0].name),
    },
  };
}
