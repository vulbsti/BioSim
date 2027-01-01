import { muscleAction } from "./muscleActions";
import { expressionAction } from "./expressionAtlas";
import { interior, type Detail, type Interior } from "./explore";
import type { Region } from "./organs";

// A few BodyParts3D meshes carry the broader skeletal or connective
// classification in this atlas. Preserve source IDs and both sides.
// Old links to their former layer still resolve to the muscle.
export const isMusclePart = (id: string) => /^FJ(1409|1410|1411|1438|1439|1440|1504|1532)M?$/.test(id);

// Keep these short enough for touch. Sources and scope are listed in the Guide.
const functions: [RegExp, string][] = [
  [
    /papillary muscle/i,
    "Inside a ventricle, this muscle tensions cords attached to a heart valve as the chamber squeezes.",
  ],
  [/\bfemur\b/i, "The thigh bone links hip to knee. It carries weight and gives the thigh muscles leverage."],
  [
    /\bpatella\b/i,
    "The kneecap guides the pull of the quadriceps and improves its leverage as the knee straightens.",
  ],
  [/\btibia\b/i, "The shin bone bears most of the load between knee and ankle."],
  [/\bfibula\b/i, "The thinner bone along the outside of the lower leg helps stabilize the ankle."],
  [
    /\bhumerus\b/i,
    "This upper arm bone connects the shoulder and elbow, providing leverage for arm movement.",
  ],
  [
    /\bclavicle\b/i,
    "The collarbone links the breastbone to the shoulder blade and holds the shoulder away from the chest.",
  ],
  [
    /\bscapula\b/i,
    "The shoulder blade forms the socket for your upper arm. It glides over the ribs as you reach.",
  ],
  [
    /\brib$|sternum/i,
    "Part of the rib cage. It protects the heart and lungs as the chest expands and contracts.",
  ],
  [
    /vertebra$/i,
    "Part of the spinal column. Together the vertebrae support the trunk and protect the spinal cord.",
  ],
  [
    /arch of aorta/i,
    "Blood leaves the left ventricle and turns through this arch. Its branches supply the head, neck and arms.",
  ],
  [/coronary arter/i, "This vessel supplies the heart muscle itself with oxygen-rich blood."],
  [
    /pulmonary arter/i,
    "This branch carries blood from the right side of the heart toward the lungs to take up oxygen.",
  ],
  [/pulmonary vein/i, "This vein returns oxygen-rich blood from the lungs to the left atrium."],
  [/vena cava/i, "This large vein collects returning blood and delivers it to the right atrium."],
];
export function functionOf(p: Detail) {
  if (p.site) return p.site.text;
  const faceAction = expressionAction(p.id);
  if (faceAction) return faceAction;
  if (p.key === "bronchi") {
    if (p.name === "Trachea")
      return "The windpipe carries air from the throat to the two main bronchi. Follow a smaller branch toward the air sacs.";
    if (/main bronchus/i.test(p.name))
      return "This main airway leads from the windpipe into one lung. It divides into branches that serve the lobes.";
    return "This airway supplies one region of the lung. Smaller tubes beyond it lead to air sacs where oxygen enters the blood.";
  }
  const match = muscleAction(p.name) ?? functions.find(([pattern]) => pattern.test(p.name));
  if (match) return match[1];
  if (p.key === "vessels")
    return "This artery carries blood away from the heart. Follow its course toward smaller branches and the tissue they supply.";
  if (p.key === "veins")
    return "This vein collects blood from smaller vessels and carries it back toward the heart.";
  if (p.key === "bones")
    return "Part of the supporting skeleton and its connections. Rotate the body to see how this piece relates to nearby bones.";
  return "Part of the muscular system. Follow its shape between the surrounding structures. A specific action is not mapped here yet.";
}
const roles: Partial<Record<Interior, string>> = {
  portal: "The portal vein delivers blood carrying absorbed nutrients from the digestive tract to the liver.",
  hepatic: "Blood leaves the liver through these veins on its way back to the heart.",
  ducts: "These small passages collect bile made by liver cells and conduct it toward the intestine.",
  supply: "This artery brings oxygen-rich blood to liver tissue.",
  bronchi: "Select a gold branch here or by name. Follow it from the main airway toward the air sacs.",
  pulmonaryA:
    "These vessels bring oxygen-poor blood from the right ventricle to capillaries around the air sacs.",
  pulmonaryV: "These vessels collect oxygen-rich blood from the air sacs and return it to the left atrium.",
  diaphragm: "As this sheet of muscle contracts, the domes descend. The chest expands and air flows in.",
  renalA: "These branches supply blood to the kidney filters.",
  renalV: "These veins return blood from the kidneys to the circulation.",
  drainage: "These two tubes carry urine from the kidneys down to the bladder.",
  inflow: "Urine from each kidney enters the bladder through one of these tubes.",
  outlet: "Urine leaves the bladder through the urethra. This experiment models collection only.",
  esophagus: "Waves of muscle contraction move swallowed food and liquid toward the stomach.",
  exit: "The first segment of the small intestine receives material as it leaves the stomach.",
  pancreaticDuct:
    "Digestive juices travel through these ducts to the intestine. Insulin takes a separate route into blood.",
  pancreaticA: "These branches supply the pancreas with oxygen and nutrients.",
  pancreaticV: "Venous blood carries pancreatic hormones toward the liver through the portal circulation.",
  duodenum:
    "Food leaving the stomach mixes with digestive juices here. Absorption readings cover the whole intestine.",
  jejunum: "This middle stretch of small intestine absorbs nutrients across its folded lining.",
  ileum:
    "This last stretch of small intestine connects to the large intestine. Absorption readings cover the whole intestine.",
  large:
    "Water is recovered from material left after digestion. The model combines intestinal water absorption.",
};
export function whatIsSelected(focus: Region | null, view: string) {
  if (!focus || !Object.hasOwn(interior, view)) return;
  const k = view as Interior;
  if (interior[k][0] !== focus || !roles[k]) return;
  return { name: interior[k][2], text: roles[k] };
}
