import * as T from "three";
import { panelInset } from "./panelInset";
import { absorptionEye, fatRelease, leaveCell } from "./absorptionStudy";
import { finalSite, type GlucoseSample } from "./recruitment";
import type { Region } from "./organs";
import type { BodyMeshes } from "./anatomy";
import type { Piece } from "./explore";
import { metabolicStudy } from "./metabolism";
import type { InteriorScene } from "./tissue";
import { addingMealSugar, type Frame, type Metric } from "./model";

// Approach the brush with the sample, hold the cell still through
// uptake and release, then travel down the vessel.
// Only the lens moves. The tracked point remains the true cargo.
export function frameAbsorption(out: T.Vector3, sample: T.Vector3) {
  const descent = T.MathUtils.smoothstep(16 - sample.y, 0, 23);
  const approach = T.MathUtils.clamp(sample.x - 22.4, 0, 16.9);
  return out.set(16.65 + 0.806 * approach, 17.55, 0.1).lerp(sample, descent);
}

// Keep the incoming micelle in view until its contents separate. Hold
// the framing through the cell, then widen to include the right vessel.
export function crossingSpan(t: number, fat: boolean, showRow = false) {
  const { smoothstep, lerp } = T.MathUtils;
  const enter = fat ? smoothstep(t, 0.13, 0.315) : smoothstep(t, 0.045, 0.21);
  return lerp(
    fat ? 33 : 31,
    // Keep the nearest cells on both sides while the primary sugar
    // travels about half the diameter of the round opening.
    showRow ? 19 : 16.7,
    enter * (1 - smoothstep(t, fat ? fatRelease : leaveCell, 0.665)),
  );
}

// Both lenses use the same pose, even if the blood loads differ. Widen
// towards the receiving fold while oxygen is crossing the wall. Look
// into the moving cell from upstream at entry and exit.
export function aimAtOxygen(
  lens: T.PerspectiveCamera,
  out: T.Vector3,
  sample: NonNullable<InteriorScene["oxygenSample"]>,
) {
  const { smoothstep, lerp } = T.MathUtils;
  const q = sample.transit;
  const open = smoothstep(q, 0.08, 0.69) * (1 - smoothstep(q, 1.13, 1.57));
  const span = lerp(1.17, 1.05 + sample.center.distanceTo(sample.receiver), open);
  const range = span / (2 * Math.tan((lens.fov * Math.PI) / 360));
  out.lerpVectors(sample.center, sample.receiver, 0.425 * open);
  lens.position
    .set(lerp(lerp(-1.48, -0.93, smoothstep(q, 0.8, 1.54)), -0.65, open), 0.065, 1)
    .setLength(range)
    .add(out);
  lens.lookAt(out);
}

// Same live tissue objects as the corresponding detail views. Draw them
// into one reusable buffer with the existing GL context, then composite
// above the atlas. The buttons use exactly the same centre and diameter.
export const windows = [
  { key: "pancreas", kind: "islet", point: [-25, 1111, 22], scale: 258, name: "Pancreas" },
  { key: "muscle", kind: "reserve", point: [75, 665, 34], scale: 111, name: "Muscle" },
] as const;
// Two sites on the atlas surfaces. Each label reports the amount
// for the entire organ or muscle compartment. Keep both samples at a
// fixed scale while the tagged deposits change on the experiment clock.
const storageWindows = [
  {
    key: "liver-store",
    kind: "lobule",
    name: "Liver",
    label: "Enter liver glycogen stores",
    parent: "body",
    target: "",
    point: [-78.4, 1195.1, 79.8],
    scale: 77,
    offset: [7, 10, 0],
    metric: "mealLiver",
  },
  {
    key: "muscle-store",
    kind: "reserve",
    name: "Muscle",
    label: "Enter muscle glycogen stores",
    parent: "body",
    target: "",
    point: [101.1, 981.3, 67.9],
    scale: 78,
    offset: [0, -2, 0],
    metric: "mealMuscle",
  },
] as const;
// Use the same open capillary and white fat cells in both windows.
// Only the first projection advances the illustrative local motion.
// The anchors are atlas points on an abdominal vessel and the skin.
// There is no estimate of regional fat distribution.
const capillary = { kind: "adipose", point: [-75.4, 1143.7, 83.8], offset: [-3, 26, 27], scale: 51 } as const;
const tissue = { kind: "adipose", point: [81.1, 992.6, 82.2], posed: true } as const;
const fatTransit = [
  {
    ...capillary,
    key: "fat-blood",
    metric: "fatInBlood",
    name: "Blood",
    label: "Enter the fat-carrying capillary",
    parent: "transit",
    target: "blood",
  },
  {
    ...tissue,
    key: "fat-field",
    metric: "fatAtTissues",
    name: "Tissues",
    label: "Inspect the released fatty acids",
    parent: "transit",
    target: "uptake",
    offset: [-5, 6, 14],
    scale: 74,
  },
] as const;
const fatStorage = [
  {
    ...capillary,
    key: "fat-transfer",
    metric: "fatChange",
    name: "Net storage",
    label: "Watch the transfer into fat cells",
    parent: "storage",
    target: "",
    offset: [-6, 11, 20],
    scale: 82,
  },
  {
    ...tissue,
    key: "fat-oil",
    metric: "fatReserve",
    name: "Stored",
    label: "Enter a fat droplet",
    parent: "storage",
    target: "droplet-9",
    offset: [-6, -22, 10],
    scale: 81,
  },
] as const;
// Two projections of the same fibre. The first shows free amino acids
// reaching the fibre, the second the rate entering the tagged reserve.
const muscleDelivery = [
  {
    key: "muscle-blood",
    kind: "muscle-amino",
    name: "Muscle blood",
    metric: "muscleAminoBlood",
    label: "See amino acids in muscle blood",
    parent: "protein-body",
    target: "blood",
    point: [-77.4, 1135.5, 97.7],
    offset: [0, 23, 1],
    scale: 48,
  },
  {
    key: "muscle-protein",
    kind: "muscle-amino",
    name: "New protein",
    metric: "proteinGain",
    label: "See muscle build protein",
    parent: "protein-body",
    target: "",
    point: [101.1, 981.3, 67.9],
    offset: [0, -15, 3],
    scale: 50,
    posed: true,
  },
] as const;
export function mealSamples(place?: string) {
  if (place === "proteinStore") return muscleDelivery;
  if (place === "glycogen") return storageWindows;
  if (place === "fatTransit") return fatTransit;
  if (place === "fatStore") return fatStorage;
}
export const liverWindows = [
  { key: "liver", kind: "sinusoids", point: [-64, 1193, 43], scale: 116, name: "Liver" },
  windows[1],
] as const;
// Look at the receiving tract in the same lobule that the full
// liver view opens. Keep the pancreas on the left at its usual scale.
export const portalWindows = [
  windows[0],
  { ...liverWindows[0], offset: [44.85, -1.93, 0], scale: 28.7 },
] as const;
// The open liver and the edge view use the same example portal inlet.
export function portalWindow(w: number, h: number, at: T.Vector3) {
  const side = Math.floor(Math.min(w * 0.335, h * 0.3, 188));
  if (side < 64) return;
  const cx = w - Math.max(62, side * 0.5 + Math.min(20, w * 0.029)),
    cy = h - side * 0.5 - 24;
  return {
    ...portalWindows[1],
    key: "portal-unit",
    point: at.toArray(),
    posed: true,
    offset: [45.22, 0, 0],
    direction: [0.074, -0.16, 1],
    scale: 31,
    slot: { side, cx, cy },
  } as const;
}

