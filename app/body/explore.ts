import { renalGroup } from "./renalConnections";
import { refine } from "../pulse/refine";
import * as T from "three";
import type { Part } from "../anatomy";
import type { Region } from "./organs";
import type { Frame, Metric, Case } from "./model";

// A mesh can belong both to the circulation layer and to an organ study.
// Source IDs here refer to the bundled BodyParts3D 4.0 atlas.
export const interior = {
  portal: ["liver", "#59d8ce", "Portal vein"],
  mesenteric: ["liver", "#4cb8b4", "Gut veins"],
  hepatic: ["liver", "#7599f7", "Hepatic veins"],
  ducts: ["liver", "#b7c94b", "Bile ducts"],
  supply: ["liver", "#f6755a", "Hepatic artery"],
  ventricles: ["brain", "#70c6ff", "Ventricles"],
  hippocampi: ["brain", "#ffac65", "Hippocampi"],
  callosum: ["brain", "#e4cdab", "Corpus callosum"],
  bronchi: ["lungs", "#ffdc9b", "Airways"],
  pulmonaryA: ["lungs", "#689ce7", "Arteries"],
  pulmonaryV: ["lungs", "#ff7764", "Veins"],
  diaphragm: ["lungs", "#ce8274", "Diaphragm"],
  renalA: ["kidneys", "#ff7263", "Arteries"],
  renalV: ["kidneys", "#649bee", "Veins"],
  drainage: ["kidneys", "#eac581", "Ureters"],
  inflow: ["bladder", "#f0bf6f", "Ureters"],
  outlet: ["bladder", "#74d6d0", "Urethra"],
  esophagus: ["stomach", "#efb87b", "Esophagus"],
  gastricA: ["stomach", "#ff7760", "Arteries"],
  gastricV: ["stomach", "#76afff", "Veins"],
  exit: ["stomach", "#5bd9bf", "Duodenum"],
  pancreaticDuct: ["pancreas", "#48cbb9", "Main & side ducts"],
  pancreaticBile: ["pancreas", "#bfcd54", "Bile passage"],
  pancreaticPouch: ["pancreas", "#99a841", "Gallbladder"],
  pancreaticBend: ["pancreas", "#de8962", "Duodenum"],
  pancreaticA: ["pancreas", "#f66e54", "Arteries"],
  pancreaticV: ["pancreas", "#78a7ff", "Veins"],
  duodenum: ["gut", "#f4bc60", "Duodenum"],
  jejunum: ["gut", "#72dfc1", "Jejunum"],
  ileum: ["gut", "#76a8fa", "Ileum"],
  large: ["gut", "#e67c67", "Large intestine"],
  underMuscle: ["skin", "#a44a39", "Muscles"],
  underBones: ["skin", "#d5c7ac", "Skeleton"],
  underVessels: ["skin", "#ed6355", "Vessels"],
} as const;
export type Interior = keyof typeof interior;
export type Lens = "Surface" | "Activity" | "Inside";
export type Piece = Region | Interior | "cerebral" | "veins" | "airway" | "ureters";

export const studyLabels: Partial<Record<Region, string>> = {
  liver: "Connections",
  pancreas: "Connections",
  bladder: "Connections",
  stomach: "Connections",
  gut: "Sections",
  skin: "Layers",
  muscle: "Parts",
  bones: "Parts",
  vessels: "Parts",
};
export const sections: Interior[] = ["duodenum", "jejunum", "ileum", "large"];
export const isLayer = (k: Region | null) => k === "bones" || k === "muscle" || k === "vessels";
function isInner(k: Piece): k is Interior {
  return k in interior;
}
export function region(k: Piece): Region {
  if (k === "cerebral") return "brain";
  if (isInner(k)) return interior[k][0];
  return k === "veins" ? "vessels" : k === "airway" ? "lungs" : k === "ureters" ? "kidneys" : k;
}

