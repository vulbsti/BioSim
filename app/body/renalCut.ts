import * as T from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { contour } from "./incision";
import { packedSurface } from "./packedSurface";

// The HRA partitions a contiguous surface at named boundaries. Rejoin
// shared vertices on the storage grid before measuring paths or cutting.
export function joinRenal(parts: string[]) {
  const surfaces = parts.map((source) => packedSurface(source, 0).deleteAttribute("normal"));
  const merged = mergeGeometries(surfaces, true);
  const g = mergeVertices(merged, 0.001);
  g.computeVertexNormals();
  for (const part of surfaces) part.dispose();
  merged.dispose();
  return g;
}
function contains(loop: T.Vector2[], point: T.Vector2) {
  let inside = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const a = loop[j],
      b = loop[i];
    if (a.y > point.y !== b.y > point.y && point.x < a.x + ((point.y - a.y) * (b.x - a.x)) / (b.y - a.y))
      inside = !inside;
  }
  return inside;
}
// The capsule can be a closed annulus or one strip round the hilum.
// Alternate filled faces and holes, preserving nested islands.
export function renalFace(g: T.BufferGeometry, at: number, first?: number, count?: number) {
  const loops = contour(g, "z", at, first, count);
  const shapes: T.Shape[] = [];
  const parent: (T.Shape | undefined)[] = [];
  for (let i = 0; i < loops.length; i++) {
    let p = i - 1;
    while (p >= 0 && !contains(loops[p], loops[i][0])) p--;
    if (parent[p]) parent[p]!.holes.push(new T.Path(loops[i]));
    else {
      const next = new T.Shape(loops[i]);
      shapes.push(next);
      parent[i] = next;
    }
  }
  return shapes.length ? new T.ShapeGeometry(shapes).translate(0, 0, at) : undefined;
}

// Distances on the collecting wall. A pulse moves toward the outlet
// around bends and across cup joins, never across the adjoining air.
function wallField(g: T.BufferGeometry) {
  const position = g.getAttribute("position"),
    ids = g.index!.array;
  const neighbors = Array.from({ length: position.count }, () => new Set<number>());
  for (let i = 0; i < ids.length; i += 3) {
    const a = ids[i],
      b = ids[i + 1],
      c = ids[i + 2];
    neighbors[a].add(b).add(c);
    neighbors[b].add(a).add(c);
    neighbors[c].add(a).add(b);
  }
  const points = neighbors.map((_, i) => new T.Vector3().fromBufferAttribute(position, i));
  function nearest(outlet: T.Vector3, subset?: Iterable<number>) {
    let best = -1;
    for (const i of subset ?? points.keys())
      if (best < 0 || points[i].distanceToSquared(outlet) < points[best].distanceToSquared(outlet)) best = i;
    return best;
  }
  function distance(origins: number[]) {
    const dist = new Float64Array(points.length).fill(Infinity);
    const queue = [...origins],
      pending = new Uint8Array(points.length);
    for (const i of origins) {
      dist[i] = 0;
      pending[i] = 1;
    }

    for (let i = 0; i < queue.length; i++) {
      const a = queue[i];
      pending[a] = 0;
      for (const b of neighbors[a]) {
        const d = dist[a] + points[a].distanceTo(points[b]);
        if (d >= dist[b]) continue;
        dist[b] = d;
        if (!pending[b]) {
          queue.push(b);
          pending[b] = 1;
        }
      }
    }
    if (dist.some((d) => !Number.isFinite(d))) throw Error("Disconnected renal collecting system");
    return Float32Array.from(dist);
  }
  return { nearest, distance, points };
}

export function toPelvis(g: T.BufferGeometry, outlet: T.Vector3, mouthRadius = 0) {
  const field = wallField(g);
  // The ureter is a separate mesh here. One endpoint on the nearest
  // face leaves a long false detour for the other side of the mouth.
  const seeds = mouthRadius
    ? [...field.points.keys()].filter((i) => field.points[i].distanceToSquared(outlet) <= mouthRadius ** 2)
    : [];
  if (!seeds.length) seeds.push(field.nearest(outlet));
  g.setAttribute("route", new T.BufferAttribute(field.distance(seeds), 1));
}

// The rim of a cup can tilt across most of its width. Give every
// vertex of a shared rim the same arrival phase. Otherwise the crest
// can enter the funnel while the replay still describes the small cup.
export function collectingPass(
  g: T.BufferGeometry,
  tip: T.Vector3,
  small: T.BufferGeometry,
  large: T.BufferGeometry,
  pelvis: T.BufferGeometry,
) {
  const field = wallField(g);
  const vertices = [small, large, pelvis].map((m) => new Set(m.index!.array));
  const rim = (i: number) => [...vertices[i]].filter((k) => vertices[i + 1].has(k));
  const first = field.nearest(tip, vertices[0]);
  const ends = [
    field.distance([first]),
    field.distance(rim(0)),
    field.distance(rim(1)),
    g.getAttribute("route").array,
  ];
  const pass = g.getAttribute("renalAt"),
    at = [0.17, 0.35, 0.54, 0.76];
  pass.array.fill(-1);
  for (let i = 0; i < vertices.length; i++)
    for (const k of vertices[i]) {
      const before = ends[i][k],
        after = ends[i + 1][k];
      pass.setX(k, T.MathUtils.lerp(at[i], at[i + 1], before / Math.max(0.001, before + after)));
    }
  pass.needsUpdate = true;
}
