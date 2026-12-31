import { address, unpackStudy } from "./studyAddress";
import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";

// The two replays deliberately meet at shared landmarks. None of these
// phases are rates or times of absorption.
export const pathMoments: Moment[] = [
  {
    start: 0,
    at: 0.08,
    name: "Two origins",
    what: "Gold traces release from the pancreas. Teal starts under the skin of the left thigh. The replays show routes at different scales and speeds.",
  },
  {
    start: 0.17,
    at: 0.245,
    name: "Into blood",
    what: "Both samples enter blood. The map skips tiny vessels. The circles show enlarged examples inside veins.",
  },
  {
    start: 0.28,
    at: 0.36,
    name: "Different veins",
    what: "Teal rises along the inner thigh. Gold travels up the portal vein toward the liver.",
  },
  {
    start: 0.44,
    at: 0.51,
    name: "Liver first",
    what: "Gold enters the liver, which takes up some insulin. Teal passes through deeper veins of the leg and pelvis.",
  },
  {
    start: 0.646,
    at: 0.751,
    name: "Leaving the liver",
    what: "Gold now marks insulin that escaped uptake and leaves in a hepatic vein. Teal is already in the large vein behind the liver.",
  },
  {
    start: 0.884,
    at: 0.932,
    name: "Shared return",
    what: "Both routes now share the upper end of the inferior vena cava. Their blood mixes on the way to the right atrium.",
  },
  {
    start: 0.965,
    at: 0.99,
    name: "Right atrium",
    what: "Blood enters the right side of the heart. From here either sample can travel through the lungs and on to muscle.",
  },
];
const sites: Site[] = [
  {
    id: "thigh",
    name: "Thigh vein",
    color: "#66f5d8",
    note: "The great saphenous vein drains superficial tissue. The small vessels linking the fat cells to this vein are omitted.",
  },
  {
    id: "pelvis",
    name: "Deep veins",
    color: "#6fddcf",
    note: "The femoral vein continues into the pelvis as the external iliac vein. Blood joins the common iliac vein.",
  },
  {
    id: "pancreas",
    name: "Pancreas",
    color: "#ffcd80",
    note: "A beta cell releases insulin into local blood. We pick up the route in a vein draining the head of the pancreas.",
  },
  {
    id: "portal",
    name: "Portal vein",
    color: "#f4ab55",
    note: "This vein carries pancreatic blood into the liver. Blood from the thigh goes to the heart before it reaches the liver.",
  },
  {
    id: "liver",
    name: "Liver",
    color: "#f29069",
    note: "Some of the portal insulin leaves blood here. We resume in a hepatic vein after the tiny channels inside the liver.",
  },
  {
    id: "cava",
    name: "Vena cava",
    color: "#8ab6ee",
    note: "This large vein passes behind the liver. It receives blood from below and from the hepatic veins before entering the heart.",
  },
  {
    id: "heart",
    name: "Right heart",
    color: "#ffa1a3",
    note: "The right atrium receives both samples. Blood goes through the tricuspid valve to the right ventricle and then to the lungs.",
  },
];

// Encode the starting frame with the parent. A link opened midway through
// the comparison can go back to the chosen fold, site and viewing scale.
export function compareOrigins(view: string, t: number, ride: boolean) {
  const { parent, target } = unpackStudy(view);
  return address(
    "insulin-return",
    ["insulin-depot", parent, target, (ride ? "ride-" : "wide-") + Math.round(t * 1e6)].join("~"),
  );
}
export function tissueOrigin(from: string) {
  const { parent, target, sample } = unpackStudy(from);
  const mark = /^(ride|wide)-(\d{1,7})$/.exec(sample ?? "");
  return {
    view: address("insulin-depot", parent === "insulin-route" ? parent : "", target),
    phase: mark ? Math.min(1, +mark[2] / 1e6) : 0.06,
    ride: mark?.[1] === "ride",
  };
}
export function returnStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "insulin-return",
    parent: parent.startsWith("insulin-depot~") ? parent : "insulin-depot",
    back: "Back to tissue",
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "Insulin paths",
    note:
      site?.note ??
      "Do both samples visit the liver before reaching the heart? Follow the coloured bands up the actual vessel surfaces. The circles show the starting tissues, representative vein interiors and a heart cutaway.",
    scope: "Original meal · routes compared",
    metrics: ["release", "portalInsulin", "insulin"],
    reading: () =>
      "Only pancreatic insulin contributes to the meal readings. The two samples share a replay for comparison. Each colour labels a sample. Cells and proteins are enlarged separately. Speed and concentration cannot be read from these windows.",
    replay: {
      name: "Scrub insulin routes",
      span: 19,
      start: 0.08,
      label: (t) => pathMoments.reduce((label, m) => (t >= m.start ? m.name : label), pathMoments[0].name),
    },
  };
}

export function returnWindow(t: number, pancreas: boolean) {
  if (t >= 0.884)
    return pancreas ? { id: "cava", label: "Shared return" } : { id: "heart", label: "Right heart" };
  if (pancreas) {
    if (t < 0.214) return { id: "pancreas", label: "Pancreas" };
    if (t < 0.315) return { id: "pancreas", label: "Small vein" };
    if (t < 0.44) return { id: "portal", label: "Portal vein" };
    if (t < 0.646) return { id: "liver", label: "Liver cell" };
    return { id: "liver", label: "Hepatic vein" };
  }
  if (t < 0.214) return { id: "thigh", label: "Under skin" };
  if (t < 0.44) return { id: "thigh", label: "Thigh vein" };
  if (t < 0.646) return { id: "pelvis", label: "Deep veins" };
  return { id: "cava", label: "Vena cava" };
}

// A visitor can leave the paired veins to explore the common route,
// then come back through two different replays. Neither clock is time.
export type PathStop = { view: string; phase: number; before?: number };
export function pathsQuery(mark: PathStop | undefined) {
  if (!mark) return "";
  return (
    "&fromPaths=" +
    encodeURIComponent(mark.view) +
    "&pathsAt=" +
    Math.round(mark.phase * 1e6) +
    (mark.before === undefined ? "" : "&beforePaths=" + Math.floor(mark.before))
  );
}
export function pathsBookmark(p: URLSearchParams): PathStop | undefined {
  const view = p.get("fromPaths") ?? "",
    phase = p.get("pathsAt") ?? "",
    before = p.get("beforePaths");
  if (
    !/^insulin-return(?:~insulin-depot(?:!(?:insulin-route)?!(?:insulin|cell|matrix|wall|blood)?!(?:ride|wide)-\d{1,7})?)?(?:~(?:thigh|pelvis|pancreas|portal|liver|cava|heart))?$/.test(
      view,
    )
  )
    return;
  if (
    !/^\d{1,7}$/.test(phase) ||
    +phase > 1e6 ||
    (before !== null && (!/^\d{1,4}$/.test(before) || +before > 1000))
  )
    return;
  return { view, phase: +phase / 1e6, before: before === null ? undefined : +before };
}
