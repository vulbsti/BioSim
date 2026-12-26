import { display, type Frame } from "./model";
import type { Site, Study } from "./depth";

const structures: Site[] = [
  {
    id: "papilla",
    name: "Opening",
    color: "#f19c83",
    trace: "bileRelease",
    note: "The major papilla lets bile and pancreatic juice enter the first part of the intestine together.",
  },
  {
    id: "bile",
    name: "Bile",
    color: "#d0cf5c",
    trace: "dispersedFat",
    note: "Mixing breaks large drops into smaller ones. Bile salts help keep them apart. The same fat now has more surface exposed to digestive enzymes.",
  },
  {
    id: "oil",
    name: "Fat drops",
    color: "#ffae32",
    trace: "dispersedFat",
    note: "Watch a large amber oil drop deform and separate. This example is greatly enlarged.",
  },
  {
    id: "lipase",
    name: "Lipase",
    color: "#abf8eb",
    trace: "lipase",
    note: "Teal lipase works at the oil surface with violet colipase. Open lipase to see the two cuts that release fatty acids.",
  },
  {
    id: "products",
    name: "Products",
    color: "#fff0bc",
    trace: "lipidProducts",
    note: "Gold marks digestion products leaving the oil. Green bile salts help carry them in mixed micelles. Near a lining cell the products can leave the micelle.",
  },
  {
    id: "wall",
    name: "Lining",
    color: "#d66f5e",
    trace: "fatUptake",
    note: "Lining cells take up the products, rebuild fat and package it for lymph. Follow into a villus to see the next transfer.",
  },
];
export function mixingStudy(
  mixed: boolean,
  parent: string,
  target: string,
  oilPair = false,
  followFat = false,
): Study {
  const site = structures.find((s) => s.id === target);
  const trace = site?.trace;
  return {
    kind: "mixing",
    oilPair,
    followFat,
    parent: parent || "biliary",
    target: site?.id ?? "",
    sites: structures,
    back: parent.startsWith("cutaway~")
      ? "Back to stomach"
      : parent.startsWith("bend")
        ? "Back to opening"
        : "Back to ducts",
    title: site?.name ?? (followFat ? "One enlarged drop" : "A drop of fat"),
    note:
      site?.note ??
      (followFat
        ? "Follow one enlarged drop in the first part of the intestine. Mixing separates it. Bile salts keep the drops apart. Watch teal enzymes release smaller molecules."
        : oilPair
          ? "Start with the same drop. Choose See split to compare how much oil remains. Teal marks active enzyme. Green rings carry products. The labels count fat split across the whole meal."
          : mixed
            ? "Scrub one cycle. Watch an amber drop break apart, then look for teal enzymes on its surface. Try half lipase at the same point."
            : "Add a mixed meal to see what happens to dietary fat at the duct opening."),
    scope: "Whole intestine",
    metrics: [
      trace === "bileRelease" ? "bileRelease" : "lipase",
      "dispersedFat",
      trace === "fatUptake" ? "fatUptake" : "lipidProducts",
      "fatSplit",
    ],
    reading: (f: Frame) =>
      f.gutFat < 0.0001
        ? "No meal fat here yet. Use a mixed meal and move past the first minutes."
        : display(f, "fatSplit") +
          " g has been split so far. " +
          display(f, "lipidProducts") +
          " g remains in the intestine as products. This enlarged cycle does not advance meal time.",
  };
}
export const mixingSeconds = 10;
export function mixingLabel(phase: number) {
  return phase < 0.22 ? "Arriving" : phase < 0.48 ? "Dispersing" : phase < 0.78 ? "Splitting" : "To the wall";
}
export function mixStep(target: string, frame: Frame) {
  if (frame.gutFat <= 0.05) return undefined;
  if (target === "oil") return 0.28;
  if (target === "bile") return 0.33;
  if (target === "lipase" && frame.splitting > 0) return 0.64;
  if (target === "products" && frame.splitting > 0) return 0.8;
}