export function connections(p: Part): Interior[] {
  const { id, name } = p;
  const no = Number(id.slice(2));
  if (no >= 2441 && no <= 2541) return ["bronchi"];
  if (no >= 2881 && no <= 3070) return p.system === "arterial" ? ["pulmonaryA"] : ["pulmonaryV"];
  // Include one copy of the pre-hepatic portal trunk and the available
  // small-intestine tributaries. These also remain in the general vein layer.
  if (id === "FJ1853") return ["portal"];
  if (["FJ3438", "FJ3647", "FJ3415", "FJ3440"].includes(id)) return ["mesenteric"];
  if (id === "FJ3131") return ["diaphragm"];
  const renal = renalGroup(id, name);
  if (renal) return [renal];
  if (/ ureter$/i.test(name)) return ["drainage", "inflow"];
  if (id === "FJ3148") return ["outlet"];
  if (id === "FJ2563") return ["esophagus"];
  if (id === "FJ2573") return ["exit", "pancreaticBend"];
  if (/\b(gastric|gastro-?epiploic) artery$/i.test(name)) return ["gastricA"];
  if (/\b(gastric|gastro-?epiploic) vein$/i.test(name)) return ["gastricV"];
  if (id === "FJ1896") return ["pancreaticDuct"];
  if (id === "FJ3079" || id === "FJ3080") return ["pancreaticBile"];
  if (id === "FJ2817") return ["pancreaticPouch"];
  if (id === "FJ3432") return ["pancreaticA"];
  if (/pancreatic(oduodenal)? artery$/i.test(name)) return ["pancreaticA"];
  if (/pancreaticoduodenal vein$/i.test(name)) return ["pancreaticV"];
  return [];
}

const comparison: Partial<Record<Region, Metric>> = {
  heart: "output",
  brain: "brainFlow",
  liver: "portal",
  lungs: "breaths",
  pancreas: "insulin",
  gut: "gutFlow",
  vessels: "output",
  muscle: "muscleFlow",
  skin: "skinFlow",
  kidneys: "urine",
  bladder: "bladder",
};
export function activityKey(r: Region, id: Case): Metric | undefined {
  if (r === "stomach") return id === "drink" ? "water" : "stomach";
  if (r === "skin" && id === "heat") return "sweat";
  return comparison[r];
}
export function activity(r: Region, id: Case, f: Frame, rest: Frame) {
  const key = activityKey(r, id);
  if (!key) return 0;

  if (key === "water" || key === "stomach") return key === "water" ? f.water / 600 : f.stomach / 75;
  const value = f[key],
    reference = rest[key];
  return reference > 0 ? Math.log2(Math.max(value / reference, 0.001)) : value > 0 ? 1 : 0;
}

// Preserve a lookup into the merged index. No separate draw call per part.
export type Detail = {
  id: string;
  name: string;
  key: Piece;
  start: number;
  count: number;
  bounds: T.Box3;
  pieces?: Detail[];
  site?: import("./surfaceParts").Site;
};
// Several atlas meshes describe a single named bronchial tree. Keep the original
// face ranges available for ray casts. Only the inspection list groups them.
export function groupBranches(parts: Detail[]) {
  const groups = new Map<string, Detail>();
  for (const p of parts) {
    const current = groups.get(p.name);
    if (!current) groups.set(p.name, { ...p, bounds: p.bounds.clone(), pieces: [p] });
    else {
      current.pieces!.push(p);
      current.bounds.union(p.bounds);
      if (p.id < current.id) current.id = p.id;
    }
  }
  return [...groups.values()];
}
export function selectedPart(options: Detail[], id: string) {
  return options.find((p) => p.id === id || p.pieces?.some((piece) => piece.id === id)) ?? null;
}
export type SourceRange = Pick<Part, "id" | "name" | "indexCount" | "bounds">;
export function catalog(parts: SourceRange[], key: Piece): Detail[] {
  let cursor = 0;
  return parts.map((p) => {
    const start = cursor;
    cursor += p.indexCount;
    const [a, b] = p.bounds;
    return {
      id: p.id,
      name: p.name,
      key,
      start,
      count: p.indexCount,
      bounds: new T.Box3(new T.Vector3(...a).multiplyScalar(1000), new T.Vector3(...b).multiplyScalar(1000)),
    };
  });
}
export function detailsFor(g: T.BufferGeometry): Detail[] {
  return g.userData.details ?? [];
}
export function picked(g: T.BufferGeometry, face: number) {
  return detailsFor(g).find((entry) => face * 3 >= entry.start && face * 3 < entry.start + entry.count);
}

