import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import extension from "./airwayTree.json" with { type: "json" };
import { v3, pi, cos, sin } from "./tissue";

// Fine paths are an illustration, regenerated from the atlas with
// scripts/surfaces/airways.py. Each tree remains pickable with the
// named segmental bronchus it extends. Coordinates are in 0.1 mm.
export type Branch = [number[], number[][]];
const trees = extension as unknown as Record<string, Branch[]>;
export function extendTree(body: T.BufferGeometry, id: string) {
  return extendTips(body, trees[id.slice(2)]);
}
export function extendTips(body: T.BufferGeometry, additions: Branch[] | undefined, dir = 0) {
  const stations: number[] = [];
  if (!additions) return body;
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
        if (dir) seed = body.getAttribute("station").getX(i);
      }
    }
    // Seat the root in the nearest surface even after subdivision.
    near.lerp(point, 0.25);
    const at: number[] = [];
    const tips: T.Vector3[] = [],
      directions: T.Vector3[] = [];
    for (const [parent, x, y, z, r] of paths) {
      const end = v3(x, y, z).multiplyScalar(0.1),
        radius = r * 0.01;
      const start = parent < 0 ? near : tips[parent];
      const tangent = end.clone().sub(start).normalize();
      tips.push(end);
      directions.push(tangent);
      const prior = parent < 0 ? tangent : directions[parent];
      const normal = v3()
        .crossVectors(tangent, Math.abs(tangent.y) > 0.96 ? v3(1, 0, 0) : v3(0, 1, 0))
        .normalize();
      const bitangent = v3().crossVectors(tangent, normal);
      const length = end.distanceTo(start);
      const priorLength = parent < 0 ? seed : at[parent];
      at.push(priorLength + dir * length);
      const offset = vertices.length / 3;
      for (let i = 0; i <= 3; i++) {
        const t = i / 3;
        const center = start
          .clone()
          .lerp(end, t)
          .addScaledVector(prior, 0.32 * length * t * (1 - t) * (1 - t))
          .addScaledVector(tangent, radius * (t - 0.45));
        const width = radius * (1.15 - 0.33 * t);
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
  if (dir) twigs.setAttribute("station", new T.Float32BufferAttribute(stations, 1));
  const result = mergeGeometries([body, twigs]);
  body.dispose();
  twigs.dispose();
  return result;
}
