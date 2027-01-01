import type { Destination } from "./activities";
import type { Region } from "./organs";

// A route can begin at a nearby organ (e.g. the mouth opens through
// the meal controls). Visitors should find the structure they will see.
// The order within each area runs from context into smaller structures.
export type Area = { name: string; organs: Region[]; views: string[]; terms: string };
function area(name: string, organs: Region[], views: string, terms = ""): Area {
  return { name, organs, views: views.split(" "), terms };
}
export const areas = [
  area(
    "Mouth & throat",
    ["face"],
    "chew cheek-opening salivary amylase swallow",
    "saliva oesophagus esophagus",
  ),
  area(
    "Taste & smell",
    ["brain", "face"],
    "flavor taste-bud taste-path smell-cells smell-bulb smell-relay smell-contact",
    "flavour flavor senses",
  ),
  area(
    "Stomach",
    ["stomach"],
    "cutaway cavity acid-release juice-ride submerged filling antrum gastric-fluid mucus-pulse reflux reflux-wall gland parietal acid-gate barrier chief-cell pepsin",
    "gastric",
  ),
  area(
    "Small intestine",
    ["gut"],
    "passage bend tunnel villus-glucose proteolysis trypsin-start pan-amylase villus brush pept1 fat-uptake",
    "gut bowel",
  ),
  area(
    "Colon",
    ["gut"],
    "colon-path ride colon colon-wall crossing flora fibre-fuel",
    "gut large intestine bowel",
  ),
  area("Pancreas", ["pancreas"], "pancreas-cut islet beta-release acinus juice-path", "pancreatic"),
  area(
    "Gallbladder & ducts",
    ["gallbladder", "pancreas", "liver"],
    "bile-pouch inside-bile bile-route biliary mixing drops lipase-cut",
    "gall bladder bile",
  ),
  area(
    "Liver",
    ["liver"],
    "liver-cut sinusoid-wall insulin-capture sinusoids sinusoid-current bile-channel canaliculus bsep lobule branch-tip caval-return",
    "hepatic",
  ),
  area(
    "Lungs",
    ["lungs"],
    "pleura pleural-film air-entry airway-tree bronchi bronchiole airway-fork riding-dust alveoli air-duct pocket-rim air-sac",
    "lung pulmonary breathing",
  ),
  area(
    "Heart",
    ["heart"],
    "heart-activity heart-section chambers chamber-tip cell-lv cell-rv aorta coronary-slice coronary-bed head-supply lung-loop lung-outlet vein-mouths #chambers rhythm",
    "heartbeat cardiac pulse",
  ),
  area(
    "Blood vessels",
    ["vessels"],
    "inside vessels-activity artery-current vein-current #artery/60/cross oxygen-loop iliac delivery body-water",
    "artery vein circulation",
  ),
  area(
    "Red cells",
    [],
    "red-cell-window hemoglobin capacity island heme",
    "red blood cell iron haemoglobin hemoglobin",
  ),
  area("Spleen", ["spleen"], "splenic slit clearance iron-export", "splenic"),
  area("Lymph & fat", ["vessels", "gut"], "lymph lymph-valve adipose", "lacteal"),
  area("Lymph nodes & ducts", ["vessels"], "drainage collector node", "lymphatic"),
  area("Thymus", ["thymus"], "thymus", "immune"),
  area(
    "Muscle",
    ["muscle"],
    "stride calf-section duplex fibres muscle-passage sarcomere mitochondrion crista synthase reserve muscle-sugar uptake insulin-arrival glucose-crossing cell-signal ribosome muscle-amino amino-exchange",
    "muscles",
  ),
  area("Arm & hand", ["muscle", "bones"], "elbow palm", "arm forearm movement hand wrist"),
  area("Knee & reflexes", ["bones", "muscle"], "knee joint tap spinal", "leg"),
  area("Bone & marrow", ["bones"], "marrow remodel", "bones"),
  area("Skin", ["skin"], "heat-path sweat sweat-coil sweat-duct insulin-depot", "sweating"),
  area(
    "Kidneys",
    ["kidneys"],
    "kidney nephron kidney-loop loop-return glomerulus filter-wall renal-glucose proximal distal collecting v2 pore water-crossing ureter",
    "renal water",
  ),
  area("Bladder", ["bladder"], "reservoir bladder-floor voiding", "urinary"),
  area("Female pelvis", ["bladder"], "pelvis ovarian", "uterus ovary reproductive"),
  area("Brain", ["brain"], "brain-barrier", "cortex cerebral blood"),
  area("Nerves", ["brain"], "nerves axon", "nervous system sensory tibial"),
  area("Touch", ["brain"], "touch fingertip", "hand finger nerves"),
  area("Eyes", ["brain", "face"], "eyes optic focus fundus cones cone-signal tears", "eye sight vision"),
  area("Hearing", ["brain", "face"], "ear cochlea cochlear-duct hair", "ears sound ear"),
  area("Balance", ["brain", "face"], "balance canals otolith", "ear ears vestibular"),
  area("Pineal gland", ["pineal"], "night pineal", "melatonin"),
  area("Pituitary gland", ["pituitary"], "pituitary adh-release thyroid-axis", "brain"),
  area("Thyroid", ["thyroid"], "thyroid follicle thyrocyte", "thyroid gland"),
  area("Parathyroids", ["parathyroids"], "parathyroid", "parathyroid gland"),
  area("Adrenal glands", ["adrenals"], "adrenal chromaffin", "adrenaline"),
];
export function sceneKey(d: Destination) {
  if (d.viewpoint) return d.preset;
  if (d.preset === "drops" || d.preset === "palm" || d.preset === "crossing") return d.preset;
  if (d.preset === "packet") return "fat-uptake";
  if (d.preset === "coating") return "reflux-wall";
  if (d.preset === "submerged" || d.preset === "filling" || d.preset === "cavity" || d.preset === "ride")
    return d.preset;
  const kind = d.view.split("~")[0];
  return kind === "activity" ? d.region + "-" + kind : kind;
}
export function areaOf(d: Destination) {
  const key = sceneKey(d);
  return areas.find((a) => a.views.includes(key));
}
// Some scenes are useful from more than one organ. Keep a single entry
// in the catalog even when it appears in more than one local shortlist.
const related: Partial<Record<Region, string[]>> = {
  face: ["air-entry"],
  brain: ["heat-path", "pituitary", "adh-release"],
  pituitary: ["v2", "water-crossing"],
  kidneys: ["pituitary", "adh-release"],
  skin: ["touch", "fingertip", "nerves"],
  muscle: ["nerves", "axon"],
  thyroid: ["thyroid-axis"],
  parathyroids: ["distal"],
  pancreas: ["pan-amylase"],
  stomach: ["swallow", "chew", "cheek-opening", "salivary", "flavor"],
  spleen: ["heme"],
  bones: ["island", "heme"],
  lungs: ["hemoglobin", "capacity", "cell-rv", "oxygen-loop"],
  heart: ["#artery/60/cross", "oxygen-loop", "artery-current", "vein-current", "red-cell-window"],
  vessels: ["coronary-slice", "coronary-bed", "duplex", "calf-section", "red-cell-window"],
};
// Some inspections share a simulation region but sit in a different
// place on the body. Keep the menus oriented to what is on screen.
const biteViews = [
  "salivary",
  "cheek-opening",
  "chew",
  "swallow",
  "amylase",
  "flavor",
  "taste-bud",
  "taste-path",
  "smell-cells",
  "smell-bulb",
  "smell-relay",
  "smell-contact",
];
const at: Record<string, string> = {
  chew: "Mouth",
  "cheek-opening": "Cheek",
  salivary: "Parotid",
  amylase: "Mouth",
  swallow: "Throat",
  flavor: "Mouth & nose",
  "taste-bud": "Tongue",
  "taste-path": "Taste nerve",
  "smell-cells": "Nose",
  "smell-bulb": "Olfactory bulb",
  "smell-relay": "Olfactory bulb",
  "smell-contact": "Smell synapse",
  ear: "Ear",
  cochlea: "Inner ear",
  "cochlear-duct": "Inner ear",
  hair: "Inner ear",
  balance: "Inner ear",
  canals: "Inner ear",
  otolith: "Inner ear",
  tears: "Eye & nose",
  "air-entry": "Airway",
  eyes: "Eyes",
  focus: "Eye",
  fundus: "Eye",
  cones: "Eye",
  "cone-signal": "Eye",
  optic: "Eyes",
  nerves: "Nervous system",
  axon: "Tibial nerve",
  touch: "Hand",
  fingertip: "Finger",
  elbow: "Arm",
  palm: "Forearm",
  crossing: "Colon",
  "fat-uptake": "Small intestine",
  drops: "Duodenum",
  "lipase-cut": "Duodenum",
  mixing: "Duodenum",
  "pan-amylase": "Duodenum",
  "trypsin-start": "Duodenum",
  proteolysis: "Duodenum",
  bend: "Duodenum",
  passage: "Small intestine",
  tunnel: "Small intestine",
  brush: "Small intestine",
  pept1: "Small intestine",
  villus: "Small intestine",
  "lymph-valve": "Left collarbone",
  lymph: "Lymph route",
  biliary: "Digestive ducts",
  "bile-pouch": "Gallbladder",
  "bile-route": "Bile duct",
  "juice-path": "Pancreatic duct",
  reflux: "Esophagus",
  "reflux-wall": "Esophagus",
  colon: "Colon",
  "colon-path": "Colon",
  ride: "Colon",
  "colon-wall": "Colon",
  flora: "Colon",
  pelvis: "Pelvis",
  ovarian: "Pelvis",
};
export function viewedAt(view?: string) {
  return view && Object.hasOwn(at, view) ? at[view] : undefined;
}
export function nearOrgan(d: Destination, organ: Region, active?: string) {
  if (
    viewedAt(active) === "Duodenum" ||
    active === "biliary" ||
    active === "bile-route" ||
    active === "juice-path"
  )
    return [
      "bend",
      "bile-pouch",
      "inside-bile",
      "bile-route",
      "juice-path",
      "canaliculus",
      "biliary",
      "mixing",
      "drops",
      "lipase-cut",
      "proteolysis",
      "trypsin-start",
      "pan-amylase",
      "acinus",
      "passage",
      "villus",
      "antrum",
    ].includes(sceneKey(d));
  if (active === "lymph-valve" || active === "lymph")
    return [
      "lymph",
      "lymph-valve",
      "fat-uptake",
      "villus",
      "adipose",
      "drainage",
      "collector",
      "caval-mouths",
      "chambers",
    ].includes(sceneKey(d));
  if (organ === "brain" && (active === "nerves" || active === "axon"))
    return ["nerves", "axon", "touch", "fingertip", "tap", "spinal", "stride"].includes(sceneKey(d));
  if (organ === "stomach" && active && biteViews.includes(active))
    return (
      biteViews.includes(sceneKey(d)) ||
      ["cutaway", "reflux", "reflux-wall", "filling", "cavity"].includes(sceneKey(d))
    );

  return related[organ]?.includes(sceneKey(d)) || (areaOf(d)?.organs.includes(organ) ?? d.region === organ);
}
export function anatomicalOrder(rows: Destination[]) {
  return areas
    .flatMap((a) => a.views.flatMap((k) => rows.filter((d) => sceneKey(d) === k)))
    .concat(rows.filter((d) => !areaOf(d)));
}
