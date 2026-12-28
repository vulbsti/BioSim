import * as T from "three";
import { sat, v3 } from "./tissue";
import type { VesselGraph } from "../physical/vessel-flow";
import type { hepaticFlow } from "./hepaticFlow";
import extension from "./portalTree.json" with { type: "json" };
import type { Branch } from "./arbor";
import { stations, alongRoute } from "./vascular";

const trees = extension as unknown as Record<number, Branch[]>;

// A local texture in atlas space. R stores proximity to an actual vessel
// wall for contact shadows. GBA carries the distance and phase of the
// nearest portal tip, including illustrated continuations. This illustrates transfer, not a map of
// measured local perfusion. The volume stays fixed while the cut travels.
export function hepaticBed(flow: ReturnType<typeof hepaticFlow>, surface: T.BufferGeometry) {
  surface.computeBoundingBox();
  const step = 2.3;
  const box = surface.boundingBox!.clone().expandByScalar(step * 3);
  const dim = box.getSize(v3()).divideScalar(step).ceil(),
    { x: w, y: h, z: d } = dim;
  const data = new Uint8Array(w * h * d * 4);
  const field = new T.Data3DTexture(data, w, h, d);
  field.minFilter = field.magFilter = T.LinearFilter;
  field.needsUpdate = true;
  const origin = box.min;
  const size = dim.clone().multiplyScalar(step);
  function stamp(p: T.Vector3, r: number, phase?: number) {
    const x = (p.x - origin.x) / step - 0.5,
      y = (p.y - origin.y) / step - 0.5,
      z = (p.z - origin.z) / step - 0.5;
    const n = r / step;
    for (let k = Math.max(0, Math.ceil(z - n)); k <= Math.min(d - 1, z + n); k++)
      for (let j = Math.max(0, Math.ceil(y - n)); j <= Math.min(h - 1, y + n); j++)
        for (let i = Math.max(0, Math.ceil(x - n)); i <= Math.min(w - 1, x + n); i++) {
          const s = (i - x) ** 2 + (j - y) ** 2 + (k - z) ** 2;
          if (s >= n * n) continue;
          const ix = 4 * ((k * h + j) * w + i);
          const value = Math.round(255 * sat(1 - s / (n * n)) ** 2);
          if (phase === undefined) {
            if (data[ix] < value) data[ix] = value;
          } else if (data[ix + 1] < value) {
            data[ix + 1] = value;
            const u = phase + Math.sqrt(s) * step * 0.225;
            data[ix + 2] = Math.round((0.5 + 0.5 * Math.cos(u)) * value);
            data[ix + 3] = Math.round((0.5 + 0.5 * Math.sin(u)) * value);
          }
        }
  }
  const p = v3();
  const portal = new Set<string>();
  for (const { position, id, role } of flow.routes) {
    if (role === "portal") portal.add(id);
    for (let j = 0; j < position.count; j++) stamp(p.fromBufferAttribute(position, j), 4.6);
  }
  function connect(graph: VesselGraph, valid: Uint8Array) {
    const parents = new Set(graph.segments.map((s) => s.parent)),
      routes = stations(graph);
    const tips = [];
    const branches = new Map<string, Branch[]>();
    for (const [i, s] of graph.segments.entries()) {
      if (
        !valid[i] ||
        !portal.has(s.part) ||
        !s.away ||
        s.circuit !== "portal" ||
        parents.has(i) ||
        s.radiusMm > 1.82 ||
        s.points.length < 6
      )
        continue;
      const path = routes.get(s.part);
      if (!path) continue;
      const end = v3()
        .fromArray(s.points, s.points.length - 3)
        .multiplyScalar(0.1);
      if (!box.containsPoint(end)) continue;
      const extra = trees[i];
      if (
        extra?.length &&
        extra.every(([base]) => p.fromArray(base).multiplyScalar(0.1).distanceToSquared(end) < 0.01)
      ) {
        const list = branches.get(s.part) ?? [];
        list.push(...extra);
        branches.set(s.part, list);
      } else stamp(end, 12, alongRoute(end, path) * 0.225);
      tips.push({ at: end, id: s.part, segment: i });
    }
    for (const [id, additions] of branches) {
      flow.grow(id, additions, (at, mm, leaf) => {
        stamp(at, 2.7);
        if (leaf) stamp(at, 7.6, mm * 0.225);
      });
    }
    field.needsUpdate = true;
    return tips;
  }
  const uniforms = {
    bedField: { value: field },
    bedSize: { value: size },
    bedMin: { value: origin },
    delivery: flow.sugar,
    deliverTint: flow.tint,
    deliverTime: flow.elapsed,
  };
  return { connect, uniforms, dispose: () => field.dispose() };
}
