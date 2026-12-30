import { faceOrder } from "./faceAssets";
import { connectionSite, hepaticTree, liverOrder, underLiver } from "./liverConnections";
import { pancreasConnection, pancreaticLink, pancreaticOrder, pancreaticParts } from "./pancreasConnections";
import { brainSite } from "./brainSurface";
import { pancreaticSite } from "./pancreasSites";
import { liverSite } from "./liverSurface";
import { address, entry, studyFor } from "./depth";
import { isLandmark } from "./landmarks";
import { glandTarget } from "./glandSurface";
import type { Case } from "./model";
import { Box3, type BufferGeometry } from "three";
import { surfaceRanges, mergeSites } from "./surfaceRanges";
import type { Region } from "./organs";
import { sections, type Detail, type Piece } from "./explore";

import { lobes } from "./bronchialRoutes";

export type Site = { name: string; text: string; organ?: Region; scope?: string; action?: [string, string] };
const airwayNames: Record<string, Site> = {
  FJ2541: {
    name: "Trachea",
    text: "Air from the nose passes through the throat and voice box into this windpipe. At the fork one main bronchus heads into each lung.",
    action: ["Branches", "FJ2541"],
  },
  FJ2450: {
    name: "Left main bronchus",
    text: "This main airway carries air toward the two lobes of the left lung.",
    action: ["Branches", "FJ2450"],
  },
  FJ2539: {
    name: "Right main bronchus",
    text: "Air enters this main branch before it divides to supply the three right lobes.",
    action: ["Branches", "FJ2539"],
  },
};
export function surfaceParts(key: Piece, entries: Detail[]): Detail[] {
  if (pancreasConnection(key)) return pancreaticParts(key, entries);
  if (key === "lungs" || key === "airway")
    return entries.map((p) => {
      const lobe = lobes.find(([code]) => p.id === "BP3D3-FMA" + code);
      const site: Site | undefined = lobe
        ? { name: lobe[1] + " lobe", text: lobe[3], action: ["Branches", "tree-" + lobe[0]] }
        : airwayNames[p.id];
      return site ? { ...p, id: "surface~" + p.id, name: site.name, site } : p;
    });
  if (key === "ureters")
    return entries.map((p) => {
      const left = p.id === "FJ3144";
      const name = (left ? "Left" : "Right") + " ureter",
        code = left ? "ureter-left" : "ureter-right",
        id = "surface~" + code;
      const text =
        "A pocket of urine opens this tube. A squeeze behind it moves the pocket toward the " +
        (left ? "left" : "right") +
        " inlet of the bladder. The two sides share one modeled production rate.";
      return { ...p, name, id, site: renalSite(code, name, text) };
    });
  if (key === "renalA" || key === "renalV")
    return entries.map((p) => {
      if (p.id === "FJ1932" || p.id === "FJ3659") {
        const supply = p.id === "FJ1932",
          id = "surface~" + (supply ? "renalAorta" : "renalIVC");
        const name = supply ? "Abdominal aorta" : "Inferior vena cava";
        const text = supply
          ? "The two renal arteries branch from this large artery. Kidney flow combines their blood supply. Only part of the plasma passes into the kidney filters."
          : "Both renal veins enter this large vein. Follow the returning blood past the liver to the right atrium.";
        return { ...p, id, name, site: renalSite(id.split("~")[1], name, text) };
      }
      const side = /right/i.test(p.name) ? "right" : "left";
      const name = (side === "right" ? "Right" : "Left") + " renal " + (key === "renalA" ? "artery" : "vein");
      const text =
        key === "renalA"
          ? "This vessel brings blood to the " +
            side +
            " kidney. Smaller branches lead toward the filters in the outer cortex."
          : "Water returned from the tubules rejoins blood. This vein drains the " +
            side +
            " kidney into the vena cava." +
            (side === "left"
              ? " It crosses in front of the aorta here."
              : " It has the shorter path to the vena cava here.");
      const id = key + "-" + side;
      const site = renalSite(id, name, text);
      return { ...p, id: "surface~" + id, name, site };
    });
  return entries;
}
function renalSite(id: string, name: string, text: string, parent = "surface~" + id): Site {
  return {
    name,
    text,
    scope: "Both kidneys",
    organ: "kidneys",
    action: id.startsWith("ureter-")
      ? ["Open tube", address("ureter", parent)]
      : id === "renalIVC"
        ? ["To heart", address("caval-return", parent)]
        : id === "renalAorta"
          ? ["One filter", address("nephron", address("kidney", parent, "blood"), "filter")]
          : id.startsWith("kidney-")
            ? ["Urine outlet", address("kidney", parent, "ureter")]
            : ["In section", address("kidney", parent, "blood")],
  };
}
export function kidneyRanges(g: BufferGeometry) {
  const xyz = g.getAttribute("position");
  return surfaceRanges(g, "kidneys", (i) => (xyz.getX(i) > 0 ? "kidney-left" : "kidney-right"), {
    "kidney-left": renalSite(
      "kidney-left",
      "Left kidney",
      "This kidney sits higher in the reference body. Open Section to trace filtered fluid through the tissue to the ureter.",
    ),
    "kidney-right": renalSite(
      "kidney-right",
      "Right kidney",
      "This kidney sits below the liver. Open Section to see where urine collects and how it reaches the ureter.",
    ),
  });
}
// Source parts 14–17 are still distinct, including where the loops touch.
// A source part anchors a representative study, never a local flux.
const bowel: Record<string, Site> = {
  duodenum: {
    name: "Duodenum",
    text: "The stomach empties into this first bend. Open it to see where bile and pancreatic juice join the contents.",
  },
  jejunum: {
    name: "Jejunum",
    text: "These middle loops absorb much of the digested meal. Look inside a sample of the lining to see where nutrients cross.",
  },
  ileum: {
    name: "Ileum",
    text: "The last loops of small intestine carry what remains toward the large intestine. Step inside a sample to see how the wall moves it.",
  },
  large: {
    name: "Large intestine",
    text: "The wide outer passage receives what remains after the small intestine. Here microbes ferment some fibre and the wall absorbs water. Choose Meal to follow a sample.",
  },
};
export function bowelRanges(g: BufferGeometry) {
  const kind = g.getAttribute("kind");
  if (!kind) return [];
  return surfaceRanges(g, "gut", (i) => sections[kind.getX(i) - 14] ?? "", bowel);
}
export function activeExterior(organ: Region | null) {
  return (
    organ === "brain" || organ === "gut" || organ === "kidneys" || organ === "liver" || organ === "pancreas"
  );
}
export function exteriorId(id: string, active: boolean) {
  return active ? (id ? id + "~activity" : "activity") : id;
}
function bowelSite(id: string, code: string, meal: boolean): Site {
  const scope = "Whole intestine";
  const site = bowel[code];
  if (code === "duodenum") return { ...site, scope, action: ["Open bend", address("bend", id)] };
  if (code === "jejunum") return { ...site, scope, action: ["See uptake", address("passage", id, "uptake")] };
  if (code === "ileum") return { ...site, scope, action: ["Step inside", address("tunnel", id)] };
  if (!meal) return { ...site, scope };
  return {
    ...site,
    text: "The wide outer passage receives the remains of a meal. Enter the colon to see water leave the sample and bacteria ferment fibre over several hours.",
    scope,
    action: ["Enter colon", address("colon-path", id)],
  };
}
// A choice on the body can open the same local study as the magnified
// surface. Other choices (a branch selector, a link to Pulse, an arterial
// viewpoint) have their own navigation and stay in their existing menus.
export function partEntry(organ: Region | null, part: Detail, trial: Case, mixed: boolean) {
  if (!organ || organ === "heart") return;
  if (organ === "lungs" && (part.id === "surface~FJ2541" || part.id === "FJ2541"))
    return {
      label: "Follow air",
      destination: address(
        "air-entry",
        (part.id.startsWith("surface") ? part.id : "activity~FJ2541") + "~body",
      ),
    };
  let action = part.site?.action;
  if (!action && isLandmark(organ)) {
    const lesson = entry(organ);
    if (lesson) action = [lesson[1], address(lesson[0], part.id, glandTarget(part.id))];
  }
  if (!action) return;
  const [label, destination] = action;
  const owner = organ === "pancreas" && destination.startsWith("bend~") ? "gut" : organ;
  if (!studyFor(owner, destination, trial, mixed)) return;
  return { label, destination };
}

