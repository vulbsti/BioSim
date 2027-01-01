import type { Study, Site } from "./depth";
import { betaNumber } from "./isletSites";
import type { Moment } from "./replaySteps";
import { display } from "./model";
const sites: Site[] = [
  {
    id: "packet",
    name: "Granule",
    color: "#61cfbd",
    trace: "release",
    note: "A membrane sac holds insulin in a dense core. The clear space around the core is part of the same sac.",
  },
  {
    id: "reserve",
    name: "Nearby sacs",
    color: "#86b7a8",
    note: "Other granules still hold insulin. Notice the lighter space between each dense core and its membrane. Only the enlarged sac opens in this replay.",
  },
  {
    id: "trigger",
    name: "Calcium",
    color: "#afbeff",
    trace: "glucose",
    note: "After glucose changes the cell’s electrical activity, channels open. Calcium enters and helps trigger release from a ready granule.",
  },
  {
    id: "pore",
    name: "Fusion pore",
    color: "#ffbd85",
    trace: "release",
    note: "The two membranes join. A widening opening lets insulin into the space next to the vessel. Compare the same instant with this sac held shut.",
  },
  {
    id: "matrix",
    name: "Matrix",
    color: "#deab88",
    note: "A fine mesh of proteins supports the capillary. Insulin travels through fluid among these fibres on its way to the vessel wall.",
  },
  {
    id: "wall",
    name: "Vessel wall",
    note: "A thin layer of cells separates the tissue space from blood. The enlarged windows represent openings in this lining.",
  },
  {
    id: "insulin",
    name: "Insulin",
    color: "#58ebcd",
    trace: "insulin",
    note: "Teal ribbons trace insulin leaving this sac. Once inside the capillary it travels toward the liver. The brightest ribbon represents one molecule enlarged for tracking.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#e98779",
    trace: "insulin",
    note: "Red cells pass even if this granule stays closed. The insulin travels in the liquid around them.",
  },
];
export function betaSteps(held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.082,
      name: "Approach",
      what: "A storage sac moves toward the cell surface facing the capillary.",
    },
    {
      start: 0.156,
      at: 0.225,
      name: "Calcium",
      what: "Violet channels admit calcium. The electrical signal has already reached the cell surface.",
    },
    {
      start: 0.277,
      at: 0.333,
      name: held ? "Held shut" : "Fusion",
      what: held
        ? "The same calcium signal arrives but the two membranes stay separate."
        : "The sac joins the cell surface. Look for the small opening at the join.",
    },
    {
      start: 0.371,
      at: 0.473,
      name: held ? "Still full" : "Release",
      what: held
        ? "The core remains inside this one sac. Allow fusion to see its contribution."
        : "Insulin leaves the core through the widening neck. It has yet to reach the blood.",
    },
    {
      start: 0.553,
      at: 0.636,
      name: held ? "No crossing" : "Into blood",
      what: held
        ? "The lining still has openings but this packet never reaches them."
        : "Teal insulin passes through the vessel lining as the empty sac flattens.",
    },
    {
      start: 0.758,
      at: 0.806,
      name: held ? "Blood alone" : "To the liver",
      what: held
        ? "Blood passes without this packet. Other beta cells are unaffected."
        : "Blood carries the released insulin toward the liver. The cell surface is continuous again.",
    },
  ];
}
export function betaStudy(parent: string, target: string, held: boolean): Study {
  const n = betaNumber(parent.split("~")[2] ?? "");
  const moments = betaSteps(held);
  const site = sites.find((s) => s.id === target);
  return {
    kind: "beta-release",
    parent: parent || "islet",
    back: "Back to islet",
    sites,
    target: site?.id ?? "",
    blocked: held,
    title: site?.name ?? (n ? "Cell " + n + " · one release" : "One insulin release"),
    note:
      site?.note ??
      (held
        ? "We held one sac shut. Switch back at the same moment to see what would have reached the blood."
        : "Watch a single storage sac join the cell surface. Choose Ride along to follow the bright insulin ribbon through the vessel wall."),
    scope: "Pancreas and blood",
    metrics: ["release", "insulin", "glucose"],
    reading: (f) =>
      "The whole pancreas releases " +
      display(f, "release") +
      "× baseline. Holding this one illustrated sac affects only the replay.",
    replay: {
      name: "One insulin release",
      span: 12.8,
      start: 0.477,
      label: (t) => moments.filter((m) => m.start <= t).at(-1)!.name,
    },
  };
}
