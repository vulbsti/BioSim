import type { Study, Site } from "./depth";
import { valveParts } from "../pulse/valveParts";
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
  ...valveParts.aortic.map(([id, which]) => ({
    id,
    name: "Aortic valve · " + which.toLowerCase() + " cusp",
    note: "Look down from the aorta. The gold edge moves away from the other cusps during ejection and meets them again during recoil. The teal hinge stays attached to the wall.",
  })),
  {
    id: "left-main",
    name: "Left coronary artery",
    note: "This short trunk begins in a pocket above the aortic valve. Its branches supply much of the left ventricle. The squeezing wall compresses small vessels inside the muscle. Watch the cells advance faster during relaxation.",
  },
  {
    id: "right-coronary",
    name: "Right coronary artery",
    note: "This artery starts in the forward-facing pocket. It supplies part of the right ventricle, which squeezes at lower pressure. More of the forward motion persists during the squeeze in this illustration.",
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
      "Try Recoil. Blood can still reach the heart muscle with the valve closed. Select a coronary artery to see where blood enters. Higher up the arch, three branches supply the head and arms.",
    metrics: ["strokeVolume", "heartRate", "output"],
    scope: "Whole heart",
    back: parent.startsWith("activity")
      ? "Back to flow"
      : parent.startsWith("surface")
        ? "Back to heart"
        : "Back to chambers",
    opening: "Open the aorta",
    reading: () =>
      target === "left-main" || target === "right-coronary"
        ? "The two openings follow one reference anatomy. Cell motion illustrates timing. To tissues is for all body arteries together."
        : "Valve shows blood leaving the heart. To tissues combines all body arteries. The wall motion and cells are magnified. Branch flows are illustrative.",
  };
}