const veins = {
  key: "liver",
  kind: "caval-return",
  point: [-25, 1222, 8],
  name: "Hepatic veins",
  offset: [-22, 1240, 13],
  direction: [-0.72, -0.12, 1],
  scale: 204,
  posed: true,
} as const;
const rightHeart = {
  key: "heart",
  kind: "chambers",
  point: [6, 1297, 12],
  name: "Right heart",
  offset: [-15, -23, 19],
  direction: [0.37, 0.88, 0.39],
  scale: 125,
  posed: true,
} as const;
const leftHeart = {
  ...rightHeart,
  offset: [21, -25, -7],
  name: "Left heart",
  point: [40, 1297, 12],
} as const;
export const gutEntryWindow = {
  key: "food-gut",
  kind: "villus",
  point: [63, 1031, 78],
  scale: 28,
  follow: true,
  posed: true,
  direction: absorptionEye,
} as const;
export const mealLiverWindow = {
  key: "food-liver",
  kind: "sinusoid-wall",
  point: liverWindows[0].point,
  scale: 6.3,
  follow: true,
  posed: true,
  direction: [0.035, 0.086, 1],
} as const;
export const muscleEntryWindow = {
  key: "food-muscle",
  kind: "uptake",
  point: windows[1].point,
  scale: 16.3,
  follow: true,
  posed: true,
  direction: [0.022, 0.08, 1],
} as const;
export const exchangeWindow = {
  ...muscleEntryWindow,
  kind: "amino-exchange",
  scale: 10.3,
  direction: [0, 0, 1],
} as const;
export const lungMealWindow = {
  key: "food-lung",
  kind: "meal-lung",
  point: [-69, 1378, -27],
  scale: 1.52,
  posed: true,
} as const;
export function mealHeartWindow(side: "rv" | "lv") {
  return { ...(side === "rv" ? rightHeart : leftHeart), key: "food-pump" } as const;
}
const pulmonary = {
  key: "lungs",
  kind: "lung-loop",
  point: [-69, 1350, -27],
  name: "Lung vessels",
  offset: [0, 1302, -4],
  direction: [0.1, 0.14, 1],
  scale: 292,
  posed: true,
} as const;
const chestWindows = {
  tricuspid: [veins, rightHeart],
  pulmonary: [rightHeart, pulmonary],
  mitral: [pulmonary, leftHeart],
  aortic: [
    leftHeart,
    {
      ...windows[1],
      kind: "insulin-arrival",
      name: "At muscle",
      scale: 68,
      offset: [-1, 31, 4],
      posed: true,
    },
  ],
} as const;
const releaseWindows = [
  { ...windows[0], name: "Beta cell 5", offset: [-1, 6, 3], scale: 69, posed: true },
  {
    ...windows[0],
    key: "packet",
    kind: "beta-release",
    name: "One granule",
    offset: [-1.6, -0.43, 0],
    direction: [0.022, 0.107, 1],
    scale: 21.5,
    posed: true,
  },
] as const;
const uptakeWindows = [
  { ...windows[0], scale: 138, offset: [-3, 1, 0] },
  { ...windows[1], kind: "uptake", scale: 58, offset: [7, -4, 0], posed: true },
] as const;
// In the journey hold two patches of the same muscle membrane. The
// separate sensitivity comparison still pairs pancreas and muscle.
const muscleWindows = [
  {
    ...uptakeWindows[1],
    key: "muscle-receptor",
    region: "muscle",
    name: "Receptor",
    scale: 37,
    offset: [-26, 7, -1.4],
  },
  { ...uptakeWindows[1], name: "Muscle", scale: 53, offset: [12, -9.25, -0.4] },
] as const;
// Keep one window on the whole fibre while the other shows an
// illustrative addition. Both lines lead to the same muscle.
const additionWindows = [
  windows[1],
  {
    ...windows[1],
    key: "addition",
    region: "muscle",
    kind: "branch-tip",
    name: "One branch",
    scale: 3.83,
    offset: [-0.8, -0.24, 0],
    posed: true,
  },
] as const;
const inflowWindows = [
  { ...portalWindows[0], posed: true },
  { ...portalWindows[1], posed: true },
] as const;
const captureWindows = [
  {
    ...liverWindows[0],
    kind: "insulin-capture",
    name: "Liver cell",
    scale: 94,
    offset: [12, -18, 0],
    posed: true,
  },
  {
    ...liverWindows[0],
    kind: "insulin-capture",
    key: "receptor",
    region: "liver",
    name: "One receptor",
    scale: 36,
    follow: true,
    posed: true,
  },
] as const;
export function insulinWindows(
  liver?: "in" | "out",
  valve?: keyof typeof chestWindows,
  stop?: Metric | "response",
  frame?: Frame,
  source?: import("./InsulinJourney").SignalReplay["source"],
  ring?: GlucoseSample,
  phase = 0,
  vein?: { point: readonly number[]; lens?: T.PerspectiveCamera },
  joined = false,
) {
  if (valve === "tricuspid" && joined)
    return [
      {
        ...veins,
        name: "Vena cava",
        point: [-17, 1256, 12],
        offset: undefined,
        direction: undefined,
        scale: 2.56,
        follow: true,
      },
      rightHeart,
    ] as const;
  if (valve) return chestWindows[valve];
  if (stop === "release" && frame && frame.release > 0) return releaseWindows;
  if (stop === "action") {
    if (!ring) return muscleWindows;
    // Stay with the vesicle as it rises, then show the same membrane
    // site in both runs, including when its carrier never arrives.
    const u = T.MathUtils.smoothstep(phase, 0.47, 0.811);
    const { x, z } = finalSite(ring);
    return [
      muscleWindows[0],
      {
        ...muscleWindows[1],
        scale: 53 - 24 * u,
        offset: [T.MathUtils.lerp(12, x - 5, u), -9.25 * (1 - u), z * u],
      },
    ] as const;
  }
  if (stop === "response") {
    if (!ring) return uptakeWindows;
    // Begin with the rising vesicle and move in on the same
    // membrane address in either run, even if no carrier arrives.
    const u = T.MathUtils.smoothstep(phase, 0.34, 0.811);
    const { x, z } = finalSite(ring);
    const at = [T.MathUtils.lerp(12 + 0.2 * (x - 12), x - 6, u), -10.2 * (1 - u), z * u];
    return [uptakeWindows[0], { ...uptakeWindows[1], scale: 76 - 44 * u, offset: at }] as const;
  }
  if (stop === "mealMuscle" && frame && addingMealSugar(frame)) return additionWindows;
  if (stop === "portalInsulin" && vein)
    return [
      {
        key: "portal-cut",
        kind: "vessel-wall",
        name: "Portal vein",
        point: vein.point,
        scale: 2.93,
        posed: true,
        follow: true,
        saveLens: vein.lens,
      },
      inflowWindows[1],
    ] as const;
  if (stop === "portalInsulin" && source) {
    const { x, y, number } = source;
    return [
      {
        ...inflowWindows[0],
        kind: "pancreas-cut",
        name: "Islet " + number,
        point: [x, y, 20],
        offset: [x + (x > 0 ? -6 : 3), y + (x > 0 ? 0 : 5), x > 0 ? 16 : 28],
        direction: [0.11, 0.13, 1],
        scale: x > 0 ? 40 : 54,
      },
      inflowWindows[1],
    ] as const;
  }
  if (stop === "portalInsulin") return inflowWindows;
  if (stop === "liverInsulin") return captureWindows;
  return liver === "in" ? portalWindows : liver === "out" ? liverWindows : windows;
}
// The bend already sits in the atlas at FJ2573. The antrum is a
// straightened view looking down the same passage toward the ring.
export const emptyingWindows = [
  {
    key: "bend",
    kind: "bend",
    name: "Intestine",
    point: [-38, 1143, 26],
    scale: 58,
    offset: [-26, 1143, 41],
    direction: [-0.28, -0.057, 1],
  },
  {
    key: "antrum",
    kind: "antrum",
    name: "Stomach",
    point: [29, 1130, 77],
    scale: 83,
    offset: [0, 2.8, 0],
    fov: 72,
  },
] as const;
export const oxygenWindows = [
  {
    key: "lungs",
    kind: "air-sac",
    point: [-69, 1378, -27],
    scale: 6.55,
    offset: [0, 0.14, 0],
    name: "Air sac",
  },
  {
    key: "muscle",
    kind: "fibres",
    point: [104, 681, 34],
    scale: 6.96,
    offset: [0, 0.29, 0],
    name: "Working muscle",
  },
] as const;
export const waterWindows = [
  {
    key: "pituitary",
    kind: "pituitary",
    point: [-0.6, 1605, 5],
    scale: 13.8,
    offset: [-2.7, -9.2, 0],
    name: "Pituitary",
  },
  {
    key: "kidneys",
    kind: "collecting",
    point: [62, 1104, -24],
    scale: 32,
    offset: [0, -7, 0],
    name: "Kidney duct",
  },
] as const;
// Frame the stomach and first bend between the same two close-ups at every width.
// A single glass tracks the tip selected on the moving wall. Its note
// occupies the left column on wide screens and the top band on phones.
function contactLayout(w: number, h: number, tipX: number, passage = false) {
  if (passage) {
    const phone = w < 490 || (w < 760 && h > w);
    const side = phone ? Math.min(w * 0.36, h * 0.45, 165) : Math.min(w * 0.155, h * 0.32, 230);
    return {
      side,
      cx: phone ? (tipX < 0 ? w - side / 2 - 14 : side / 2 + 14) : w * (tipX < 0 ? 0.65 : 0.35),
      cy: phone ? Math.max(h * 0.22, side * 0.5 + 7) : h * 0.3,
    };
  }
  const portrait = w <= 760 && h >= w;
  const shallow = !portrait && h < 460;
  const side = portrait
    ? Math.min(w * 0.365, h * 0.245, 190)
    : Math.min(w * 0.252, h * (shallow ? 0.34 : 0.45), 296);
  const inset = side / 2 + 12;
  return {
    side,
    cx: portrait ? (tipX <= 0 ? w - inset : inset) : w * (shallow ? 0.756 : 0.798),
    cy: h * (portrait ? 0.54 : shallow ? 0.4 : 0.44),
  };
}