// The cut shown on selecting a lobe exposes the very same named
// branches as the airway explorer. The trachea has a different action.
export function lobeSupply(part: Detail | null) {
  const id = part?.key === "lungs" ? part.site?.action?.[1] : undefined;
  return id?.startsWith("tree-") ? id : undefined;
}

export function lobeView(branch: Detail | null) {
  if (!branch || branch.key !== "bronchi") return;
  const lobe = lobes.find(
    ([code, , numbers]) => branch.id === "tree-" + code || numbers.some((n) => branch.id === "FJ" + n),
  );
  if (lobe) return "surface~BP3D3-FMA" + lobe[0];
}
export function branchFamily(groups: Detail[], id: string): Detail | undefined {
  const lobe = lobes.find(([code]) => id === "tree-" + code);
  if (!lobe) return;
  const [, name, numbers] = lobe;
  const branches = numbers.map((n) => groups.find((g) => g.id === "FJ" + n));
  const pieces = branches.flatMap((p) => p?.pieces ?? []);
  if (!pieces.length || branches.some((b) => !b)) return;
  const bounds = new Box3();
  for (const piece of pieces) bounds.union(piece.bounds);
  const site = {
    name: name + " airways",
    text:
      "The highlighted trees carry air to the " +
      name.toLowerCase() +
      " lobe. Choose a branch to trace its smaller passages. The finest tips are illustrative.",
  };
  return {
    id,
    name: site.name,
    key: "bronchi",
    start: 0,
    count: pieces.reduce((n, x) => n + x.count, 0),
    bounds,
    pieces,
    site,
  };
}
export function exteriorMember(p: Detail, organ: Region | null) {
  return (
    !!p.site &&
    ((p.site.organ ?? p.key) === organ ||
      (organ === "liver" && underLiver(p.key)) ||
      (organ === "lungs" && p.key === "airway"))
  );
}
export function exteriorList(
  parts: Detail[],
  organ: Region | null,
  active = false,
  meal = true,
  renalCut = false,
  showUreters = false,
) {
  const entries = mergeSites(
    parts.filter(
      (p) => exteriorMember(p, organ) && (p.key !== "ureters" || active || renalCut || showUreters),
    ),
  );
  if (organ === "face") return entries.sort((a, b) => faceOrder(a) - faceOrder(b));
  if (!activeExterior(organ)) return entries;
  if (organ === "liver") entries.sort((a, b) => liverOrder(a) - liverOrder(b));
  if (organ === "pancreas") entries.sort((a, b) => pancreaticOrder(a) - pancreaticOrder(b));
  if (organ === "gut") {
    const byOrder = (p: Detail) => sections.findIndex((k) => "surface~" + k === p.id);
    entries.sort((a, b) => byOrder(a) - byOrder(b));
  }
  return entries.map((p) => {
    const id = exteriorId(p.id, active),
      code = p.id.split("~")[1];
    if (organ === "gut") return { ...p, id, site: bowelSite(id, code, meal) };
    if (organ === "liver" && (hepaticTree(p.key) || underLiver(p.key)))
      return { ...p, id, site: connectionSite(code, id) };
    if (p.key === "cerebral") return { ...p, id };
    if (organ === "brain") return { ...p, id, site: brainSite(p.site!, code, id) };
    if (pancreasConnection(p.key)) return { ...p, id, site: pancreaticLink(p.key, id) };
    if (renalCut && p.key === "ureters") {
      const name = (id.endsWith("left") ? "Left" : "Right") + " collecting system";
      return {
        ...p,
        name,
        site: renalSite(
          code,
          name,
          "Urine drains from the tips of the pyramids into these small cups. Follow the branches as they join the ureter on this side. The gold wash shows direction.",
          id,
        ),
      };
    }
    if (!active) return p;
    if (organ === "liver") return { ...p, id, site: liverSite(code, id) };
    if (organ === "pancreas") return { ...p, id, site: pancreaticSite(code, id) };
    return { ...p, id, site: renalSite(code, p.name, p.site!.text, id) };
  });
}

function lobeName(branch: Detail) {
  const key = lobeView(branch);
  const label = lobes.find(([code]) => key === "surface~BP3D3-FMA" + code)?.[1];
  return label ? label.toLowerCase() + " lobe" : undefined;
}
export function airwayNote(p: Detail, breathing: boolean) {
  const name = lobeName(p);
  if (!name) return;
  if (breathing)
    return (
      (p.id.startsWith("tree-") ? "These branches serve the " : "This branch serves part of the ") +
      name +
      " shown in pink. Blue moves in and gold moves out. The volume is for both lungs."
    );
  return (
    p.site?.text ??
    "This tree supplies the " +
      name +
      ". Choose Activity to watch a breath move through it, or Show lobe to see the surrounding tissue."
  );
}
