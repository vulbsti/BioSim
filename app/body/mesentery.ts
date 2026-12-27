import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { jejunum, ileum } from "./gutWaves";
import { stations, alongRoute } from "./vascular";
import type { Territory } from "./mealRoute";

// Small branches are absent from this atlas. The coils and major vein
// constrain the endpoints. The divisions, arches and widths between
// them are illustrative. Never split the absorption estimate by branch.
type V = T.Vector3;
type Path = ReturnType<typeof stations>;

// Intersections along the fitted FJ3647 centerline, in atlas mm.
// The binding below snaps a join to its own vessel, never to a
// neighboring artery. A separate illustration drains lymph to the sac.
const joins = [
  [
    [-8.7, 1108.6, 34.6],
    [-9.2, 1106.4, 36.7],
    [-10.4, 1101.7, 41.2],
    [-12.1, 1090.6, 46.7],
    [-12.8, 1072.9, 42.9],
    [-10.4, 1101.7, 41.2],
    [-12.8, 1072.9, 42.9],
  ],
  [
    [-12.3, 1056.1, 36.2],
    [-12.8, 1072.9, 42.9],
    [-12.1, 1090.6, 46.7],
    [-12.3, 1056.1, 36.2],
    [-25, 1034, 26],
    [-35, 1023, 19],
    [-39, 1017, 18],
    [-47, 1001, 13],
  ],
];
const spread = [
  [1.1, 25.5, 54, 82.31, 111.15, 135.1, 155.14, 181.22],
  [1.46, 20.34, 43.16, 61.54, 82.7, 107.94, 128.51, 149.5, 181.19],
];
const vector = (p: number[]) => new T.Vector3(...p);

// Locate the mesenteric side of the actual, moving bowel wall in its
// resting position. Adjacent loops with a different material ID cannot
// receive the attachment.
function contactSurface(g: T.BufferGeometry, kind: number) {
  const source = g.getAttribute("position"),
    tags = g.getAttribute("kind"),
    normal = g.getAttribute("normal");
  if (!tags) return;
  const points: V[] = [],
    index: number[] = [];
  for (let i = 0; i < source.count; i++)
    if (tags.getX(i) === kind) {
      points.push(new T.Vector3().fromBufferAttribute(source, i));
      index.push(i);
    }
  if (!points.length) return;
  return (center: V, base: V) => {
    const aim = center.clone().addScaledVector(base.clone().sub(center).normalize(), 9.7);
    let best = Infinity,
      chosen = 0;
    for (let i = 0; i < points.length; i++) {
      const v = points[i];
      const d = v.distanceToSquared(aim) + 0.081 * v.distanceToSquared(center);
      if (d < best) {
        best = d;
        chosen = i;
      }
    }
    return {
      wall: points[chosen].clone(),
      inward: new T.Vector3().fromBufferAttribute(normal, index[chosen]).normalize().negate(),
    };
  };
}

function nearestRoot(seed: V, links: NonNullable<ReturnType<Path["get"]>>) {
  let near = Infinity;
  const answer = seed.clone();
  for (const { dir, from, span } of links) {
    const t = Math.min(span, Math.max(0, seed.clone().sub(from).dot(dir)));
    const v = from.clone().addScaledVector(dir, t),
      d = v.distanceToSquared(seed);
    if (d < near) {
      near = d;
      answer.copy(v);
    }
  }
  return answer;
}

