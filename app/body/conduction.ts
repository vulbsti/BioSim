import * as T from "three";
import { refine } from "../pulse/refine";
import { v3, noise } from "./tissue";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Path = { start: number; end: number; r: number; points: T.Vector3[] };
const line = (xyz: number[][]) => xyz.map(([x, y, z]) => v3(x, y, z));
const sinus = line([
  [-46.9, 20.6, -10.2],
  [-47.8, 16.9, -10.6],
  [-48.25, 11.96, -10.2],
  [-48.95, 6.8, -8.8],
]);
export const impulseOrigin = sinus[0];
const av = line([
  [-23.8, -27.85, -8.85],
  [-20.8, -26.35, -7],
  [-17.2, -25.15, -6.7],
]);
const bundle = line([
  [-17.2, -25.15, -6.7],
  [-13.3, -24.97, -5.9],
  [-10.9, -25.7, -3.8],
  [-8, -27, 0],
]);
const septum = bundle[bundle.length - 1];

function tissuePath({ start, end, r, points }: Path) {
  const curve = new T.CatmullRomCurve3(points);
  const len = curve.getLength(),
    steps = Math.max(8, Math.ceil(len * 1.22));
  const g = new T.TubeGeometry(curve, steps, r, 9);
  const att = g.getAttribute("position"),
    t0 = new T.BufferAttribute(new Float32Array(att.count), 1);
  const point = v3(),
    mid = v3();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    curve.getPointAt(u, mid);
    for (let j = 0; j <= 9; j++) {
      const k = i * 10 + j;
      point.fromBufferAttribute(att, k);
      const radial =
        (0.95 + 0.116 * Math.cos((6.28 * j) / 3 + u * 4) + 0.08 * noise(i * 20 + (j % 9))) *
        (r >= 2 ? 0.11 + 0.89 * Math.pow(Math.sin(u * 3.14159), 0.42) : r < 1 ? 1 - 0.88 * u : 1 - 0.34 * u);
      point.lerp(mid, 1 - radial);
      att.setXYZ(k, point.x, point.y, point.z);
      t0.setX(k, start + (end - start) * u);
    }
  }
  g.setAttribute("onset", t0);
  g.computeVertexNormals();
  return g;
}
function combine(paths: Path[]) {
  const tubes = paths.map(tissuePath);
  const g = mergeGeometries(tubes);
  for (const m of tubes) m.dispose();
  return g;
}

// The atlas contains cavities, not a segmented conduction system. Map
// representative Purkinje fans onto the endocardium, following edges
// rather than drawing chords through the blood. Route from a distal
// septal insertion to distributed sites on the inner walls.
function fan(cavity: T.BufferGeometry, left: boolean) {
  const surface = refine(cavity, 1).translate(-20, -1332, -22);
  const ix = surface.index!.array,
    attr = surface.getAttribute("position");
  const verts = Array.from({ length: attr.count }, (_, k) => v3().fromBufferAttribute(attr, k));
  const neighbors = verts.map(() => new Set<number>());
  for (let j = 0; j < ix.length; j++) {
    const a = ix[j],
      b = ix[j + (j % 3 === 2 ? -2 : 1)];
    neighbors[a].add(b);
    neighbors[b].add(a);
  }
  surface.dispose();
  const target = left ? v3(22, -46, 15) : v3(8, -43, 21);
  const root = verts.reduce(
    (best, v, i) => (v.distanceToSquared(target) < verts[best].distanceToSquared(target) ? i : best),
    0,
  );
  const dist = verts.map(() => Infinity),
    back = verts.map(() => -1);
  const queue = [root];
  dist[root] = 0;
  for (let h = 0; h < queue.length; h++) {
    const a = queue[h];
    for (const b of neighbors[a]) {
      const len = dist[a] + verts[a].distanceTo(verts[b]);
      if (len >= dist[b] - 0.00001 || verts[b].y > -15) continue;
      dist[b] = len;
      back[b] = a;
      queue.push(b);
    }
  }
  const ends = [root];
  const lateral = left ? -1 : 1;
  for (let j = 0; j < 66; j++) {
    let next = -1,
      score = 6;
    for (let k = 0; k < verts.length; k++) {
      if (!Number.isFinite(dist[k]) || verts[k].y > -21 || dist[k] > 112) continue;
      let near = Infinity;
      for (const t of ends) {
        near = Math.min(near, verts[t].distanceToSquared(verts[k]));
        if (near < score) break;
      }
      if (near > score) {
        score = near;
        next = k;
      }
    }
    if (next < 0) break;
    ends.push(next);
  }
  const network: Path[] = [],
    visited = new Set([root]);
  const arrival = (k: number) => 0.174 + Math.min(0.054, dist[k] * 0.0005);
  for (const j of ends.slice(1)) {
    if (visited.has(j)) continue;
    const path = [j];
    let i = j;
    while (!visited.has(i)) {
      visited.add(i);
      i = back[i];
      path.push(i);
    }
    const r = 0.84 / Math.pow(1 + network.length * 0.15, 0.56);
    network.push({ start: arrival(i), end: arrival(j), r, points: path.reverse().map((k) => verts[k]) });
  }
  const main: Path = {
    start: 0.152,
    end: 0.174,
    r: left ? 1.55 : 1.22,
    points: [
      septum,
      v3(-3.8 - 1.92 * lateral, -30, 3.52 + 1.79 * lateral),
      v3(7.5 - 3.2 * lateral, -36, 11.3 + 3.57 * lateral),
      verts[root],
    ],
  };
  // Use the same distribution of terminals to spread light through the
  // surrounding ventricular myocardium.
  const tips = ends.map((k) => ({ p: verts[k], at: arrival(k) }));
  return { main, network, tips };
}

