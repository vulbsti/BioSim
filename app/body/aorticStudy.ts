import type { Study, Site } from "./depth";
const sites: Site[] = [
  {
    id: "lv",
    name: "Left ventricle",
    note: "This is the space for blood inside the pump. As the ventricle squeezes, pressure rises until the valve opens. Return to the chambers to look up from inside.",
  },
  {
    id: "aortic",
    name: "Aortic valve",
    note: "Three thin pockets part when pressure in the ventricle exceeds arterial pressure. They meet to stop blood flowing back as the ventricle relaxes.",
  },
  {
    id: "ascending",
    name: "Ascending aorta",
    note: "Fresh blood from the left ventricle stretches the wall. Choose Recoil. The valve has closed, but the arteries are still driving blood toward the tissues.",
  },
  {
    id: "arch",
    name: "Aortic arch",
    note: "The large artery bends back over the left lung. Follow the three branches across its roof. They supply both arms and the head.",
  },
  {
    id: "trunk",
    name: "Brachiocephalic trunk",
    note: "This first branch usually divides to supply the right side of the head and neck and the right arm. The split is beyond this section.",
  },
  {
    id: "carotid",
    name: "Left common carotid",
    note: "This middle branch rises in the neck. Farther up, its branches supply the head, including the brain.",
  },
  {
    id: "arm",
    name: "Left subclavian",
    note: "This last arch branch curves toward the left arm. Part of its supply also reaches the brain through the vertebral artery.",
  },
  {
    id: "descending",
    name: "Descending aorta",
    note: "The arch turns down through the chest. The descending aorta continues into the abdomen to supply organs and the lower body.",
  },
  {
    id: "blood",
    name: "Blood in the arteries",
    note: "The red cells are enlarged to show movement. The two rates compare flow through the valve with flow leaving all the systemic arteries together.",
  },
];
export function aorticStudy(parent: string, target: string): Study {
  const hit = sites.find((x) => x.id === target);
  return {
    kind: "aorta",
    sites,
    target: hit?.id ?? "",
    parent: parent || "chambers",
    title: hit?.name ?? "Between beats",
    note:
      hit?.note ??
      "The aorta stretches as the heart pumps. Try Recoil. The valve has closed, yet the spring of the artery walls keeps blood moving to the body.",
    metrics: ["strokeVolume", "heartRate", "output"],
    scope: "Whole heart",
    back: parent.startsWith("activity")
      ? "Back to flow"
      : parent.startsWith("surface")
        ? "Back to heart"
        : "Back to chambers",
    opening: "Open the aorta",
    reading: () =>
      "Valve shows blood leaving the heart. To tissues combines all body arteries. The wall motion and cells are magnified. Branch flows are illustrative.",
  };
}
