import type { Detail, Piece } from "./explore";
import { parathyroids } from "./calciumStudy";

// Sidedness belongs to the reference person, including after rotation.
// Each structure is disjoint in the source file, before smoothing.
const structures: Record<string, [string, string, string?]> = {
  FJ3670: [
    "Thyroid isthmus",
    "This bridge connects the two lobes across the front of the windpipe. Rotate the neck to see how thin the bridge is compared with each lobe.",
    "bridge",
  ],
  FJ3671: [
    "Left thyroid lobe",
    "This lobe curves around the left side of the windpipe. Inside, small sacs called follicles store material for thyroid hormones. Both lobes respond to the same circulating signal.",
    "left",
  ],
  FJ3672: [
    "Right thyroid lobe",
    "This lobe sits beside the windpipe on the person's right. The small glands on its back respond to calcium. The thyroid itself responds to the pituitary.",
    "right",
  ],
  FJ3150: [
    "Left thymic lobe",
    "A partition separates it from the right lobe. Inside each are smaller lobules where developing T cells encounter other cells. Open the pair to track one example.",
  ],
  FJ3151: [
    "Right thymic lobe",
    "This lobe extends behind the breastbone. New T cells move between the darker cortex and the paler tissue at the center of its lobules.",
  ],
  FJ3129: [
    "Left adrenal gland",
    "Over the left kidney, the outer cortex helps regulate salt balance. The medulla inside can send adrenaline into blood. This gland drains through the left renal vein.",
  ],
  FJ3130: [
    "Right adrenal gland",
    "The right gland sits next to the large vein returning blood to the heart. Its vein drains directly into that vessel. Open it to compare the center with the layers outside.",
  ],
};
for (const [key, title, code] of parathyroids) {
  const side = key.endsWith("left") ? "left" : "right";
  structures["FJ" + code] = [
    title + " parathyroid",
    "This small gland lies near the " +
      (key.startsWith("upper") ? "upper" : "lower") +
      " part of the " +
      side +
      " thyroid lobe. Its chief cells sense calcium in blood. Open Calcium response to see all four glands under the same conditions.",
    key,
  ];
}
export function glandTarget(view: string) {
  return structures[view.split("~")[1]]?.[2] ?? "";
}
export function glandEntries(key: Piece, entries: Detail[]) {
  return entries.map((p) => {
    const item = structures[p.id];
    if (!item) return p;
    const [name, text] = item;
    return {
      ...p,
      name,
      id: "surface~" + p.id,
      site: { name, text, scope: key === "adrenals" ? "Both glands" : "Reference anatomy" },
    };
  });
}
export const isolatedGland = (view: string) => view === "solo" || view.endsWith("~solo");
export function glandView(value: string, alone: boolean) {
  const id = value.startsWith("surface~") ? value.split("~").slice(0, 2).join("~") : "";
  return alone ? (id ? id + "~solo" : "solo") : id;
}
