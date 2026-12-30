import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import extension from "./airwayTree.json" with { type: "json" };
import infill from "./airwayInfill.json" with { type: "json" };
import { v3, pi, cos, sin } from "./tissue";

// Fine paths are an illustration, regenerated from the atlas with
// scripts/surfaces/airways.py. Each tree remains pickable with the
// named segmental bronchus it extends. Coordinates are in 0.1 mm.
export type Branch = [number[], number[][]];
const trees = extension as unknown as Record<string, Branch[]>;
const additions = infill as unknown as Record<string, Branch[]>;
function branches(id: string) {
  const base = trees[id.slice(2)],
    extra = additions[id.slice(2)];
  return extra ? [...(base ?? []), ...extra] : base;
}
// Use the very same leaf test as the fitted tube. The terminal wall
// tapers around this point. No second set of endpoints is generated.
export function airwayTips(id: string) {
  const sites: { end: T.Vector3; direction: T.Vector3; extra: boolean }[] = [];
  const original = trees[id.slice(2)]?.length ?? 0;
  for (const [index, [base, paths]] of (branches(id) ?? []).entries()) {
    const parents = new Set(paths.map(([j]) => j));
    paths.forEach(([parent, x, y, z], i) => {
      if (parents.has(i)) return;
      const end = v3(x, y, z).multiplyScalar(0.1);
      const start = v3()
        .fromArray(parent < 0 ? base : paths[parent], parent < 0 ? 0 : 1)
        .multiplyScalar(0.1);
      sites.push({ end, extra: index >= original, direction: end.clone().sub(start).normalize() });
    });
  }
  return sites;
}
export function extendTree(body: T.BufferGeometry, id: string) {
  return extendTips(body, branches(id));
}
export function extendTips(body: T.BufferGeometry, additions: Branch[] | undefined, dir = 0) {
  if (!additions) return body;
  const twigs = tipGeometry(body, additions, dir);
  const result = mergeGeometries([body, twigs]);
  body.dispose();
  twigs.dispose();
  return result;
}

// Each child inherits the distance along its parent. The optional visitor
// carries the same phase into surrounding tissue at each branch end.
export function tipGeometry(
  body: T.BufferGeometry,
  additions: Branch[],
  dir: number,
  attribute = "station",
  visit?: (at: T.Vector3, mm: number, leaf: boolean) => void,
) {
  const stations: number[] = [];
  const sides = 7;
  const vertices: number[] = [],
    index: number[] = [];
  const pos = body.getAttribute("position");
  for (const [base, paths] of additions) {
    const point = v3().fromArray(base).multiplyScalar(0.1);
    let gap = Infinity,
      seed = 0;
    const v = v3(),
      near = v3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const d = v.distanceToSquared(point);
      if (d < gap) {
        near.copy(v);
        gap = d;
        if (dir) seed = body.getAttribute(attribute).getX(i);
      }
    }
    // Seat the root in the nearest surface even after subdivision.
    near.lerp(point, 0.25);
    const at: number[] = [];
    const tips: T.Vector3[] = [],
      directions: T.Vector3[] = [];
    const parents = new Set(paths.map(([j]) => j));
    for (const [parent, x, y, z, r] of paths) {
      const end = v3(x, y, z).multiplyScalar(0.1),
        radius = r * 0.01;
      const start = parent < 0 ? near : tips[parent];
      const tangent = end.clone().sub(start).normalize();
      tips.push(end);
      directions.push(tangent);
      const prior = parent < 0 ? tangent : directions[parent];
      // Bend out of the parent and ease into the new direction. Carry a
      // common normal around the bend to avoid pinched or twisting forks.
      const bend = prior.clone().sub(tangent);
      const normal = v3().crossVectors(tangent, prior);
      if (normal.lengthSq() < 1e-7)
        normal.crossVectors(tangent, Math.abs(tangent.y) > 0.96 ? v3(1, 0, 0) : v3(0, 1, 0));
      normal.normalize();
      const length = end.distanceTo(start);
      const priorLength = parent < 0 ? seed : at[parent];
      const station = priorLength + dir * length;
      at.push(station);
      const leaf = !parents.has(at.length - 1);
      visit?.(end, station, leaf);
      const offset = vertices.length / 3;
      for (let i = 0; i <= 3; i++) {
        const t = i / 3;
        const center = start
          .clone()
          .lerp(end, t)
          .addScaledVector(bend, 0.82 * length * t * (1 - t) * (1 - t))
          .addScaledVector(tangent, radius * (t - 0.45));
        const axis = tangent.clone().addScaledVector(bend, 0.82 * (1 - t) * (1 - 3 * t));
        const bitangent = v3().crossVectors(axis, normal).normalize();
        const width = radius * (1.15 - 0.33 * t - (leaf ? 0.56 * t * t : 0));
        for (let k = 0; k < sides; k++) {
          const angle = (2 * pi * k) / sides;
          const p = center
            .clone()
            .addScaledVector(normal, cos(angle) * width)
            .addScaledVector(bitangent, sin(angle) * width);
          vertices.push(...p.toArray());
          if (dir) stations.push(priorLength + dir * length * t);
          const a = offset + i * sides + k,
            b = offset + i * sides + ((k + 1) % sides);
          if (i) index.push(a - sides, b - sides, a, a, b - sides, b);
          if (i === 3 && k > 0 && k < sides - 1) index.push(offset + 3 * sides, a, b);
        }
      }
    }
  }
  const twigs = new T.BufferGeometry()
    .setAttribute("position", new T.Float32BufferAttribute(vertices, 3))
    .setIndex(index);
  twigs.computeVertexNormals();
  if (dir) twigs.setAttribute(attribute, new T.Float32BufferAttribute(stations, 1));
  return twigs;
}
