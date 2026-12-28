import type { Study, Site } from "./depth";

// A route identifies a visible connection. It never apportions the whole
// brain's flow between its sides or between individual cerebral branches.
export const archExits = [
  { id: "trunk", label: "Trunk" },
  { id: "carotid", label: "Carotid" },
  { id: "arm", label: "Subclavian" },
];
const sites: Site[] = [
  {
    id: "arch",
    name: "Aortic arch",
    note: "Look at the three vessels leaving the arch. The first splits soon after it leaves. Two separate openings supply the left side.",
  },
  {
    id: "trunk",
    name: "Brachiocephalic trunk",
    note: "One opening serves two directions. Follow the split to the right arm and up the right side of the neck. Another branch climbs from the shoulder toward the brain.",
  },
  {
    id: "carotid",
    name: "Left common carotid",
    note: "Follow the middle opening up the left side of the neck. The internal carotid passes through the skull. Its branches spread across the left side of the brain. The external branch to the face is omitted.",
  },
  {
    id: "arm",
    name: "Left subclavian",
    note: "Blood heads out toward the left arm. Follow the smaller vessel that turns upward toward the brain. It joins its partner from the right to form the basilar artery.",
  },
  {
    id: "rightNeck",
    name: "Right common carotid",
    note: "This vessel rises from the split in the first branch. It divides farther up the neck. Follow the internal carotid toward the brain. The external branch is omitted.",
  },
  {
    id: "rightSub",
    name: "Right subclavian",
    note: "This vessel leaves the first branch of the arch. A vertebral artery rises from it. Its continuation passes through the armpit and down the arm.",
  },
  {
    id: "rightArm",
    name: "Right arm supply",
    note: "The right subclavian continues as the axillary artery and becomes the brachial artery in the arm. Follow it back to the first opening of the arch.",
  },
  {
    id: "leftArm",
    name: "Left arm supply",
    note: "The left subclavian continues beyond the first rib as the axillary artery and reaches the upper arm as the brachial artery. This route starts at the last arch opening.",
  },
  {
    id: "rightBack",
    name: "Right vertebral artery",
    note: "From the right subclavian, this vessel ascends through openings in the neck vertebrae. The two vertebral arteries meet at the base of the brain.",
  },
  {
    id: "leftBack",
    name: "Left vertebral artery",
    note: "From the left subclavian, this vessel ascends through openings in the neck vertebrae. The two vertebral arteries meet at the base of the brain.",
  },
  {
    id: "rear",
    name: "Basilar and posterior branches",
    note: "The two vertebral arteries join to form the basilar artery. Its branches supply the brainstem and contribute to the supply at the back of the brain.",
  },
  {
    id: "rightHead",
    name: "Right carotid circulation",
    note: "Here the internal carotid enters the skull and gives rise to the anterior and middle cerebral arteries on the right. See Brain to separate these branches.",
  },
  {
    id: "leftHead",
    name: "Left carotid circulation",
    note: "Here the internal carotid enters the skull and gives rise to the anterior and middle cerebral arteries on the left. See Brain to separate these branches.",
  },
  {
    id: "brain",
    name: "Arteries of the brain",
    note: "Both internal carotid arteries and both vertebral arteries contribute. A ring at the base of the brain connects the two systems. This model shows only selected branches.",
  },
  {
    id: "heart",
    name: "Left heart",
    note: "The left ventricle ejects blood through the aortic valve. Scrub the heartbeat to see it contract as blood leaves the heart.",
  },
];
const routes = [
  ["trunk", "rightNeck", "rightHead", "brain"],
  ["trunk", "rightSub", "rightArm"],
  ["trunk", "rightSub", "rightBack", "rear", "brain"],
  ["carotid", "leftHead", "brain"],
  ["arm", "leftArm"],
  ["arm", "leftBack", "rear", "brain"],
];
export function onSupplyPath(target: string, id: string) {
  if (!target || target === "arch" || target === "heart" || id === "arch" || id === "heart" || id === target)
    return true;
  if (target === "brain") return id !== "leftArm" && id !== "rightArm";
  return routes.some((route) => route.includes(target) && route.includes(id));
}
// An incoming brain artery and the same vessel in the arch view.
export function fromBrainInlet(view: string) {
  const [surface, inlet] = view.split("~");
  if (surface !== "surface") return;
  switch (inlet) {
    case "carotidLeft":
      return "leftHead";
    case "carotidRight":
      return "rightHead";
    case "vertebralLeft":
      return "leftBack";
    case "vertebralRight":
      return "rightBack";
  }
}
export function toBrainArtery(id: string) {
  if (["trunk", "rightHead", "rightNeck"].includes(id)) return "surface~carotidRight~activity";
  if (["carotid", "leftHead"].includes(id)) return "surface~carotidLeft~activity";
  if (["arm", "leftBack"].includes(id)) return "surface~vertebralLeft~activity";
  if (["rightSub", "rightBack"].includes(id)) return "surface~vertebralRight~activity";
  return id === "rear" ? "surface~basilar~activity" : "activity";
}
export function headSupplyStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "head-supply",
    sites,
    target: site?.id ?? "",
    parent: parent || "aorta~chambers",
    title: site?.name ?? "Three ways out",
    note:
      site?.note ??
      "Tap each opening above. The first leads to the right arm and head. Follow the other two to the left side. The person faces you.",
    metrics: ["brainDelivery", "brainFlow", "output"],
    scope: "Whole brain and total pump output",
    back: fromBrainInlet(parent) ? "Back to brain" : "Back to aorta",
    opening: "Reveal arteries",
    reading: () =>
      "Light shows direction on the artery wall. One sweep per beat is illustrative. The neck includes reconstructed segments. Readings cover the entire brain.",
  };
}
// These identifiers are from the registered atlas, including the four
// existing reconstructions across the cervical gaps between source parts.
export const headArteries: Record<string, readonly string[]> = {
  arch: ["FJ3413", "FJ3411", "FJ3427"],
  trunk: ["FJ3417"],
  rightNeck: ["FJ3564", "RECON-ICA-R"],
  rightSub: ["FJ3579"],
  rightBack: ["RECON-VA-R"],
  carotid: ["FJ3483", "RECON-ICA-L"],
  arm: ["FJ3479"],
  leftBack: ["RECON-VA-L"],
  leftArm: ["FJ2216", "FJ2219"],
  rightArm: ["FJ2268", "FJ2271"],
};
