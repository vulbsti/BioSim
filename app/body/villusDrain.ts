import * as T from "three";
import { type Section } from "./cells";
import { sin, sheet, sat, smooth, v3, tissue } from "./tissue";

// On the enlarged cutaway a second venule comes from the adjacent
// mucosa. Its open rim uses the exact vertices of the receiving wall.
// The coordinate is arc length on the return from the villus tip.
export const meeting = 0.553;
export const widen = (u: number) => 1 + 0.39 * smooth(meeting - 0.043, meeting + 0.034, u);

export function joinVenule(scene: Section, path: T.Curve<T.Vector3>, wall: ReturnType<typeof sheet>) {
  const { g, points, columns, rows } = wall;
  const anchor = path.getPointAt(meeting);
  const stride = columns + 1;
  const point = (i: number, j: number) => v3().fromBufferAttribute(points, i * stride + j);
  // The windowed wall is more finely sampled near the pore. Locate
  // the downstream mouth on the actual grid, opposite the lumen.
  let row = 0,
    best = Infinity;
  for (let i = 0; i <= rows; i++) {
    const error = point(i, 0)
      .lerp(point(i, columns / 2), 0.5)
      .distanceToSquared(anchor);
    if (error < best) {
      row = i;
      best = error;
    }
  }
  const top = row - 2,
    bottom = row + 2,
    left = 8,
    right = 28;
  // Keep the indices of every screened window farther up the villus.
  const index = g.index!.array;
  const kept: number[] = [];
  for (let i = 0; i < index.length; i += 3) {
    const k = Math.min(index[i], index[i + 1], index[i + 2]);
    const r = Math.floor(k / stride),
      c = k % stride;
    if (r < top || r >= bottom || c < left || c >= right) kept.push(index[i], index[i + 1], index[i + 2]);
  }
  g.setIndex(kept);
  const rim: T.Vector3[] = [];
  for (let j = left; j < right; j++) rim.push(point(top, j));
  for (let i = top; i < bottom; i++) rim.push(point(i, right));
  for (let j = right; j > left; j--) rim.push(point(bottom, j));
  for (let i = bottom; i > top; i--) rim.push(point(i, left));
  const mouth = point(row, (left + right) / 2);
  const up = mouth.clone().sub(anchor).projectOnPlane(path.getTangentAt(meeting)).normalize();
  const branch = new T.CatmullRomCurve3([
    anchor,
    mouth,
    mouth.clone().addScaledVector(up, 4.1),
    v3(36, -34, 1.3),
    v3(44, -30, -7),
    v3(47, -23, -15),
    v3(54, -19, -23),
    v3(58, -5, -32),
    v3(60, 16, -35),
  ]);
  const start = 1 / (branch.points.length - 1);
  const stem = sheet(72, rim.length);
  const q = new T.Quaternion(),
    p = v3();
  const axis = branch.getTangent(start);
  const offsets = rim.map((v) => v.clone().sub(mouth).projectOnPlane(axis).normalize());
  for (let i = 0; i <= stem.rows; i++) {
    const u = start + ((1 - start) * i) / stem.rows;
    const a = branch.getPoint(u);
    q.setFromUnitVectors(axis, branch.getTangent(u));
    for (let j = 0; j <= stem.columns; j++) {
      const l = j % rim.length,
        k = i * (stem.columns + 1) + j;
      const ridge = Math.pow(
        0.5 + 0.5 * sin((6 * Math.PI * j) / rim.length + 5 * u + 0.44 * sin(u * 31)),
        10,
      );
      const r = 2.35 - 0.49 * u + 0.15 * ridge + 0.088 * sin(32 * u + 4 * ridge);
      p.copy(offsets[l]).applyQuaternion(q).multiplyScalar(r).add(a);
      p.lerp(rim[l], 1 - smooth(0, 5, i));
      stem.points.setXYZ(k, p.x, p.y, p.z);
      const tone = 0.79 + 0.34 * ridge + 0.1 * sin(u * 38);
      stem.color.setXYZ(k, tone, tone * 0.83, tone);
    }
  }
  stem.finish();
  const coating = tissue(0xb33c55, "vessel", 0.32, 1.8, 0.04);
  coating.vertexColors = true;
  coating.depthWrite = false;
  coating.transparent = true;
  coating.opacity = 0.32;
  const mesh = scene.add("blood", new T.Mesh(stem.g, coating));
  mesh.renderOrder = 6;
  mesh.userData.tributary = true;

  // Signed distance from the junction. Turn into the collecting vein
  // alongside the villus stream instead of disappearing at the seam.
  const downstream = path.getLength() * (1 - meeting);
  const length = branch.getLength();
  function location(d: number) {
    if (d < -3.1) return branch.getPointAt(sat(-d / length));
    const u = sat(meeting + d / path.getLength());
    const lift = up.clone().projectOnPlane(path.getTangentAt(u)).normalize();
    const merged = path.getPointAt(u).addScaledVector(lift, 1.34);
    return d < 2.3 ? branch.getPointAt(sat(-d / length)).lerp(merged, smooth(-3.1, 2.3, d)) : merged;
  }
  return { mesh, length, downstream, location };
}
export type Tributary = ReturnType<typeof joinVenule>;
