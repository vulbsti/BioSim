import type { StudyKind } from "./depth";
import { locations, type MapKey } from "./landmarks";
import outlines from "./locations.json" with { type: "json" };
import { thoracicPoints } from "./thoracicPath";
import { organs, type Region } from "./organs";

// Project the same illustrative route as the 3D scene without loading Three.
const thoracicPlan = thoracicPoints.map(([x, y]) => [450 + x, 1735 - y]);
export const [outletX, outletY] = thoracicPlan.at(-1)!;
export const mapOutlines = { ...outlines, thoracic: "M" + thoracicPlan.map((p) => p.join(",")).join(" ") };
type Shape = keyof typeof mapOutlines;

// Round the simplified survey polygons only for the enlargement. Each
// segment remains inside the triangle formed by its adjacent vertices.
function rounded(key: keyof typeof outlines) {
  return outlines[key]
    .split("Z")
    .filter(Boolean)
    .map((loop) => {
      const points = loop
        .slice(1)
        .split(" ")
        .map((s) => s.split(",").map(Number));
      const mid = points.map(([x, y], i) => {
        const [a, b] = points[(i + 1) % points.length];
        return (x + a) / 2 + "," + (y + b) / 2;
      });
      return "M" + mid.at(-1) + "Q" + points.map(([x, y], i) => x + "," + y + " " + mid[i]).join(" ") + "Z";
    })
    .join("");
}
export const locationPaths = Object.fromEntries([
  ...(Object.keys(outlines) as Array<keyof typeof outlines>).map((key) => [key, rounded(key)]),
  ["thoracic", mapOutlines.thoracic],
]);

const references = {
  nose: ["Nose", "Between the eyes and mouth", "face"],
  eyes: ["Eyes", "At the front of the skull", "face"],
  ears: ["Ears", "On each side of the head · outer ears for orientation", "face"],
  mouth: ["Mouth", "Inside the jaw · tongue for orientation", "face"],
  windpipe: ["Airway", "From the windpipe into the two lungs", "lungs"],
  esophagus: ["Esophagus", "Behind the windpipe, leading to the stomach", "stomach"],
  bend: ["Duodenum", "First bend after the stomach", "gut"],
  pancreaticDuct: [
    "Pancreatic duct",
    "Carries digestive juice from the pancreas into the duodenum",
    "pancreas",
  ],
  thoracic: ["Thoracic duct", "Carries lymph from the abdomen up through the chest to a vein", "vessels"],
  leftVeins: ["Left venous angle", "Veins from the head and arm meet near the left collarbone", "vessels"],
  clavicle: ["Left collarbone", "Between the breastbone and the left shoulder", "bones"],
  small: ["Small intestine", "Inside the frame of the colon", "gut"],
  colon: ["Colon", "Around the small intestine", "gut"],
  ureters: ["Ureters", "From the kidneys to the bladder", "kidneys"],
  thighs: ["Thighs", "Between hip and knee · example muscle groups", "muscle"],
  calves: ["Calves", "Behind the lower legs", "muscle"],
  knees: ["Knees", "Between thigh and lower leg · kneecaps for orientation", "bones"],
  sternum: ["Breastbone", "At the front of the rib cage", "bones"],
  pelvic: ["Pelvis", "Between the hips · bony landmarks only", "bones"],
  spine: ["Spine", "Behind the organs of the chest and abdomen", "bones"],
  digits: ["Hands", "Finger bones for orientation", "bones"],
  forearms: ["Forearms", "Between the elbows and wrists · bones for orientation", "bones"],
  arteries: ["Circulation", "Throughout the body · selected arteries for orientation", "vessels"],
  limbs: ["Limb bones", "Long bones of the arms and legs", "bones"],
} satisfies Partial<Record<Shape, [string, string, Region]>>;
export type Site = MapKey | keyof typeof references;
export function describeSite(key: Site) {
  if (Object.hasOwn(references, key)) {
    const [name, place, region] = references[key as keyof typeof references];
    return { name, place, region };
  }
  const region = key as MapKey;
  return { name: organs[region][0], place: locations[region][1], region };
}

