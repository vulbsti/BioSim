import type * as T from "three";
import type { Site } from "./surfaceParts";
import { surfaceRanges } from "./surfaceRanges";
import { surfaceBlock } from "./surfaceBlock";
import { address } from "./depth";

// The head curves down toward the duodenum and the neck crosses the
// mesenteric vessels around x=-9. The distal tip narrows near the spleen.
// The two cuts are illustrative landmarks, not segmented atlas boundaries.
// Keep them between the quantized vertex columns for clean cross sections.
const neck = 0.013,
  tip = 40.013;
const areas = {
  head: {
    name: "Head and neck",
    text: "The head sits in the bend of the intestine. A duct brings digestive juice here from across the gland. The narrow neck crosses blood vessels behind it.",
    action: "Open ducts",
    target: "juice",
    range: [-Infinity, neck],
  },
  body: {
    name: "Body of pancreas",
    text: "Much of the gland is made of small groups of cells that secrete digestive enzymes. Look for a duct passing through the middle, then open an acinus.",
    action: "See gland",
    target: "tissue",
    range: [neck, tip],
  },
  tail: {
    name: "Tail of pancreas",
    text: "The thin end reaches toward the spleen. Choose a gold islet here to follow insulin into blood. Islets occur across the gland.",
    action: "Find islet",
    target: "cluster-12",
    range: [tip, Infinity],
  },
} as const;
export function pancreasRegion(x: number) {
  return x < neck ? "head" : x < tip ? "body" : "tail";
}
export function pancreaticSite(code: string, parent: string): Site {
  const area = areas[code as keyof typeof areas];
  return {
    name: area.name,
    text: area.text + " The borders are approximate.",
    scope: "Whole pancreas and blood",
    action: [area.action, address("pancreas-cut", parent, area.target)],
  };
}
export function pancreaticRanges(g: T.BufferGeometry) {
  if (!g.hasAttribute("kind")) return [];
  const sites = Object.fromEntries(
    Object.keys(areas).map((code) => [code, pancreaticSite(code, "surface~" + code)]),
  );
  const p = g.getAttribute("position");
  return surfaceRanges(
    g,
    "pancreas",
    (i, face) => {
      const j = face * 3;
      return pancreasRegion((p.getX(i) + p.getX(g.index!.getX(j + 1)) + p.getX(g.index!.getX(j + 2))) / 3);
    },
    sites,
  );
}
export function pancreaticBlock(g: T.BufferGeometry, id: string) {
  const region = areas[id.split("~")[1] as keyof typeof areas];
  return region && surfaceBlock(g, 13, region.range[0], region.range[1]);
}

// Sparse enlarged teaching samples attached to the curved cut.
export const samples = [
  [-38, 1110],
  [-33, 1128],
  [-29, 1095],
  [-18, 1111],
  [-13, 1134],
  [-3, 1118],
  [6, 1138],
  [14, 1123],
  [24, 1142],
  [31, 1130],
  [38, 1145],
  [51, 1147],
  [60, 1149],
  [64, 1143],
].map(([x, y], index) => ({
  id: "cluster-" + (index + 1),
  label: "Islet " + (index + 1) + " · " + pancreasRegion(x),
  number: index + 1,
  vein: x > 0 ? "Splenic vein" : "Pancreatic vein",
  x,
  y,
}));
export function isletAt(target: string) {
  return samples.find((s) => s.id === target);
}