export function conduction(structures: Map<string, T.BufferGeometry>) {
  const left = fan(structures.get("FJ2422")!, true),
    right = fan(structures.get("FJ2423")!, false);
  const tips = [...left.tips, ...right.tips];
  const pacemaker: Path[] = [{ start: 0, end: 0.018, r: 2.86, points: sinus }];
  const avNode: Path[] = [{ start: 0.074, end: 0.138, r: 3.07, points: av }];
  for (let i = 0; i < 19; i++) {
    const side = i % 2 ? 1 : -1;
    const core = i < 11 ? sinus : av,
      lines = i < 11 ? pacemaker : avNode;
    const a = 0.16 + noise(i + 676) * 0.68;
    const p = new T.CatmullRomCurve3(core).getPointAt(a);
    const reach = noise(i + 38);
    const delta =
      i < 11
        ? v3(0.87 + reach * 0.89, -1.9 - 1.54 * reach, side * (0.92 + 1.9 * noise(i + 116)))
        : v3(-1.33 - 1.7 * reach, side * 0.94, 1.85 * side);
    const start = lines[0].start + a * (lines[0].end - lines[0].start);
    lines.push({
      start,
      end: start + 0.008,
      r: 0.35 + 0.39 * reach,
      points: [
        p,
        p.clone().add(delta),
        p
          .clone()
          .addScaledVector(delta, 1.7)
          .add(v3(-0.39, -0.68, side * 0.55)),
        p
          .clone()
          .addScaledVector(delta, 2.17)
          .add(v3(-0.52, -1.25, side * 0.87)),
      ],
    });
  }
  return {
    sinus: combine(pacemaker),
    av: combine(avNode),
    bundle: combine([{ start: 0.138, end: 0.152, r: 1.82, points: bundle }, left.main, right.main]),
    network: combine([...left.network, ...right.network]),
    tips,
  };
}

export function toWall(mesh: T.BufferGeometry, tips: ReturnType<typeof conduction>["tips"]) {
  const pos = mesh.getAttribute("position"),
    onset = new T.BufferAttribute(new Float32Array(pos.count), 1);
  const p = v3();
  const roof = v3(-22, 5, -17);
  for (let j = 0; j < pos.count; j++) {
    p.fromBufferAttribute(pos, j);
    let at = 1;
    if (!tips.length) {
      at =
        0.007 + Math.min(0.083, p.distanceTo(impulseOrigin) * 0.0012, 0.025 + p.distanceTo(roof) * 0.00109);
    } else {
      for (const t of tips) at = Math.min(at, t.at + p.distanceTo(t.p) * 0.0021);
    }
    onset.setX(j, at);
  }
  mesh.setAttribute("onset", onset);
  return mesh;
}