type End = { point: V; mm: number };
export function territoryMesh(g: T.BufferGeometry, territory: Territory, paths?: Path) {
  const lymph = !paths;
  const coil = territory === "jejunum" ? 0 : 1;
  const surface = contactSurface(g, 15 + coil);
  const trunk = paths?.get("FJ3647");
  if (!surface || (paths && !trunk?.length)) return;
  const source = coil ? ileum : jejunum;
  const guide = new T.CatmullRomCurve3(source.map(vector));
  const pieces: T.BufferGeometry[] = [];
  const contacts: V[] = [],
    hubs: V[] = [];
  // Each converging branch ends at exactly the position and transport
  // phase of the collecting parent. Width increases toward the parent.
  function link(start: V, to: End, width: number, rise: number, bow: number, node = false): End {
    const length = start.distanceTo(to.point);
    if (length < 0.12) return to;
    const delta = to.point.clone().sub(start);
    const cross = new T.Vector3(delta.y, -delta.x, 0).normalize().multiplyScalar(bow);
    const breakAt = (t: number, z: number) =>
      start
        .clone()
        .lerp(to.point, t)
        .addScaledVector(cross, Math.sin(t * Math.PI))
        .add(new T.Vector3(0, 0, z));
    const path = new T.CatmullRomCurve3([start, breakAt(0.31, rise), breakAt(0.67, 0.52 * rise), to.point]);
    path.arcLengthDivisions = 32;
    const steps = Math.min(28, Math.max(6, Math.ceil(length * 0.291)));
    const r = lymph ? width * 0.91 : width;
    const walls = new T.TubeGeometry(path, steps, r, 8);
    const attr = walls.getAttribute("position"),
      uv = walls.getAttribute("uv");
    const advance = new Float32Array(attr.count);
    const span = path.getLength();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        center = path.getPointAt(t);
      const mm = to.mm - (1 - t) * span;
      const swelling = node ? 1.32 * Math.exp(-((((t - 0.54) * length) / 3.8) ** 2)) : 0;
      const scale = 0.66 + 0.34 * t + swelling;
      for (let j = 0; j < 9; j++) {
        const k = i * 9 + j;
        const p = new T.Vector3().fromBufferAttribute(attr, k).sub(center).multiplyScalar(scale).add(center);
        attr.setXYZ(k, p.x, p.y, p.z);
        advance[k] = mm;
        uv.setX(k, mm);
      }
    }
    walls.setAttribute("station", new T.BufferAttribute(advance, 1));
    walls.computeVertexNormals();
    pieces.push(walls);
    return { point: start, mm: to.mm - span };
  }
  const sac = new T.Vector3(-7, 1097, 20);
  const rows = joins[coil];
  const foot = rows.map((seed) => {
    const v = vector(seed);
    const point = lymph ? v.add(new T.Vector3(coil ? 6.7 : 3.1, 0, -9.8)) : nearestRoot(v, trunk!);
    if (!lymph) return { point, mm: alongRoute(point, trunk!) };
    return { point, mm: 0 };
  });
  if (lymph) {
    // Use a common collecting channel through the mesenteric nodes.
    let end = { point: sac, mm: 0 };
    const chain = [...foot].sort((a, b) => b.point.y - a.point.y);
    for (const v of chain) {
      const l = link(v.point, end, 1.66, 0, 1.06, end.point.y - v.point.y > 14);
      v.mm = l.mm;
      end = l;
    }
  }
  for (const [i, root] of foot.entries()) {
    hubs.push(root.point);
    const samples: V[] = [],
      inward: V[] = [];
    const count = coil ? 7 : 6;
    const lo = spread[coil][i],
      hi = spread[coil][i + 1];
    for (let j = 0; j < count; j++) {
      const u = (lo + ((hi - lo) * (j + 0.27)) / count) / (source.length - 1);
      const s = surface(guide.getPoint(u), root.point);
      samples.push(s.wall);
      contacts.push(s.wall);
      inward.push(s.inward);
    }
    const mean = samples.reduce((sum, p) => sum.add(p), new T.Vector3()).multiplyScalar(1 / count);
    const c = mean.clone().lerp(root.point, 0.47);
    c.z -= 5.2;
    const middle = link(c, root, 1.58, -5.1, Math.sin(2.88 * i + coil) * 6.8, lymph);
    const twigs: End[] = [],
      pairs: End[] = [];
    // Converge in small groups, preserving the order around each loop.
    for (let j = 0; j < count; j += 2) {
      const l = samples[j]
        .clone()
        .lerp(samples[Math.min(j + 1, count - 1)], 0.5)
        .lerp(c, coil ? 0.638 : 0.747);
      l.z -= 3;
      pairs.push(link(l, middle, 1.04, -2.33, 1.93 * Math.sin(j + i), lymph && j === 2));
    }
    for (let j = 0; j < samples.length; j++) {
      const v = samples[j].clone().lerp(c, coil ? 0.32 : 0.49);
      v.z -= 3.1;
      const sprig = link(v, pairs[j >> 1], 0.803, -1.58, Math.sin(i + j) * 1.43);
      twigs.push(sprig);
      const tip = link(samples[j], sprig, 0.59, -1.27, 1.3 * Math.cos(i + j));
      // The vertex shader can pull this ring 2.34 mm inward.
      link(samples[j].clone().addScaledVector(inward[j], 2.54), tip, 0.52, 0, 0);
      if (!lymph && j > 0 && v.distanceTo(twigs[j - 1].point) < 28) {
        const prior = twigs[j - 1];
        const arch = v.clone().lerp(prior.point, 0.5).lerp(c, 0.177);
        arch.z -= 1.58;
        link(arch, sprig, 0.68, -0.3, 0);
        link(arch, prior, 0.68, -0.3, 0);
      }
    }
  }
  if (!pieces.length) return;
  const geometry = mergeGeometries(pieces);
  for (const part of pieces) part.dispose();
  geometry.userData = { contacts, hubs, territory };
  return geometry;
}