// Stack the close-ups diagonally only if there is enough room for their readings.
export function transferLayout(w: number, h: number) {
  if (h > w * 1.16 && h > 332) {
    const side = Math.round(Math.min(w * 0.34, h * 0.212, 184));
    const first = side / 2 + 6;
    return {
      side,
      first,
      second: h - side / 2 - 43,
      inset: side / 2 + Math.max(6, w * 0.045),
      height: Math.max(296, (288 * h) / w, (196 * h) / (h - 2 * (side + 50))),
    };
  }
  const side = Math.round(Math.min(w * 0.255, h * 0.417, 265));
  const inset = Math.max(side / 2 + 5, Math.min(w * 0.167, side / 2 + w * 0.085));
  const gap = Math.max(w * 0.33, w - 2 * (side / 2 + inset + 4));
  return {
    side,
    inset,
    first: Math.max(side / 2 + 5, h * 0.295),
    second: Math.min(h * 0.605, h - 45 - side / 2),
    height: Math.max(286, (185 * h) / gap),
  };
}

export const widePhone = "(min-width:568px) and (min-height:320px) and (max-height:559px)";

// On a narrow canvas the two readings take opposite corners, leaving
// the middle free for direct selection. Reserve space for the wall control.
export function pairedLayout(w: number, h: number, compact: boolean, digestion = false, sideways = false) {
  if (sideways) {
    // Place the two captions beside the samples. Leave the controls
    // below them and keep the same framing when a sample is selected.
    const free = h - 84;
    const side = Math.round(Math.max(46, Math.min(w * 0.17, free - 6, 192)));
    return { side, left: side * 0.5 + 4, first: free / 2, second: free / 2 };
  }
  if (!compact) {
    // The first circle sits below the switch and above its own caption,
    // phase control and whole-body balance. Switching to a comparison
    // must fit a second value without moving the circles or the patient.
    const top = h < 506 ? 85 : 98;
    const bottom = h - (h <= 532 ? 202 : 220);
    const side = Math.round(Math.min(w * 0.221, h * 0.491, 398, Math.max(110, bottom - top)));
    const y = Math.max(top + side / 2, Math.min(0.407 * h, bottom - side / 2));
    return { side, left: w * 0.165, first: y, second: y };
  }
  const corners = w < 748;
  if (!corners) {
    const side = Math.round(Math.min(w * 0.23, h * 0.444, 259, Math.max(71, h - 145)));
    const y = Math.max(side / 2 + 9, Math.min(h * 0.405, h - side / 2 - 128));
    return { side, left: w * 0.154, first: y, second: y };
  }
  // The wall slider uses the bottom of the canvas. On a short phone
  // keep both windows near the top and reserve their full captions.
  const margin = Math.min(18, Math.max(4, h * 0.044));
  // The abdominal view fills more of a portrait canvas than the whole
  // figure. Keep the projecting bowel turns and stomach rim reachable.
  const flank = digestion ? Math.max(w * 0.19, w * 0.5 - h * 0.228 - 3) : w;
  // On a short phone the caption and its scrubber share a single
  // compact column. Leave 108 px below the first sample for both,
  // including the second reading when a comparison is active.
  const portrait = w <= 474;
  const byHeight = portrait ? Math.max(h * 0.327, Math.min(86, h * 0.42)) : h * 0.327;
  const below = portrait ? 108 : 154;
  const side = Math.round(Math.min(flank, w * 0.318, byHeight, 184, Math.max(42, h - below - margin)));
  const left = Math.min(w * 0.22, Math.max(42, side * 0.5 + 3));
  return {
    side,
    left,
    first: side * 0.5 + margin,
    second: Math.max(side * 0.5 + 4, Math.min(h * 0.624, h - side * 0.5 - (digestion ? 208 : 154))),
  };
}

function cellLayout(w: number, h: number, full: boolean) {
  const flat = h < 375 && w > h * 1.25;
  const top = full ? (flat ? 46 : w >= 1120 ? 72 : 99) : 7;
  const side = Math.max(52, Math.floor(Math.min(208, w * 0.295, h * 0.313, h - top - (flat ? 94 : 100))));
  return {
    side,
    cx: w - side * 0.5 - Math.max(9, Math.min(36, w * 0.028)),
    cy: top + side * 0.5,
    shortcut: undefined,
  };
}

// The exercise view already has the gas exchange and muscle samples.
// Use the gap to the right of the torso on wide screens, or the corner
// above muscle on a phone. If the diagram will not fit, the ride
// action can still sit above muscle or just below the lung.
export function heartLayout(w: number, h: number, compact: boolean, sideways = false) {
  if (sideways) return { side: 0, cx: 0, cy: 0, shortcut: "foot" as const };
  const pair = pairedLayout(w, h, compact);
  const right = w - pair.left - pair.side / 2;
  if (compact && w < 748) {
    const y = 10,
      free = pair.second - pair.side * 0.5 - y;
    const side = Math.floor(Math.min(w * 0.272, 131, free - 56));
    if (side < 63) return { side: 0, cx: 0, cy: 0, shortcut: free + y < 56 ? "foot" : ("corner" as const) };
    return { side, cx: w - Math.max(49, side / 2 + 5), cy: y + side / 2 };
  }
  const left = w * 0.5 + Math.min(w * 0.123, h * 0.152);
  const cx = (left + right) * 0.5;
  const side = Math.floor(Math.min(right - left - 27, h * 0.244, pair.side * 0.58, 189));
  return { side: Math.max(0, side), cx, cy: Math.max(side / 2 + 43, Math.min(h * 0.236, h - side / 2 - 80)) };
}

function pointToSite(link: HTMLElement, spot: T.Vector3, dx: number, dy: number, side: number) {
  const len = Math.hypot(dx, dy) - side * 0.5;
  link.hidden = len < 0 || Math.abs(spot.x) > 1 || Math.abs(spot.y) > 1 || spot.z > 1 || spot.z < 0;
  if (!link.hidden) {
    link.style.width = len + "px";
    link.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad) translateX(" + side * 0.5 + "px)";
  }
}

