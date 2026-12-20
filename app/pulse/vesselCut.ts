import * as T from "three";
import { fourChamberNormal } from "./section";

// A single oblique plane can leave the far half of an arch hanging in
// space. Keep a route through the vessel wall back to heart muscle.
// Compute it once in the reference pose. Each vertex carries the narrowest
// point on its route and a small extra cut per mm beyond that point, so
// the unsupported end recedes gradually as the cut reaches the bend.
export function vesselCut(g: T.BufferGeometry) {
  const pos = g.getAttribute("position"),
    kind = g.getAttribute("kind"),
    indices = g.index!;
  const vessel = (i: number) => kind.getX(i) === 1 || kind.getX(i) === 2;
  const p = new T.Vector3(),
    q = new T.Vector3();
  const neighbors: number[][] = [];
  for (let t = 0; t < indices.count; t += 3) {
    if (!vessel(indices.getX(t))) continue;
    for (let j = 0; j < 3; j++) {
      const i = indices.getX(t + j);
      (neighbors[i] ??= []).push(indices.getX(t + ((j + 1) % 3)), indices.getX(t + ((j + 2) % 3)));
    }
  }
  // Local millimetres. Seed both skins of each vessel near the myocardium.
  const contact = 1.5;
  const hash = (v: T.Vector3) =>
    Math.floor(v.x / contact) + 256 * Math.floor(v.y / contact) + 65536 * Math.floor(v.z / contact);
  const muscle = new Map<number, number[]>();
  for (let i = 0; i < pos.count; i++) {
    if (kind.getX(i) !== 0) continue;
    const cell = hash(p.fromBufferAttribute(pos, i));
    const bucket = muscle.get(cell);
    if (bucket) bucket.push(i);
    else muscle.set(cell, [i]);
  }
  function attached(v: T.Vector3) {
    const key = hash(v);
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) {
          const candidates = muscle.get(key + dx + dy * 256 + dz * 65536);
          if (candidates)
            for (const i of candidates) {
              if (q.fromBufferAttribute(pos, i).distanceToSquared(v) <= contact * contact) return true;
            }
        }
    return false;
  }
  const height = new Float64Array(pos.count);
  const limit = new Float64Array(pos.count).fill(Infinity);
  const anchor = new T.BufferAttribute(new Float32Array(pos.count * 4), 4);
  const queue: number[] = [],
    pending = new Uint8Array(pos.count);
  const touching = new Uint8Array(pos.count);
  for (let i = 0; i < neighbors.length; i++) {
    if (!neighbors[i]) continue;
    height[i] = p.fromBufferAttribute(pos, i).dot(fourChamberNormal);
    touching[i] = +attached(p);
  }
  // A vessel passing behind an atrium can graze it at one or two
  // vertices. Only an attached patch can support an uncut branch.
  for (let i = 0; i < neighbors.length; i++) {
    if (!touching[i]) continue;
    const ring = neighbors[i];
    let patch = false;
    for (let k = 0; k < ring.length; k += 2) {
      if (touching[ring[k]] && touching[ring[k + 1]]) {
        patch = true;
        break;
      }
    }
    if (!patch) continue;
    p.fromBufferAttribute(pos, i);
    limit[i] = height[i];
    anchor.setXYZW(i, p.x, p.y, p.z, 0);
    pending[i] = 1;
    queue.push(i);
  }
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head];
    pending[i] = 0;
    p.fromBufferAttribute(pos, i);
    for (const j of neighbors[i]) {
      const step = 0.195 * p.distanceTo(q.fromBufferAttribute(pos, j));
      const cut = Math.max(height[j], limit[i] + step);
      if (cut >= limit[j]) continue;
      limit[j] = cut;
      if (cut === height[j]) anchor.setXYZW(j, q.x, q.y, q.z, 0);
      else anchor.setXYZW(j, anchor.getX(i), anchor.getY(i), anchor.getZ(i), anchor.getW(i) + step);
      if (!pending[j]) {
        pending[j] = 1;
        queue.push(j);
      }
    }
  }
  return anchor;
}
