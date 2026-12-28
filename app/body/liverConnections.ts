import type { Piece, Detail } from "./explore";
import type { Metric } from "./model";
import type { Site } from "./surfaceParts";
import { address } from "./depth";
import { hepaticBranches } from "./hepaticBranches";

// Keep one arterial and one portal inventory, even though the organ
// labels in the atlas omit several branches and repeat others.
const inventory = new Map(hepaticBranches.map(([key, tree]) => [key, tree]));
export const liverPiece = (id: string) =>
  inventory.get(id) ??
  (id === "FJ3441"
    ? "hepatic"
    : id === "FJ3421"
      ? "supply"
      : id === "FJ3080"
        ? "ducts"
        : id === "FJ3641" || id === "FJ3443"
          ? "mesenteric"
          : undefined);
const classifications = {
  portal: [
    "Portal vein",
    "This vein brings blood from the gut and other abdominal organs to the liver. After a meal the incoming sugar from that meal is shown in gold. Select the branch where it enters the liver.",
    "At liver",
    "FJ1853",
  ],
  supply: [
    "Hepatic artery",
    "Red branches deliver oxygenated blood. The portal vein supplies a second stream. They mix in small channels called sinusoids.",
    "See artery",
    "FJ3081",
  ],
  hepatic: [
    "Hepatic veins",
    "Blood that has passed between liver cells drains into these blue branches. They empty into the vena cava along the back of the liver.",
    "See outflow",
    "hepatic",
  ],
  caval: [
    "Inferior vena cava",
    "This large vein passes behind the liver. Blood from below joins blood leaving the liver on the way to the heart. The liver outflow reading covers only the liver’s contribution.",
    "See outflow",
    "hepatic",
  ],
  mesenteric: [
    "Gut veins",
    "Veins from the intestine converge beside the pancreas. They bring absorbed sugar to the portal vein. Follow that supply to its branches inside the liver.",
    "See inflow",
    "FJ1853",
  ],
  splenic: [
    "Splenic vein",
    "This vein runs behind the pancreas to meet the superior mesenteric vein. Their junction forms the portal vein. The model pools the returning blood and has no separate splenic flow.",
    "See portal vein",
    "FJ1853",
  ],
  ducts: [
    "Bile ducts",
    "Green branches collect bile from liver tissue. Below the liver, a side branch connects to the gallbladder. Watch the lower passage deliver bile to the intestine.",
    "Follow bile",
    "bile",
  ],
  pancreaticPouch: [
    "Gallbladder",
    "This pouch stores bile against the lower surface of the liver. Its neck joins the ducts. Compare its size before and after a mixed meal.",
    "Watch release",
    "reservoir",
  ],
  pancreaticBend: [
    "Duodenum",
    "Bile reaches the first bend of the small intestine beside pancreatic juice. The final few millimetres of the opening are illustrated.",
    "Follow bile",
    "outlet",
  ],
} as const;
type Link = keyof typeof classifications;
export const hepaticTree = (k: Piece): k is "portal" | "supply" | "hepatic" | "mesenteric" | "ducts" =>
  k === "portal" || k === "supply" || k === "hepatic" || k === "mesenteric" || k === "ducts";
export const underLiver = (k: Piece) => k === "pancreaticPouch" || k === "pancreaticBend";
export const liverOrder = (p: Detail) =>
  p.key === "liver" ? -1 : Object.keys(classifications).indexOf(p.id.split("~")[1]);
export function connectionSite(code: string, id: string): Site {
  const [name, text, label, target] = classifications[code as Link];
  const bile = target === "bile" || target === "outlet" || target === "reservoir";
  return {
    name,
    text,
    organ: "liver",
    scope: bile ? "Storage and intestinal uptake" : "Whole liver and circulation",
    action:
      code === "caval"
        ? ["To heart", address("caval-return", id, "cava")]
        : [label, address(bile ? "biliary" : "liver-cut", id, target)],
  };
}
export function liverLinks(groups: Detail[]) {
  return groups.map((p) => {
    const code = p.id === "FJ3441" ? "caval" : p.id === "FJ3641" ? "splenic" : p.key;
    const id = "surface~" + code;
    const site = connectionSite(code, id);
    return { ...p, site, name: site.name, id };
  });
}
export function liverReadings(view: string): Metric[] | undefined {
  const [name, label] = view.split("~");
  const role = name === "surface" ? label : name;
  if (role === "secreting" || role === "ducts" || role === "pancreaticPouch" || role === "pancreaticBend")
    return ["bileStore", "bileRelease", "fatUptake"];
  if (role === "supply") return ["hepaticArtery", "content", "hepaticOut"];
  if (role === "draining" || role === "hepatic" || role === "caval")
    return ["hepaticOut", "gutFlow", "hepaticArtery"];
  if (role === "portal" || role === "mesenteric" || role === "splenic")
    return ["portal", "taggedPortal", "gutFlow"];
  if (role === "activity" || role === "inside") return ["gutFlow", "hepaticArtery", "hepaticOut"];
}
export const liverModes = { activity: "Blood in", draining: "Blood out", secreting: "Bile" } as const;
export type LiverMode = keyof typeof liverModes;
export function liverMode(view: string): LiverMode {
  const code = view.split("~")[0] === "surface" ? view.split("~")[1] : view.split("~")[0];
  return ["draining", "hepatic", "caval"].includes(code)
    ? "draining"
    : ["secreting", "ducts", "pancreaticBend", "pancreaticPouch"].includes(code)
      ? "secreting"
      : "activity";
}
export const liverAddress = (mode: LiverMode) => (mode === "activity" ? mode : mode + "~activity");
export function onTree(k: Piece, mode: LiverMode) {
  return mode === "secreting"
    ? underLiver(k) || k === "ducts"
    : mode === "draining"
      ? k === "hepatic"
      : k === "portal" || k === "supply" || k === "mesenteric";
}

// Link an example channel to what is known at organ scale. No branch
// has an independent flow estimate, and the bile store is downstream.
export function branchContext(role?: string) {
  const metrics = role ? liverReadings(role) : undefined;
  if (!metrics) return;
  const note =
    role === "ducts"
      ? "The readings track the gallbladder and intestine downstream. Flow in this bile duct is unknown."
      : role === "supply" || role === "hepatic"
        ? "Flow covers the whole liver. The contribution of any one branch is unknown."
        : undefined;
  return { metrics, note, scope: role === "ducts" ? "Gallbladder and intestine" : undefined };
}