function positionLens(
  el: HTMLElement,
  left: number,
  top: number,
  x: number,
  y: number,
  side: number,
  h: number,
  i: number,
  together: boolean,
) {
  if (el.dataset.rect !== [left + x, top + y, side].join()) {
    el.style.left = left + x + "px";
    el.style.top = top + y + "px";
    el.style.width = side + "px";
    el.style.height = side + "px";
    if (together) {
      el.style.setProperty("--lens-side", side + "px");
      // Reserve room for the controls above and below the canvas.
      // Short phones use the reading slot for the active caption.
      el.toggleAttribute("data-tight", !!i ? y < 60 : h - y - side < 186);
    }
    el.dataset.rect = [left + x, top + y, side].join();
  }
}

// Before the canvas can draw, keep the same real controls in their final
// locations. The first draw supplies the connecting lines and live image.
export function placePreviews(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const tract = !!canvas.parentElement?.querySelector(
    '.fieldGlass:is([data-loupe="mix"],[data-loupe="absorb"])',
  );
  const { side, left, first, second } = pairedLayout(
    w,
    h,
    window.innerWidth < 1120,
    tract,
    !!canvas.closest(".watchHome") && matchMedia(widePhone).matches,
  );
  canvas.parentElement?.querySelectorAll<HTMLElement>(".fieldGlass").forEach((el, i) => {
    const x = Math.round(Math.round(i ? w - left : left) - side / 2),
      y = Math.round(Math.round(i ? second : first) - side / 2);
    positionLens(el, canvas.offsetLeft, canvas.offsetTop, x, y, side, h, i, true);
  });
}

// Three normally links even hidden geometry. The live windows reuse scenes
// that also contain the other cuts and rides. Visit just the current pose,
// with its own lights. Borrow the roots without reparenting the originals.
export function compileVisible(
  renderer: T.WebGLRenderer,
  camera: T.Camera,
  ...roots: (T.Object3D | undefined)[]
) {
  const batch = new T.Group();
  for (const root of roots) if (root) batch.children.push(root);
  batch.traverse = batch.traverseVisible;
  const programs = renderer.info.programs ?? [],
    prior = programs.length;
  renderer.compile(batch, camera);
  return programs.slice(prior);
}

// Read uniforms together, before a large draw can block the next query.
// The caller polls this from its existing animation loop. Without KHR
// the first draw still completes each program in the usual way.
export function programsReady(renderer: T.WebGLRenderer, work: ReturnType<typeof compileVisible>) {
  const gl = renderer.getContext(),
    ext = gl.getExtension("KHR_parallel_shader_compile");
  return () => {
    if (!ext || gl.isContextLost()) return true;
    if (!work.every((q) => gl.getProgramParameter(q.program, ext.COMPLETION_STATUS_KHR))) return false;
    for (const q of work) q.getUniforms();
    return true;
  };
}
// The right column holds the heart and muscle readings. Their centres
// are 61% of the canvas height apart on compact maps and 44% apart on
// tall maps. Leave room for the two half labels and the window caption.
function bloodWindowSize(w: number, h: number) {
  let room: number;
  if (h < 290) room = h * (h < 244 ? 0.24 : 0.29);
  else if (h < 495) room = Math.min(h * 0.36, h * 0.61 - 99);
  else room = Math.max(110, h * 0.44 - 103);
  return Math.min(w * 0.336, room, 260);
}

