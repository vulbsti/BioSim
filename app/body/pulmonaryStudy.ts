import type { Site, Study } from "./depth";
import { airwaySite } from "./bronchialRoutes";
import { companion, fromBronchus } from "./lungNeighbours";
import { display } from "./model";
import { pulmonaryBranch, pulmonaryGroup, pulmonarySites } from "./pulmonaryBranches";

const sites: Site[] = [
  {
    id: "rv",
    name: "Right ventricle",
    note: "This chamber pumps blood toward both lungs. Choose Eject and watch the trunk light up as blood crosses the pulmonary valve. Enter to look at the valve from below.",
  },
  {
    id: "trunk",
    name: "Pulmonary trunk",
    note: "Blood passes through the pulmonary valve into this short trunk. It splits toward both lungs. Choose At split to enter the trunk, inspect each artery and look back at the three cusps.",
  },
  {
    id: "rightA",
    name: "Right pulmonary artery",
    note: "This branch passes behind the ascending aorta to reach the right lung. Smaller branches take blood to the capillaries around air sacs.",
  },
  {
    id: "leftA",
    name: "Left pulmonary artery",
    note: "This branch arches over the left main bronchus. Blood fans through both lobes toward capillaries around the air sacs.",
  },
  {
    id: "right",
    name: "Right lung",
    note: "Follow the two sets of branches. Blood arrives with less oxygen and returns with more. Choose Air sac to see how the change happens.",
  },
  {
    id: "left",
    name: "Left lung",
    note: "The heart fits into a hollow in this lung. Look inside an air sac to see oxygen cross into blood and carbon dioxide pass the other way.",
  },
  {
    id: "rightUpper",
    name: "Right superior pulmonary vein",
    note: "This vein brings oxygenated blood to the upper right inlet on the back of the left atrium. Return combines the veins of both lungs.",
  },
  {
    id: "rightLower",
    name: "Right inferior pulmonary vein",
    note: "Blood from the lower lobe of the right lung returns to the left atrium through this lower inlet.",
  },
  {
    id: "leftUpper",
    name: "Left superior pulmonary vein",
    note: "This upper inlet receives blood from the upper lobe of the left lung, including the tongue-shaped lingula.",
  },
  {
    id: "leftLower",
    name: "Left inferior pulmonary vein",
    note: "This vein collects blood from the lower lobe of the left lung and enters the back of the left atrium.",
  },
  {
    id: "la",
    name: "Left atrium",
    note: "Blood arrives here through four pulmonary vein openings. Enter the chamber to see the mitral valve that controls the way into the left ventricle.",
  },
];
const allSites = [...sites, ...pulmonarySites(sites)];
export const lungTarget = (s: string) => s === "right" || s === "left";
const sideFor = (s: string) => (s.startsWith("left") ? "left" : s.startsWith("right") ? "right" : "");
export function lungSide(key: string) {
  return sideFor(pulmonaryGroup(key));
}
export function lungPath(target: string, key: string) {
  target = pulmonaryGroup(target);
  if (!target || target === key) return true;
  if (lungTarget(target)) return lungSide(key) === target || key === "trunk" || key === "rv" || key === "la";
  const inlets = (id: string) => id.endsWith("Upper") || id.endsWith("Lower");
  if (target === "la") return inlets(key);
  if (inlets(target)) return key === "la";
  if (target === "rv" || target === "trunk") return ["trunk", "rv", "rightA", "leftA"].includes(key);
  return key === "trunk" || key === "rv";
}
export function lungStudy(parent: string, target: string, sample?: string): Study {
  const branch = pulmonaryBranch(target);
  const site = allSites.find((s) => s.id === (branch?.id ?? target));
  const neighbour =
    sample && ["pair", "airway", "main", "windpipe"].includes(sample) ? companion(target) : undefined;
  const picked =
    neighbour && sample !== "pair"
      ? sample === "windpipe"
        ? "FJ2541"
        : sample === "main"
          ? neighbour.main
          : neighbour.id
      : undefined;
  const air = !!picked;
  const upstream = picked && picked !== neighbour?.id ? airwaySite(picked) : undefined;
  const region =
    neighbour && neighbour.name.toLowerCase() + " region of the " + neighbour.lobe.toLowerCase() + " lobe";
  return {
    kind: "lung-loop",
    airPair: neighbour ? { id: neighbour.id, air, picked } : undefined,
    sites: allSites,
    targetGroup: branch?.group === target ? undefined : branch?.group,
    target: site?.id ?? "",
    parent: parent || "chambers",
    title: air ? (upstream?.name ?? neighbour!.name + " bronchus") : (site?.name ?? "Through the lungs"),
    note: upstream
      ? upstream.note
      : neighbour
        ? (air
            ? "This airway brings air in and lets it out."
            : "This artery carries blood toward the air sacs.") +
          " Both serve the " +
          region +
          ". Compare Inhale and Exhale. Air reverses direction while blood keeps moving toward the lungs."
        : (site?.note ??
          "Select a vessel to trace a branch in place. Choose Relax to see blood keep moving after the valve closes. Look from behind to see the veins returning blood to the heart."),
    metrics: ["venousContent", "content", "uptake"],
    scope: "Blood and both lungs",
    opening: "Reveal lung vessels",
    back:
      parent === "leg"
        ? "Back to blood route"
        : fromBronchus(parent)
          ? "Back to lung branch"
          : parent.startsWith("activity")
            ? "Back to heart flow"
            : "Back to chambers",
    reading: (f) =>
      neighbour
        ? "Air and blood rates cover both lungs. The beat and breath are slowed together. The finer tips are drawn to show branching. Tap the airway or the artery to switch."
        : "Blood arrives with " +
          display(f, "venousContent") +
          " mL of oxygen per litre and returns with " +
          display(f, "content") +
          ". Rates cover both lungs. The bright bands show direction. Fine branches are illustrated.",
  };
}
export function inletStudy(parent: string, target: string): Study {
  const veins = sites.filter((s) => s.id === "la" || s.id.endsWith("Lower") || s.id.endsWith("Upper"));
  const site = veins.find((s) => s.id === target);
  return {
    kind: "vein-mouths",
    sites: veins,
    target: site?.id ?? "",
    parent: parent || "lung-loop~chambers",
    scope: "Pulmonary veins · left atrium",
    title: site?.name ?? "Inside the left atrium",
    note:
      site?.id === "la"
        ? "This chamber fills when blood enters faster than it leaves. Scrub a beat. Can it still receive blood while it empties? Choose Mitral to see the way out."
        : (site?.note ??
          "Watch blood arrive through two openings on each side. Move toward the upper or lower vein. Compare what comes in from the lungs with what leaves through the mitral valve."),
    metrics: ["content", "uptake"],
    back: parent.startsWith("chambers") ? "Back to mitral valve" : "Back to pulmonary veins",
    reading: (f) =>
      "Blood arrives with " +
      display(f, "content") +
      " mL of oxygen per litre. In combines the four veins. A negative rate means brief backflow. Out crosses the mitral valve. The openings are reconstructed and the cells enlarged.",
  };
}
