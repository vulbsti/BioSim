import type { VesselGraph } from "../physical/vessel-flow";
import type { Detail } from "./explore";
import type { Study } from "./depth";

export type Neighbor = { id: string; name: string };
export type CircuitBranch = Neighbor & {
  section?: (portal?: boolean) => import("./wallSample").WallSample | undefined;
  rich: boolean;
  vein: boolean;
  description: string;
  touches: Neighbor[];
  from: Neighbor[];
  to: Neighbor[];
};
export type CircuitAtlas = Map<string, CircuitBranch> & {
  bodySection?: (id: string) => import("./wallSample").WallSample | undefined;
};

export function branchKey(id: string) {
  return /^FJ\d{1,5}M?$/.test(id);
}

// Reviewed directions for specific joints. See PHYSIOLOGY_MODEL.md.
// A contact chain can traverse the same wall twice at a bifurcation.
const directed = new Set(["FJ3565/FJ3567", "FJ3567/FJ2143", "FJ3480/FJ3478"]);
const roles: Record<string, string> = {
  FJ3565: "Blood splits here toward the pelvis and leg.",
  FJ3567: "Continues as the femoral artery at the groin.",
  FJ2143: "Delivers oxygen-rich blood to the right leg.",
  FJ3480: "Drains the left adrenal gland.",
  FJ3478: "Drains the left kidney toward the vena cava.",
};

// Only use contacts between named walls. A close approach, a gap in the
// source or two different walls with a similar name do not establish a join.
export function circuitAtlas(graph: VesselGraph, detail: Detail[]): CircuitAtlas {
  const index = new Map(detail.map((part) => [part.id, part.name]));
  const branches: CircuitAtlas = new Map();
  for (const s of graph.segments) {
    const id = s.part;
    const name = index.get(id);
    if (!name || branches.has(id) || !branchKey(id)) continue;
    const pulmonary = s.circuit.startsWith("pulmonary-");
    const vein = !s.away;
    const description = pulmonary
      ? vein
        ? "Blood from the lungs to the left heart."
        : "Blood from the right heart to the lungs."
      : vein
        ? "Returns blood toward the right heart."
        : "Brings oxygen-rich blood to tissue.";
    branches.set(id, {
      id,
      name,
      vein,
      rich: vein === pulmonary,
      description: roles[id] ?? description,
      touches: [],
      from: [],
      to: [],
    });
  }
  for (const s of graph.segments) {
    if (s.parent === null || s.junction !== "contact") continue;
    const parent = graph.segments[s.parent];
    if (parent.part === s.part || parent.circuit !== s.circuit) continue;
    const start = branches.get(s.away ? parent.part : s.part);
    const end = branches.get(s.away ? s.part : parent.part);
    if (!start || !end || start.touches.some((x) => x.id === end.id)) continue;
    start.touches.push({ id: end.id, name: end.name });
    end.touches.push({ id: start.id, name: start.name });
    for (const [a, b] of [
      [start, end],
      [end, start],
    ]) {
      if (!directed.has(a.id + "/" + b.id)) continue;
      a.to.push({ id: b.id, name: b.name });
      b.from.push({ id: a.id, name: a.name });
    }
  }
  return branches;
}

export function showCircuitBranch(study: Study, atlas?: CircuitAtlas) {
  study.branches = atlas;
  if (!branchKey(study.target)) return;
  const wall = atlas?.get(study.target);
  if (!wall) {
    if (atlas) study.target = "";
    return;
  }
  study.title = wall.name;
  study.note = wall.description;
  study.reading = () => "The window stays on the replay sample. This branch has no separate gas measurement.";
}