export function mealWindows(renderer: T.WebGLRenderer, canvas: HTMLCanvasElement) {
  const network = metabolicStudy("islet", "meal", "", "", true);
  // chamberContents masks blood to the exposed chamber with stencil bits.
  // The offscreen lens needs the same stencil as the main renderer.
  const target = new T.WebGLRenderTarget(1, 1, { samples: 2, stencilBuffer: true });
  const lens = new T.PerspectiveCamera(27, 1, 0.1, 900);
  const magnifier = new T.PerspectiveCamera(27, 1, 0.1, 4500);
  // Borrow neighbouring atlas surfaces in their current pose. Their
  // silhouettes give the tiny glands a location inside the lens too.
  // Do not change the visibility, shading or depth of the main scene.
  const context = new T.Mesh(
    undefined,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { centre: { value: 0 }, diameter: { value: 1 } },
      vertexShader: `
      varying vec3 N,P;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        P=p.xyz;
        N=normalMatrix*normal;
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      uniform float centre,diameter;
      varying vec3 N,P;
      void main(){
        float z=(P.z+centre)/diameter;
        if(abs(z)>1.15)discard;
        vec3 n=normalize(N);
        float edge=pow(1.-abs(dot(n,normalize(-P))),1.7);
        float diffuse=.5+.5*dot(n,normalize(vec3(-.3,.74,.58)));
        float light=(.2+.52*diffuse+.52*edge)*(1.-.87*smoothstep(.47,1.15,abs(z)));
        gl_FragColor=vec4(vec3(.105,.161,.201)+vec3(.27,.32,.36)*light,1.);
      }`,
    }),
  );
  context.matrixAutoUpdate = false;
  context.frustumCulled = false;
  const plane = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const face = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        drawing: { value: target.texture },
        locator: { value: 0 },
        muted: { value: 0 },
        displayCoded: { value: 0 },
      },
      vertexShader: `varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
 varying vec2 at;
 uniform sampler2D drawing;
 uniform float muted; uniform float displayCoded;uniform float locator;
 void main(){
  float r=2.*length(at-vec2(.5));
  if(r>1.)discard;
  vec4 c=texture2D(drawing,at);
          // The custom Pulse shaders emit display colour directly. Convert
          // it to linear light before the shared transfer at the end.
          // Lift the faint cut surfaces on the small, translucent heart map.
        if(locator>.5)c.rgb+=.98*c.rgb*(1.-c.rgb);
        if(displayCoded>.5) c.rgb=mix(c.rgb/12.92,pow((c.rgb+.055)/1.055,vec3(2.4)),step(vec3(.04045),c.rgb));
  vec3 color=c.rgb+vec3(.018,.03,.04)*(1.-c.a);
  color*=1.-.52*smoothstep(.68,1.,r);
  gl_FragColor=vec4(color,(1.-smoothstep(.984,1.,r))*(1.-.73*muted));
  #include <colorspace_fragment>
 }`,
    }),
  );
  const spot = new T.Vector3();
  // A section uses the only lens in its view. Pick with the actual
  // magnifying camera, not the camera of the underlying body.
  const center = new T.Vector2();
  let diameter = 0;
  return {
    prepare(group: T.Group) {
      const visible = group.visible,
        before = renderer.getRenderTarget();
      let work: ReturnType<typeof compileVisible>;
      try {
        group.visible = true;
        renderer.setRenderTarget(target);
        work = compileVisible(renderer, lens, group);
      } finally {
        renderer.setRenderTarget(before);
        group.visible = visible;
      }
      return programsReady(renderer, work);
    },
    // The branch in the circle is drawn from a different camera than
    // the chest. Cast through its last rendered frame, including its
    // rotation. Return a screen-space allowance for the small tissue tips.
    branchRay(el: HTMLElement, e: PointerEvent, ray: T.Raycaster) {
      const rect = el.getBoundingClientRect();
      const half = rect.width * 0.5;
      if (half <= 0) return;
      const x = (e.clientX - rect.x) / half - 1,
        y = 1 - (e.clientY - rect.y) / half;
      if (x * x + y * y > 1) return;
      ray.setFromCamera(new T.Vector2(x, y), magnifier);
      const px = e.pointerType === "touch" ? 5 : 2;
      return (Math.tan((magnifier.fov * Math.PI) / 360) * px) / half;
    },
    // A hit belongs to the magnified copy of the whole atlas organ,
    // including faded neighbours. Use its last drawn camera, even when
    // the body is walking or has been turned away from the front.
    hitReference(el: HTMLElement, e: PointerEvent, surface: T.Mesh, ray: T.Raycaster) {
      const rect = el.getBoundingClientRect();
      if (!rect.width) return;
      const half = rect.width / 2,
        x = e.clientX - rect.x - half,
        y = rect.y + half - e.clientY;
      if (x * x + y * y > half * half) return;
      const pt = new T.Vector2();
      const hit = (dx: number, dy: number) => {
        ray.setFromCamera(pt.set((x + dx) / half, (y + dy) / half), magnifier);
        return ray.intersectObject(surface, false)[0]?.faceIndex;
      };
      const index = hit(0, 0);
      if (index != null) return index;
      // The smallest parathyroid is narrower than a fingertip.
      if (e.pointerType === "touch")
        for (const r of [3, 7]) {
          for (let j = 0; j < 8; j++) {
            const a = (j * Math.PI) / 4,
              candidate = hit(Math.cos(a) * r, Math.sin(a) * r);
            if (candidate != null) return candidate;
          }
        }
      // A miss in the circle must not select anything behind it.
      return null;
    },
    hitSection(x: number, y: number, ray: T.Raycaster) {
      if (!diameter) return false;
      const point = new T.Vector2(x - center.x, center.y - y).multiplyScalar(2 / diameter);
      if (point.lengthSq() > 1) return false;
      ray.setFromCamera(point, lens);
      return true;
    },
    // The enlarged heart has a clipped wall and moving valves. Pick
    // against that rendering with the lens camera and its square target.
    select(detail: InteriorScene, x: number, y: number, ray: T.Raycaster) {
      if (!detail.pickPixel) return detail.pick(ray);
      const before = renderer.getRenderTarget(),
        visible = detail.group.visible;
      try {
        detail.group.visible = true;
        renderer.setRenderTarget(target);
        return detail.pickPixel(
          renderer,
          detail.group,
          lens,
          0.5 + (x - center.x) / diameter,
          0.5 + (y - center.y) / diameter,
        );
      } finally {
        renderer.setRenderTarget(before);
        detail.group.visible = visible;
      }
    },
    // Render the same selected mesh with the active pose and material
    // a second time. The part stays in place when the body turns.
    part(
      camera: T.PerspectiveCamera,
      el: HTMLElement,
      part: T.Object3D,
      bounds: T.Box3,
      span: number,
      airway = false,
      site?: T.Vector3,
      sample?: Pick<InteriorScene, "group"> & { acinar?: boolean },
      around?: { surfaces: BodyMeshes; keys: readonly string[]; selected?: T.Mesh },
    ) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const landmark = !!around;
      const family = !!el.dataset.lobe;
      const surface = !!el.dataset.surface;
      // A surface label occupies both banks. Keep the window below
      // the lower label and above the breath controls. In the chest
      // frame inspect the opened lobe directly on the body.
      const named = !!el.dataset.segment;
      // In a short viewport the two comparison buttons sit beside
      // the inset. Keep the airway and the primary action clear of
      // both the airway chooser above and the breath control below.
      const flank = named && h < 410 && w > 450;
      const low = flank ? 19 : 54;
      // The in-place airway view has a separate tissue picker above
      // the breath bar. Leave room for it below Clear patch.
      const tail = flank ? (site ? 35 : 99) : site ? (h < 245 ? 63 : 112) : w < 450 ? 175 : 196;
      // On a phone the lobe labels can leave just one thumb-width
      // above the breath slider. Reuse its flow label in that gap.
      // In a wide, shallow window the cutaway fits beside the labels.
      const beside = family && h < 410 && w > 2.4 * h;
      const compact = surface && !beside && w < 645 && h < 445;
      if (family) el.toggleAttribute("data-compact", compact);
      const lobeTail = compact || beside ? (window.innerHeight <= 645 ? 101 : 114) : 127;
      const base = named
        ? low
        : site
          ? 24
          : beside
            ? 24
            : surface
              ? 0.288 * h + Math.max(w < 645 || h < 370 ? 40 : 54, 0.117 * h) + (compact ? 25 : 46)
              : 12;
      const size = Math.round(
        landmark
          ? Math.min(w * 0.292, 254, h * 0.43, h < 220 ? h - 81 : h - 143)
          : named
            ? Math.min(271, w * 0.315, h * 0.366, h - low - tail)
            : site
              ? sample?.acinar
                ? Math.min(376, w * 0.34, h * 0.64, h - (h < 220 ? 91 : 120))
                : Math.min(271, w * 0.313, h * 0.392, h - 98)
              : airway
                ? Math.min(276, w * 0.317, h * 0.36, h - base - lobeTail)
                : sample
                  ? Math.min(238, w * 0.294, h * 0.358)
                  : Math.min(175, w * 0.275, h * 0.322),
      );
      if (size < 57 || (family && canvas.dataset.extent === "chest")) {
        el.hidden = true;
        return;
      }
      if (site) spot.copy(site).project(camera);
      const opposite = airway && (site ? spot : bounds.getCenter(spot).project(camera)).x <= 0;
      // Keep a selected airway clear even when it fills the narrow screen.
      if (named) {
        const side = flank ? (opposite ? "left" : "right") : "";
        if (el.dataset.flank !== side) el.dataset.flank = side;
        el.toggleAttribute("data-short", h < 410);
      }
      const y = Math.round(
        landmark
          ? Math.max(7, Math.min(h - (h < 220 ? 60 : w < 430 ? 167 : 136) - size, h * 0.39 - size * 0.5))
          : site
            ? Math.max(
                base,
                Math.min(
                  h - size - (named ? tail : h < 172 ? 48 : 90),
                  h * (w < h * 1.18 ? 0.455 + T.MathUtils.clamp(spot.y * 0.55, -0.165, 0.165) : 0.436) -
                    size * 0.5,
                ),
              )
            : airway
              ? Math.max(
                  base,
                  Math.min(h - size - (named ? tail : lobeTail), h * (surface ? 0.62 : 0.51) - size * 0.5),
                )
              : Math.min(27, h * 0.048),
      );
      const inspector = el.parentElement?.querySelector<HTMLElement>(":scope > .spot");
      const margin =
        !airway &&
        inspector &&
        inspector.offsetTop + inspector.offsetHeight > canvas.offsetTop + y &&
        inspector.offsetWidth < w * 0.4
          ? inspector.offsetLeft + inspector.offsetWidth + 16 - canvas.offsetLeft
          : 0;
      let x = Math.round(
        landmark
          ? Math.min(w - size - 12, w * 0.805 - size * 0.5)
          : airway
            ? opposite
              ? w * 0.814 - size * 0.5
              : w * 0.186 - size * 0.5
            : Math.max(4, (w - size) * 0.028, margin),
      );
      // In a cropped view an upper arm can lie under its own magnifier.
      // Move the inset, keeping both the camera and the selected part still.
      if (!airway && !sample && el.classList.contains("muscleLens") && w < 750) {
        bounds.getCenter(spot).project(camera);
        const px = ((1 + spot.x) * w) / 2,
          py = ((1 - spot.y) * h) / 2;
        if (px >= 0 && px < w / 2 && px < x + size + 12 && py > 0 && py < y + size + 30)
          x = Math.round(w - size - 8);
      }
      el.hidden = false;
      const frame = [canvas.offsetLeft + x, canvas.offsetTop + y, size].join();
      if (el.dataset.rect !== frame) {
        el.dataset.rect = frame;
        el.style.left = canvas.offsetLeft + x + "px";
        el.style.top = canvas.offsetTop + y + "px";
        el.style.height = el.style.width = size + "px";
      }
      if (site || (sample && !airway)) {
        if (sample && !airway) bounds.getCenter(spot).project(camera);
        const link = el.querySelector("i")!;
        pointToSite(
          link,
          spot,
          ((spot.x + 1) * w) / 2 - x - size * 0.5,
          ((1 - spot.y) * h) / 2 - y - size * 0.5,
          size,
        );
        el.toggleAttribute("data-tight", landmark ? h < 220 : h < 172);
        if (landmark) el.toggleAttribute("data-low", h < 270);
      }
      const r = Math.ceil(size * Math.max(1.65, renderer.getPixelRatio()));
      target.setSize(r, r);
      bounds.getCenter(spot);
      const range = Math.max(3, (airway ? 2.29 : 2.49) * span);
      magnifier.quaternion.copy(camera.quaternion);
      magnifier.position.set(0, 0, range).applyQuaternion(camera.quaternion).add(spot);
      const auto = renderer.autoClear,
        culled = part.frustumCulled,
        visible = sample?.group.visible;
      if (sample) {
        const { offset, scale } = sample.acinar
          ? { offset: [0, 0, 0], scale: 3.49 }
          : airway
            ? { offset: [42, 0, 0], scale: 244 }
            : oxygenWindows[1];
        magnifier.position.fromArray(offset);
        magnifier.position.z += scale / (2 * Math.tan((magnifier.fov * Math.PI) / 360));
        magnifier.quaternion.identity();
        if (airway && !sample.acinar) {
          // Keep both sets of sacs in frame at peak filling. A fixed
          // distance preserves their change in size through a breath.
          magnifier.position.x -= magnifier.position.z * 0.16;
          magnifier.lookAt(offset[0], 0, 0);
          magnifier.rotateZ(-0.37);
        }
        sample.group.visible = true;
      }
      try {
        // Culling otherwise uses the unposed sphere on a moving limb.
        part.frustumCulled = false;
        renderer.setRenderTarget(target);
        renderer.autoClear = true;
        if (around) {
          renderer.autoClear = false;
          renderer.clear();
          context.material.uniforms.centre.value = range;
          context.material.uniforms.diameter.value = span;
          for (const key of around.keys) {
            const adjacent = around.surfaces.get(key as Piece);
            if (!adjacent) continue;
            context.geometry = adjacent.geometry;
            context.matrix.copy(adjacent.matrixWorld);
            context.matrixWorldNeedsUpdate = true;
            renderer.render(context, magnifier);
          }
          // Always expose the selection through the dimmer surroundings.
          renderer.clearDepth();
        }
        // At body scale muted siblings use a very faint contextual
        // surface. Retain that lighting but make them easier to select.
        const nearby =
          around?.selected && (part as T.Mesh<T.BufferGeometry, T.ShaderMaterial>).material.uniforms.nearby;
        const previousNearby = nearby?.value;
        if (nearby) nearby.value = 0.69;
        try {
          renderer.render(sample?.group ?? part, magnifier);
        } finally {
          if (nearby) nearby.value = previousNearby;
        }
        if (around?.selected) {
          renderer.clearDepth();
          renderer.render(around.selected, magnifier);
        }
        renderer.setRenderTarget(null);
        renderer.setViewport(x, h - y - size, size, size);
        renderer.autoClear = false;
        face.material.uniforms.locator.value = 0;
        face.material.uniforms.displayCoded.value = sample && !sample.acinar ? 0 : 1;
        face.material.uniforms.muted.value = 0;
        renderer.render(face, plane);
      } finally {
        renderer.setRenderTarget(null);
        renderer.setViewport(0, 0, w, h);
        renderer.autoClear = auto;
        if (sample) sample.group.visible = !!visible;
        part.frustumCulled = culled;
      }
    },
    draw<Key extends string>(
      camera: T.Camera,
      container: HTMLElement,
      f: Frame,
      dt: number,
      preview: string | null,
      items: readonly {
        key: string;
        region?: Region;
        kind: Key;
        scale: number;
        point: readonly number[];
        offset?: readonly number[];
        direction?: readonly number[];
        fov?: number;
        axis?: T.Vector3;
        up?: T.Vector3;
        center?: T.Vector3;
        posed?: boolean;
        reuse?: boolean;
        companion?: boolean;
        atPits?: boolean;
        besidePit?: boolean;
        follow?: boolean;
        below?: boolean;
        overMeal?: boolean;
        mark?: readonly number[];
        slot?: { cx: number; cy: number; side: number; shortcut?: undefined };
        context?: (draw: () => void) => void;
        saveLens?: T.PerspectiveCamera;
      }[],
      get: (key: Key, index: number) => Pick<InteriorScene, "group" | "update" | "follow" | "oxygenSample">,
      blood = false,
      breath = 0,
      highlight?: Metric,
      walk?: ((point: T.Vector3, region: Region) => void) | null,
    ) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const sideways = matchMedia(widePhone).matches && !!canvas.closest(".watchHome");
      const locating = items[0]?.key === "cell-section";
      const heart =
        items[0]?.slot ??
        (locating
          ? cellLayout(w, h, container.classList.contains("maximized"))
          : items[0]?.key === "exercise-heart"
            ? heartLayout(w, h, window.innerWidth < 1120, sideways)
            : undefined);
      if (heart && !locating && heart.side < 63) {
        const el = container.querySelector<HTMLElement>('[data-loupe="exercise-heart"]');
        if (el && el.dataset.shortcut !== (heart.shortcut ?? "corner"))
          el.dataset.shortcut = heart.shortcut ?? "corner";
        return;
      }
      // Reserve room beside both circles for the captions in every
      // stop, even when the two lenses show different organs.
      const shortRoute =
        matchMedia(widePhone).matches &&
        container.classList.contains("maximized") &&
        !!container.querySelector(".signalReplay");
      const together =
        items[0]?.region || shortRoute
          ? pairedLayout(
              w,
              h,
              window.innerWidth < 1120,
              // Keep the villus fixed when the stomach gives way to the
              // lobule or the lymph duct in the other window.
              items[0].key === "mix" || items[1]?.key === "absorb" || items[0].key === "sugar-usual",
              sideways || shortRoute,
            )
          : undefined;
      const swallow = !!items[0]?.axis;
      const section = items[0]?.key === "section";
      const mouth = items[0]?.key === "mouthful";
      const work = items[0]?.companion;
      // Reserve the beat control and the caption on short viewports.
      const footer = items[0]?.kind === "chambers" ? (w < 711 ? 157 : 184) : w < 711 ? 100 : 124;
      const mealPump =
        items[0]?.key === "food-gut" ||
        items[0]?.key === "food-pump" ||
        items[0]?.key === "food-lung" ||
        items[0]?.key === "food-liver" ||
        items[0]?.key === "food-muscle";
      const leg = items[0]?.key === "leg-tissue";
      const pump = leg && (items[0]?.kind === "chambers" || items[0]?.kind === "lung-loop");
      // The sweat overview and gastric inset both have a "gland"
      // control. Only the gastric sample follows its point on the wall.
      const pitFlow = items[0]?.key === "pit-flow";
      const stomach = items[0]?.kind === "gland" || items[0]?.kind === "gastric-fluid" || pitFlow;
      const inStomach = (stomach || items[0]?.key === "bite") && container.classList.contains("immersed");
      // In the wall view the openings sit across the top of the fold.
      // Leave that whole bank available to touch after selecting the lining.
      const atPits = items[0]?.atPits && !inStomach;
      const opposite = stomach || inStomach;
      const leaf =
        items[0]?.key === "villus"
          ? contactLayout(w, h, spot.fromArray(items[0].point).project(camera).x, items[0].kind === "passage")
          : undefined;
      // The immersed phone layout wraps its actions above and below
      // the scene. Keep the glass and its caption between those rows.
      const atWall = inStomach && items[0]?.atPits;
      const landscape = (atWall || pitFlow) && matchMedia(widePhone).matches;
      const rail =
        inStomach && (w <= 740 || landscape)
          ? container.querySelector<HTMLElement>(atWall ? ".gastricCycle" : ".opening")
          : null;
      const controls = rail && container.querySelector<HTMLElement>(".spot");
      const compactRail = !!rail && !landscape && window.innerHeight < 740;
      const note =
        !compactRail && !landscape && controls?.querySelector<HTMLElement>(".spotInfo[open] section");
      const floor = rail ? rail.offsetTop - 18 : h;
      const ceiling = controls
        ? controls.offsetTop + (note ? note.offsetHeight + 45 : controls.offsetHeight + 4)
        : 0;
      const bite = items[0]?.key === "bite";
      const overMeal = items[0]?.overMeal;
      const flankFood = w > 0.95 * h && w > 540;
      const squeeze = overMeal && container.querySelector<HTMLElement>(".gastricCycle");
      const mealFloor = (squeeze ? squeeze.offsetTop - canvas.offsetTop : h - 44) - 34;
      const label = overMeal && container.querySelector<HTMLElement>(".spotInfo[open] section");
      const mealTop = label
        ? label.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 8
        : 0;
      const outlet = items[0]?.key === "pylorus";
      const release = items[0]?.key === "release";
      const storage =
        items[0]?.key === "liver-store" || items[0]?.kind === "adipose" || items[0]?.kind === "muscle-amino";
      lens.layers.set(bite ? 1 : 0);
      const transfer = !heart && items[0]?.kind === "bend" ? transferLayout(w, h) : undefined;
      // In landscape the stage shares a row with either the camera or
      // a vessel explanation. Keep both tissue labels above that row.
      const flatResponse =
        matchMedia(widePhone).matches &&
        container.classList.contains("maximized") &&
        !!container.querySelector('.comparisonChain[aria-label="Follow insulin"], .heldInsulin');
      const flatTrace = matchMedia(widePhone).matches && !!container.querySelector(".signalReplay");
      const matched = items[0]?.key === "usual-hb";
      const side = Math.round(
        matched
          ? Math.max(55, Math.min(w * 0.34, h * 0.515, h - 91, 298))
          : leaf
            ? leaf.side
            : mouth
              ? Math.min(w * (w < 730 ? 0.33 : 0.293), h * 0.475, 394)
              : transfer
                ? transfer.side
                : heart
                  ? heart.side
                  : work
                    ? Math.min(w * (w < 940 ? 0.345 : 0.255), h * 0.477, 313, Math.max(67, h - footer - 6))
                    : mealPump
                      ? bloodWindowSize(w, h)
                      : pump
                        ? Math.min(w * 0.34, h * 0.46, 312)
                        : leg
                          ? Math.min(w * 0.305, h * 0.349, 278)
                          : together
                            ? together.side
                            : atPits
                              ? Math.min(w * 0.29, h * 0.34, 170)
                              : release
                                ? Math.min(w * 0.27, Math.max(60, h * 0.33), 192)
                                : outlet
                                  ? Math.min(w * 0.38, Math.max(88, h * 0.445), 246)
                                  : bite || opposite
                                    ? Math.min(
                                        w * 0.31,
                                        h * 0.496,
                                        218,
                                        rail ? Math.max(70, floor - ceiling) : Infinity,
                                      )
                                    : section
                                      ? Math.min(w * 0.36, h * 0.58, 320)
                                      : overMeal
                                        ? Math.min(
                                            w * (flankFood ? 0.238 : 0.37),
                                            h * (flankFood ? 0.36 : 0.255),
                                            244,
                                            Math.max(76, mealFloor - mealTop),
                                          )
                                        : items[0]?.below
                                          ? Math.min(w * 0.347, h * 0.418, 242)
                                          : swallow
                                            ? Math.min(w * 0.267, h * 0.374, 246)
                                            : blood
                                              ? Math.min(w * 0.226, h * 0.317, 184)
                                              : storage
                                                ? Math.min(w * 0.283, h * 0.39, 252)
                                                : flatResponse
                                                  ? Math.min(w * 0.18, Math.max(51, h - 88), 185)
                                                  : flatTrace
                                                    ? Math.max(42, Math.min(w * 0.235, h * 0.425, h - 119))
                                                    : Math.min(w * 0.295, h * 0.432, 268),
      );
      diameter = section || mouth ? side : 0;
      const res = Math.round(
        side *
          (matched ||
          section ||
          leaf ||
          mouth ||
          release ||
          pitFlow ||
          outlet ||
          pump ||
          mealPump ||
          heart ||
          items[0]?.kind === "insulin-capture" ||
          items[0]?.key === "muscle-receptor" ||
          items[0]?.saveLens ||
          items[0]?.key === "lobule"
            ? Math.max(1.8, renderer.getPixelRatio())
            : renderer.getPixelRatio()),
      );
      const reuse = !!heart && items[0].reuse && target.width === res && target.height === res;
      target.setSize(res, res);
      const left = canvas.offsetLeft,
        top = canvas.offsetTop;
      const auto = renderer.autoClear;
      let first: ReturnType<typeof get> | undefined;
      for (const [i, item] of items.entries()) {
        const el = container.querySelector<HTMLElement>('[data-loupe="' + item.key + '"]');
        if (!el) continue;
        if (heart && el.dataset.shortcut) delete el.dataset.shortcut;

        const inset = Math.max(w * 0.202, side * 0.5 + 6);
        const flank = Math.max(side * 0.5 + 4, w * 0.101);
        const wanted = Math.round(
            leaf
              ? leaf.cx
              : mouth
                ? sideways
                  ? Math.max(w * 0.151, side * 0.5 + 6)
                  : Math.min(w - side * 0.5 - 8, w * 0.811)
                : flatResponse
                  ? i
                    ? w - flank
                    : flank
                  : transfer
                    ? i
                      ? w - transfer.inset
                      : transfer.inset
                    : heart
                      ? heart.cx
                      : release
                        ? h < 215 && i
                          ? w - inset
                          : Math.max(side * 0.5 + 6, w * 0.16)
                        : item.key === "carrier"
                          ? Math.min(
                              w - Math.max(side * 0.5 + (window.innerWidth > 960 ? 40 : 6), 58),
                              w * 0.796,
                            )
                          : work
                            ? Math.min(w - Math.max(side * 0.5 + 4, 54), w * 0.84)
                            : pitFlow
                              ? i === 0
                                ? w - inset
                                : w >= 1180
                                  ? Math.max(352 + side / 2, inset)
                                  : inset
                              : compactRail
                                ? inset
                                : inStomach &&
                                    w > 740 &&
                                    item.key === "gland" &&
                                    spot.fromArray(item.point).project(camera).x > 0.32
                                  ? Math.max(w * 0.32, 315 + side / 2)
                                  : inStomach && w > 740
                                    ? w - Math.max(side * 0.5 + 16, w * 0.14)
                                    : item.besidePit
                                      ? w - inset
                                      : opposite
                                        ? spot.fromArray(item.point).project(camera).x < 0
                                          ? w - inset
                                          : inset
                                        : mealPump
                                          ? Math.min(w - Math.max(side * 0.5 + 8, 53), w * 0.83)
                                          : leg
                                            ? Math.max(w * 0.814, w * 0.5 + side * 0.67)
                                            : together
                                              ? i
                                                ? w - together.left
                                                : together.left
                                              : bite || outlet
                                                ? inset
                                                : section
                                                  ? Math.min(w - side / 2 - 6, w * 0.68 + side * 0.33)
                                                  : overMeal
                                                    ? w * 0.5 +
                                                      (i ? 1 : -1) *
                                                        (w * 0.5 - Math.max(side * 0.5 + 20, w * 0.165))
                                                    : item.below
                                                      ? w * 0.5 +
                                                        (items.length < 2 ? 0 : (i ? 1 : -1) * side * 0.75)
                                                      : w / 2 +
                                                        (i ? 1 : -1) *
                                                          (swallow
                                                            ? Math.min(w * 0.32, w * 0.17 + side * 0.65)
                                                            : blood
                                                              ? w * 0.305
                                                              : Math.min(w * 0.322, side * 0.65 + w * 0.152)),
          ),
          cy = Math.round(
            matched
              ? Math.max(side / 2 + 3, Math.min(h * 0.365, h - side / 2 - 87))
              : leaf
                ? leaf.cy
                : mouth
                  ? Math.max(side * 0.5 + 6, h * (sideways ? 0.43 : w < 730 ? 0.332 : 0.417))
                  : transfer
                    ? i
                      ? transfer.second
                      : transfer.first
                    : heart
                      ? heart.cy
                      : release
                        ? i && h >= 215
                          ? h - side * 0.5 - Math.max(16, h * 0.042)
                          : side * 0.5 + Math.max(6, h * 0.065)
                        : work
                          ? Math.max(side * 0.5 + 4, Math.min(h * 0.425, h - side * 0.5 - footer))
                          : mealPump
                            ? h < 244
                              ? h * 0.37
                              : h < 495
                                ? 0.455 * h - (h < 290 ? 8 : 16)
                                : 0.485 * h - 7
                            : leg
                              ? Math.min(
                                  h * (pump && w > 740 ? 0.457 : 0.559),
                                  h - side * 0.5 - (h < 312 && !pump ? 80 : 102),
                                )
                              : together
                                ? i
                                  ? together.second
                                  : together.first
                                : storage
                                  ? i
                                    ? Math.min(h * 0.572, h - (w > 400 ? 112 : 88) - side * 0.5)
                                    : h * 0.265
                                  : inStomach
                                    ? rail
                                      ? atWall && compactRail
                                        ? Math.max(ceiling + side / 2, floor - side / 2 - 8)
                                        : Math.min(floor - side / 2, (ceiling + floor) / 2)
                                      : Math.max(side / 2 + 92, h * 0.418)
                                    : atPits
                                      ? h * 0.615
                                      : bite || outlet || opposite
                                        ? side * 0.5 + Math.max(5, h * 0.055)
                                        : section
                                          ? h * 0.384
                                          : overMeal
                                            ? Math.min(
                                                mealFloor - side / 2,
                                                Math.max(mealTop + side / 2, h * (flankFood ? 0.523 : 0.66)),
                                              )
                                            : item.below
                                              ? h * 0.63
                                              : swallow
                                                ? h * (i ? 0.64 : 0.305)
                                                : blood
                                                  ? h * (i ? 0.566 : 0.38)
                                                  : flatResponse
                                                    ? Math.max(side * 0.5 + 3, (h - 75) * 0.48)
                                                    : flatTrace
                                                      ? Math.max(side * 0.5 + 3, (h - 118) * 0.5)
                                                      : i
                                                        ? Math.min(
                                                            h * 0.573,
                                                            h -
                                                              (item.kind === "sinusoids" &&
                                                              item.posed &&
                                                              w < 520
                                                                ? 98
                                                                : 60) -
                                                              side * 0.5,
                                                          )
                                                        : h * 0.306,
          );
        // The right-hand sample and its leader share one screen position.
        const cx = matched
          ? i
            ? Math.min(wanted, w - Math.ceil(side / 2) - panelInset(canvas, "right"))
            : Math.max(wanted, Math.ceil(side / 2) + panelInset(canvas, "left"))
          : mealPump || item.key === "portal-unit"
            ? Math.min(wanted, w - Math.ceil(side / 2) - panelInset(canvas, "right"))
            : wanted;
        const x = Math.round(cx - side / 2),
          y = Math.round(cy - side / 2);
        spot.set(item.point[0], item.point[1], item.point[2]);
        if (leg && walk) walk(spot, "muscle");
        else if (item.region && walk) walk(spot, item.region);
        spot.project(camera);
        const dx = ((spot.x + 1) * w) / 2 - cx,
          dy = ((1 - spot.y) * h) / 2 - cy;
        const link = el.firstElementChild as HTMLElement;
        const autoPlace =
          !item.slot ||
          item.key === "source-pancreas" ||
          item.key === "source-thigh" ||
          item.key === "portal-unit" ||
          item.key === "starch" ||
          item.key === "entry-cell" ||
          item.key === "fibre-entry" ||
          item.key === "fibre-band" ||
          item.key === "fibre-energy";
        if (autoPlace) positionLens(el, left, top, x, y, side, h, i, !!together);
        if (mealPump) el.toggleAttribute("data-tight", h < 290);
        if (!locating && autoPlace) pointToSite(link, spot, dx, dy, side);
        if (rail && bite && (cy + dy >= rail.offsetTop || cy + dy < ceiling)) link.hidden = true;
        if (!reuse) {
          const detail = together && first && item.kind === items[0].kind ? first : get(item.kind, i);
          if (!i) first = detail;
          const visible = detail.group.visible;
          detail.group.visible = true;
          const angle = item.fov ?? 27;
          if (lens.fov !== angle) {
            lens.fov = angle;
            lens.updateProjectionMatrix();
          }
          const range = item.scale / (2 * Math.tan((lens.fov * Math.PI) / 360));
          if (item.axis && item.center) {
            lens.position.copy(item.axis).setLength(range).add(item.center);
            if (item.up) lens.up.copy(item.up);
            lens.lookAt(item.center);
            if (item.up) lens.up.set(0, 1, 0);
          } else {
            // Already posed by the central scene when the window shows
            // the outgoing or incoming side of a stomach contraction.
            if (!items[0]?.region && !transfer && !item.posed) {
              const target =
                item.kind === "sinusoids"
                  ? "hormone"
                  : item.kind === "islet" && highlight === "release"
                    ? "insulin"
                    : item.kind === "reserve" && highlight === "action"
                      ? "action"
                      : item.kind === "reserve" && highlight === "mealMuscle"
                        ? "glycogen"
                        : "";
              detail.update(
                f,
                dt,
                breath,
                target,
                1,
                undefined,
                false,
                item.kind === "islet" ? network : undefined,
              );
            }
            const [x, y, z] = item.offset ?? [0, 0, 0];
            const at =
              item.follow && detail.follow
                ? item.key === "absorb" || item.key === "food-gut"
                  ? frameAbsorption(spot, detail.follow)
                  : detail.follow
                : spot.set(x, y, z);
            if (matched && detail.oxygenSample) {
              aimAtOxygen(lens, spot, detail.oxygenSample);
            } else if (item.direction) {
              lens.position.fromArray(item.direction).setLength(range).add(at);
              lens.lookAt(at);
            } else {
              lens.position.copy(at);
              lens.position.z += range;
              lens.quaternion.identity();
            }
          }
          renderer.setRenderTarget(target);
          renderer.autoClear = true;
          if (item.context) item.context(() => renderer.render(detail.group, lens));
          else renderer.render(detail.group, lens);
          if (item.saveLens) item.saveLens.copy(lens);
          if (item.kind === "uptake") {
            const marker = el.querySelector<HTMLButtonElement>("[data-window-ring]");
            if (marker) {
              const sugar = detail.group.children.find(
                (s) => s.name === "glucose" && s.userData.sample === marker.dataset.windowRing,
              );
              if (sugar?.visible) {
                sugar.getWorldPosition(spot).project(lens);
                marker.hidden = spot.x * spot.x + spot.y * spot.y > 0.93 || Math.abs(spot.z) > 1;
                marker.style.left = (1 + spot.x) * 50 + "%";
                marker.style.top = (1 - spot.y) * 50 + "%";
              } else marker.hidden = true;
            }
          }
          if (outlet) {
            for (const button of el.querySelectorAll<HTMLElement>("[data-fragment]")) {
              detail.group.getObjectByName(button.dataset.fragment!)!.getWorldPosition(spot).project(lens);
              button.style.left = (1 + spot.x) * 50 + "%";
              button.style.top = (1 - spot.y) * 50 + "%";
            }
          }
          if (section || mouth || locating) {
            center.set(cx, cy);
            const mark = el.querySelector<HTMLElement>("[data-crosshair]");
            if (mark && item.mark) {
              spot.fromArray(item.mark).project(lens);
              mark.style.left = (1 + spot.x) * 50 + "%";
              mark.style.top = (1 - spot.y) * 50 + "%";
            }
          }
          detail.group.visible = visible;
          renderer.setRenderTarget(null);
        }
        renderer.autoClear = false;
        renderer.setViewport(x, h - y - side, side, side);
        face.material.uniforms.displayCoded.value =
          item.kind === "chambers" || (leg && item.kind === "lung-loop") ? 1 : 0;
        face.material.uniforms.locator.value = +locating;
        face.material.uniforms.muted.value = preview && preview !== (item.region ?? item.key) ? 1 : 0;
        renderer.render(face, plane);
      }
      renderer.setViewport(0, 0, w, h);
      renderer.autoClear = auto;
    },
    dispose() {
      context.material.dispose();
      face.geometry.dispose();
      face.material.dispose();
      target.dispose();
    },
  };
}
