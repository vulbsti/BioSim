import { unpackStudy } from "./studyAddress";

export const supplyMap = [
  { id: "left-main", name: "Left main", part: "FJ2737", at: 0.42 },
  { id: "right-coronary", name: "Right artery", part: "FJ2723", at: 0.27 },
  { id: "circumflex", name: "Circumflex", part: "FJ2649", at: 0.44 },
  { id: "lad", name: "Front", part: "FJ2631", at: 0.42 },
];
export const localLoss = 60;
export function sectionView(sample?: string) {
  return {
    narrow: sample === "narrow" || sample === "through-narrow",
    inside: sample === "through" || sample === "through-narrow",
  };
}
export const branchLabel = (b: (typeof supplyMap)[number]) => (b.id === "lad" ? "Front artery" : b.name);

// A branch selected in Body is an explicit local experiment. An unrelated
// scan never supplies its site. The muscle sample retains the parent artery.
export function selectedBranch(params: URLSearchParams) {
  if (params.get("organ") !== "heart" || !params.has("case")) return;
  const visit = unpackStudy(params.get("view") || "");
  const delivery = visit.name === "coronary-bed";
  const section = delivery ? unpackStudy(visit.parent) : visit;
  if (section.name !== "coronary-slice") return;
  const branch = supplyMap.find((b) => section.parent === "surface~" + b.id);
  if (!branch) return;
  const { narrow, inside } = sectionView(section.sample);
  return {
    name: branchLabel(branch),
    loss: narrow ? localLoss : 0,
    inside: inside && !delivery,
    part: delivery ? "" : section.target,
  };
}
