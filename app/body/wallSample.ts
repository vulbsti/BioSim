import * as T from "three";
import type { VesselGraph } from "../physical/vessel-flow";
import type { BodyMeshes } from "./anatomy";
import { portalVeinId } from "./insulinRoute";
import { closeUp, detailsFor } from "./explore";

export type WallSample = {
  id: string;
  name: string;
  vein: boolean;
  rich: boolean;
  // Local frame in atlas mm. X follows the atlas route. The centreline
  // and fitted outer surface stay separate from the illustrated lining.
  center: T.Vector3;
  axis: T.Vector3;
  up: T.Vector3;
  front: T.Vector3;
  half: number;
  radius: number;
  centers: T.Vector3[];
  rings: number[][];
};

type Link = VesselGraph["segments"][number];
const points = (segment: Link) => {
  const line: T.Vector3[] = [];
  for (let i = 0; i < segment.points.length; i += 3)
    line.push(new T.Vector3().fromArray(segment.points, i).multiplyScalar(0.1));
  return segment.away ? line : line.reverse();
};

function portion(link: Link) {
  if (
    link.junction === "detached" ||
    link.circuit === "portal" ||
    link.radiusMm < 0.7 ||
    link.points.length < 12
  )
    return;
  const path = new T.CatmullRomCurve3(points(link)),
    length = path.getLength(),
    radius = link.radiusMm;
  if (length < 6 * radius) return;
  return { path, length, radius, link };
}

type Portion = NonNullable<ReturnType<typeof portion>>;

// The named portal trunk is split at each tributary. Follow only its
// own source chain, from the root toward the confluence. The centre
// line runs in reverse because the blood returns to the liver.
function portalTrunk(graph: VesselGraph): Portion | undefined {
  const links = graph.segments;
  const same = (s: Link) =>
    s.part === portalVeinId && s.circuit === "portal" && !s.away && s.junction === "source";
  const trunk = links.filter(same);
  const roots = trunk.filter((s) => s.parent === null);
  if (roots.length !== 1) return;
  const pathPoints = points(roots[0]).reverse();
  let link = roots[0];
  for (let n = 1; n < trunk.length; n++) {
    const parent = links.indexOf(link);
    const next = trunk.filter((s) => s.parent === parent);
    if (next.length !== 1) return;
    link = next[0];
    const chain = points(link).reverse();
    if (chain.length < 2 || !chain[0].equals(pathPoints[pathPoints.length - 1])) return;
    pathPoints.push(...chain.slice(1));
  }
  const path = new T.CatmullRomCurve3(pathPoints.reverse());
  const length = path.getLength(),
    radius = roots[0].radiusMm;
  if (length < 6 * radius) return;
  return { path, length, radius, link: roots[0] };
}

// Reject sharp turns, branches, caps and poorly centred segments.
// Check all radial directions against this specific wall, never a
// nearby vein or the other arm of a fork. Only run when requested.
function fit(mesh: T.Mesh, s: Portion, at: number) {
  const { path, length, radius } = s;
  const half = Math.min(4.15 * radius, 0.385 * length);
  if (at * length < half + 0.35 * radius || (1 - at) * length < half + 0.35 * radius) return;
  const take = (v: number) => path.getPointAt(at + (half / length) * v);
  const start = take(-1),
    end = take(1),
    center = take(0);
  if (start.distanceTo(end) < 1.9 * half) return;
  const axis = end.clone().sub(start).normalize();
  const up = new T.Vector3(0, 0, 1);
  if (Math.abs(axis.z) > 0.87) up.set(0, 1, 0);
  const front = axis.clone().cross(up).normalize();
  up.crossVectors(front, axis);
  const ray = new T.Raycaster();
  ray.far = 2.18 * radius;
  const centers: T.Vector3[] = [],
    rings: number[][] = [];
  const rows = 16,
    columns = 20;
  let sum = 0;
  for (let i = 0; i <= rows; i++) {
    const x = (2 * i) / rows - 1,
      p = take(x);
    const error = p
      .clone()
      .sub(center)
      .addScaledVector(axis, -x * half)
      .length();
    if (error > radius * 0.82) return;
    centers.push(p);
    const ring: number[] = [];
    let low = Infinity,
      high = 0;
    for (let j = 0; j < columns; j++) {
      const a = (2 * Math.PI * j) / columns;
      ray.ray.origin.copy(p);
      ray.ray.direction.copy(up).multiplyScalar(Math.cos(a)).addScaledVector(front, Math.sin(a));
      const r = ray.intersectObject(mesh, false)[0]?.distance;
      if (!r || r < 0.37 * radius) return;
      low = Math.min(low, r);
      high = Math.max(high, r);
      if (high > low * 2.6) return;
      ring.push(r);
      sum += r;
    }
    rings.push(ring);
  }
  const mean = sum / (columns * (rows + 1));
  if (
    half / mean < 2.35 ||
    half / mean > 4.65 ||
    rings.some((row) => row.some((r) => r < 0.58 * mean || r > 1.46 * mean))
  )
    return;
  return { axis, up, front, center, centers, rings, half, radius: mean };
}

export function fitWall(
  body: BodyMeshes,
  graph: VesselGraph,
  id: string,
  portal = false,
): WallSample | undefined {
  const options = (
    portal && id === portalVeinId
      ? [portalTrunk(graph)]
      : graph.segments.filter((s) => s.part === id).map(portion)
  )
    .filter((s): s is Portion => !!s)
    .sort((a, b) => b.length * b.radius - a.length * a.radius)
    .slice(0, 4);
  if (!options.length) return;
  const vein = !options[0].link.away;
  const source = body.get(vein ? "veins" : "vessels")?.geometry;
  const detail = source && detailsFor(source).find((d) => d.id === id);
  if (
    !detail ||
    !source ||
    !/\b(artery|vein)\b/i.test(detail.name) ||
    /\b(set|plexus|sinus|network|arch)\b/i.test(detail.name)
  )
    return;
  if (vein !== /\bvein\b/i.test(detail.name)) return;
  const shell = closeUp(source, detail, false);
  const mesh = new T.Mesh(shell, new T.MeshBasicMaterial({ side: T.DoubleSide }));
  try {
    for (const option of options)
      for (const at of [0.5, 0.34, 0.66, 0.22, 0.78]) {
        const shape = fit(mesh, option, at);
        if (shape)
          return {
            ...shape,
            id,
            name: detail.name,
            vein,
            rich: vein === option.link.circuit.startsWith("pulmonary-"),
          };
      }
  } finally {
    shell.dispose();
    mesh.material.dispose();
  }
}
