import * as T from "three";
import type { VesselGraph } from "../physical/vessel-flow";
import { detailsFor, type Detail } from "./explore";

export const supplyMap = [
  { id: "left-main", name: "Left main", part: "FJ2737", at: 0.42 },
  { id: "right-coronary", name: "Right artery", part: "FJ2723", at: 0.27 },
  { id: "circumflex", name: "Circumflex", part: "FJ2649", at: 0.44 },
  { id: "lad", name: "Front", part: "FJ2631", at: 0.42 },
];
export function supplySelected(id?: string) {
  return id === "surface~coronary" || supplyMap.some((s) => id === "surface~" + s.id);
}
export type BranchMark = { id: string; point: T.Vector3 };
export function supplyPoints(graph: VesselGraph, branch: (typeof supplyMap)[number]) {
  const root = branch.id === "left-main" || branch.id === "right-coronary";
  const path: T.Vector3[] = [],
    radii: number[] = [];
  for (const s of graph.segments) {
    if (s.part !== branch.part) continue;
    for (let j = path.length || root ? 3 : 0; j < s.points.length; j += 3) {
      path.push(new T.Vector3().fromArray(s.points, j).multiplyScalar(0.1));
      radii.push(s.radiusMm);
    }
  }
  return { path, radii };
}
// Trace only the intact atlas trunks. The first point on each origin is
// inside the aorta. Start at the next station on the actual artery.
export function connectSupply(g: T.BufferGeometry, graph: VesselGraph) {
  const travel = g.getAttribute("coronaryPath") as T.BufferAttribute;
  if (!travel || !g.index || !graph.segments) return [];
  travel.array.fill(0);
  const p = g.getAttribute("position"),
    v = new T.Vector3(),
    near = new T.Vector3();
  const marks: BranchMark[] = [];
  let fork = 0;
  for (const branch of supplyMap) {
    const { id, at } = branch;
    const right = id === "right-coronary";
    const root = right || id === "left-main";
    const { path } = supplyPoints(graph, branch);
    if (path.length < 2 || (!root && !fork)) continue;
    const start = root ? 0 : fork;
    let length = 0;
    const edges = path.slice(1).map((b, i) => {
      const line = new T.Line3(path[i], b),
        size = line.distance();
      const offset = length;
      length += size;
      return { line, offset, size };
    });
    if (id === "left-main") fork = length;
    const anchor = new T.Vector3();
    let best = Infinity;
    for (const range of detailsFor(g)) {
      if (range.id !== "surface~" + id) continue;
      for (let i = range.start; i < range.start + range.count; i++) {
        const key = g.index.getX(i);
        if (travel.getX(key) !== 0) continue;
        v.fromBufferAttribute(p, key);
        let distance = Infinity,
          along = 0;
        for (const { line, size, offset } of edges) {
          const t = line.closestPointToPointParameter(v, true);
          const d = line.at(t, near).distanceToSquared(v);
          if (d < distance) {
            distance = d;
            along = offset + size * t;
          }
        }
        // The sign chooses a clock. Leave zero for all other tissue.
        travel.setX(key, (right ? -1 : 1) * (1 + start + along));
        const score = Math.abs(along - at * length);
        if (score < best) {
          anchor.copy(v);
          best = score;
        }
      }
    }
    if (best < Infinity) marks.push({ id, point: anchor });
  }
  travel.needsUpdate = true;
  return marks;
}
// In the close view the junction would otherwise end on three flat caps.
// Carry the daughter vessels across the field of view with the trunk.
// The selected bounds still frame only the fork.
export function forkView(g: T.BufferGeometry, selection: Detail) {
  if (selection.id !== "surface~left-main") return selection;
  const pieces = detailsFor(g).filter((p) =>
    ["surface~left-main", "surface~lad", "surface~circumflex"].includes(p.id),
  );
  return { ...selection, pieces };
}