// A study can live under an organ for navigation but take place
// somewhere else. Small-scale and distributed samples get landmarks,
// never point coordinates for individual cells or fictional lesions.
const local: Partial<Record<StudyKind, Site>> = {
  chew: "mouth",
  salivary: "mouth",
  amylase: "mouth",
  "taste-bud": "mouth",
  flavor: "mouth",
  "smell-cells": "nose",
  swallow: "esophagus",
  reflux: "esophagus",
  "air-entry": "windpipe",
  eyes: "eyes",
  optic: "eyes",
  focus: "eyes",
  fundus: "eyes",
  cones: "eyes",
  "cone-signal": "eyes",
  tears: "eyes",
  ear: "ears",
  cochlea: "ears",
  "cochlear-duct": "ears",
  hair: "ears",
  balance: "ears",
  ampulla: "ears",
  otolith: "ears",
  canals: "ears",
  "thyroid-axis": "thyroid",
  principal: "kidneys",
  distal: "kidneys",
  ureter: "ureters",
  pelvis: "pelvic",
  ovarian: "pelvic",
  marrow: "sternum",
  island: "sternum",
  heme: "sternum",
  drainage: "calves",
  collector: "calves",
  duplex: "knees",
  elbow: "forearms",
  knee: "knees",
  joint: "knees",
  menisci: "knees",
  tap: "knees",
  spinal: "spine",
  nerves: "calves",
  axon: "calves",
  "calf-section": "calves",
  fingertip: "digits",
  touch: "digits",
  "sweat-duct": "forearms",
  lymph: "small",
  passage: "small",
  tunnel: "small",
  villus: "small",
  pept1: "small",
  brush: "small",
  colon: "colon",
  "colon-path": "colon",
  "colon-wall": "colon",
  flora: "colon",
  "lipase-cut": "bend",
  "lymph-valve": "leftVeins",
  "juice-path": "pancreaticDuct",
  "bile-pouch": "gallbladder",
  "bile-route": "gallbladder",
  "trypsin-start": "bend",
  proteolysis: "bend",
  "pan-amylase": "bend",
  mixing: "bend",
  bend: "bend",
  biliary: "gallbladder",
  iliac: "arteries",
  "oxygen-loop": "arteries",
  "blood-ride": "arteries",
  "meal-lung": "lungs",
  capacity: "arteries",
  hemoglobin: "arteries",
  adipose: "skin",
  "head-supply": "heart",
  "lung-loop": "lungs",
  "lung-outlet": "heart",
  "vein-mouths": "heart",
  "caval-mouths": "heart",
  "caval-return": "liver",
};
const regional = { face: "mouth", muscle: "thighs", bones: "limbs", vessels: "arteries" } as const;
export function locateSite(focus: Region, kind: StudyKind, target?: string): Site {
  if (focus === "gut" && (kind === "synthase" || kind === "crista")) return "colon";
  if (kind === "lymph" && (target === "angle" || target === "vein")) return "leftVeins";
  if (kind === "lymph" && target !== "intestinal") return "thoracic";
  return local[kind] ?? (focus in regional ? regional[focus as keyof typeof regional] : (focus as MapKey));
}

type Neighborhood = {
  // Window in mm, measured in the same projection as the full figure.
  center: [number, number];
  height: number;
  sites: Site[];
};
const neighborhoods: Neighborhood[] = [
  { center: [450, 111], height: 206, sites: ["pineal", "pituitary", "brain", "eyes"] },
  { center: [450, 150], height: 240, sites: ["eyes", "ears", "mouth", "nose", "brain"] },
  { center: [450, 260], height: 142, sites: ["thyroid", "parathyroids", "windpipe", "esophagus"] },
  { center: [450, 368], height: 435, sites: ["esophagus", "windpipe", "lungs", "stomach"] },
  { center: [450, 415], height: 330, sites: ["heart", "lungs", "thymus", "sternum", "windpipe"] },
  { center: [490, 339], height: 188, sites: ["leftVeins", "clavicle", "windpipe", "heart"] },
  { center: [450, 574], height: 255, sites: ["stomach", "liver", "pancreas", "gallbladder", "spleen"] },
  { center: [450, 610], height: 235, sites: ["adrenals", "kidneys", "pancreas", "spleen"] },
  {
    center: [450, 608],
    height: 235,
    sites: ["bend", "stomach", "pancreas", "pancreaticDuct", "gallbladder"],
  },
  { center: [450, 708], height: 436, sites: ["gut", "stomach", "pancreas"] },
  { center: [450, 724], height: 418, sites: ["colon", "small", "bend", "stomach"] },
  { center: [450, 730], height: 412, sites: ["bladder", "ureters", "kidneys", "pelvic"] },
  { center: [450, 1198], height: 950, sites: ["knees", "calves", "thighs", "pelvic"] },
  { center: [450, 520], height: 758, sites: ["spine", "lungs", "kidneys", "pelvic"] },
  { center: [450, 758], height: 570, sites: ["digits", "forearms"] },
  { center: [450, 864], height: 1800, sites: ["limbs", "arteries", "skin", "heart"] },
];
// Always keep the same framing as the user compares neighbors.
export function neighborhood(site: Site, kind?: StudyKind): Neighborhood {
  if (site === "thoracic" || (kind === "lymph" && site === "small"))
    return { center: [450, 557], height: 620, sites: ["small", "thoracic", "leftVeins", "heart", "lungs"] };
  const choices = neighborhoods.filter((n) => n.sites.includes(site));
  if (site === "brain") return choices.find((n) => n.sites.includes("ears"))!;
  if (site === "windpipe") return choices.find((n) => n.sites[0] === "esophagus")!;
  if (site === "arteries" || site === "skin" || site === "limbs") return choices.at(-1)!;
  return choices.find((n) => n.sites[0] === site) ?? choices.at(0)!;
}
export const referenceShapes: Shape[] = [
  "limbs",
  "cage",
  "pelvic",
  "spine",
  "jaw",
  "brain",
  "lungs",
  "heart",
  "kidneys",
  "liver",
  "stomach",
  "gut",
  "bladder",
];