// Longest direction of each source mesh, estimated by power iteration.
// Only a texture orientation. The atlas does not contain fibre measurements.
export function direction(g: T.BufferGeometry) {
  const p = g.getAttribute("position");
  const c = new T.Box3().setFromBufferAttribute(p as T.BufferAttribute).getCenter(new T.Vector3());
  let xx = 0,
    yy = 0,
    zz = 0,
    xy = 0,
    yz = 0,
    xz = 0;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - c.x,
      y = p.getY(i) - c.y,
      z = p.getZ(i) - c.z;
    xx += x * x;
    yy += y * y;
    zz += z * z;
    xy += x * y;
    yz += y * z;
    xz += x * z;
  }
  const axis = new T.Vector3(1, 0.79, 0.43);
  for (let j = 0; j < 8; j++) {
    const { x, y, z } = axis;
    axis.set(xx * x + xy * y + xz * z, xy * x + yy * y + yz * z, xz * x + yz * y + zz * z).normalize();
  }
  const vector = new Int8Array(3 * p.count);
  for (let j = 0; j < p.count; j++) {
    vector[j * 3] = Math.round(127 * axis.x);
    vector[j * 3 + 1] = Math.round(127 * axis.y);
    vector[j * 3 + 2] = Math.round(127 * axis.z);
  }
  return new T.BufferAttribute(vector, 3, true);
}

// Subdivide only the chosen mesh. The overview keeps the original geometry
// and index ranges for picking. Never smooth neighbouring parts together.
export function closeUp(source: T.BufferGeometry, entry: Detail, refineSelection = true) {
  const points = source.getAttribute("position"),
    indices = source.getIndex()!;
  const remap = new Map<number, number>(),
    vertices: number[] = [],
    faces: number[] = [];
  for (const piece of entry.pieces ?? [entry])
    for (let i = piece.start; i < piece.start + piece.count; i++) {
      const id = indices.getX(i);
      if (!remap.has(id)) {
        remap.set(id, remap.size);
        vertices.push(points.getX(id), points.getY(id), points.getZ(id));
      }
      faces.push(remap.get(id)!);
    }
  const raw = new T.BufferGeometry();
  raw.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  raw.setIndex(faces);
  if (!refineSelection) {
    // Keep the original positions, normals and muscle fibre orientations in place.
    for (const [key, attr] of Object.entries(source.attributes)) {
      if (key === "position") continue;
      const values = new Float32Array(remap.size * attr.itemSize);
      for (const [old, next] of remap)
        for (let j = 0; j < attr.itemSize; j++)
          values[next * attr.itemSize + j] = (attr as T.BufferAttribute).getComponent(old, j);
      raw.setAttribute(key, new T.BufferAttribute(values, attr.itemSize));
    }
    raw.computeBoundingSphere();
    return raw;
  }
  const g = refine(raw, faces.length < 12000 ? 2 : 1);
  raw.dispose();
  const n = g.getAttribute("position").count;
  // Adjacent structures are hidden. Do not bake their shadows into the close-up.
  if (source.hasAttribute("contact"))
    g.setAttribute("contact", new T.BufferAttribute(new Uint8Array(n), 1, true));
  if (source.hasAttribute("axis")) g.setAttribute("axis", direction(g));
  g.setAttribute("lobe", new T.BufferAttribute(new Float32Array(n), 1));
  g.computeBoundingSphere();
  return g;
}
