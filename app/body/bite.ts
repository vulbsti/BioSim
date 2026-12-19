import * as T from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { pivot, type Chewing } from "./jaw";
import { v3, smooth, sin, cos, pi, noise, tissue } from "./tissue";
import type { Section } from "./cells";

// A single volume partitioned by planes midway between irregular seeds.
// Every pair shares a fracture face before the first grinding stroke.
export function portions() {
  const seeds = Array.from({ length: 19 }, (_, i) =>
    v3(noise(i) - 0.5, noise(i + 0.33) - 0.5, noise(i + 0.62) - 0.5).multiplyScalar(1.98),
  );
  return seeds.map((p, i) => {
    const planes = [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), v3(-1, 0, 0), v3(0, -1, 0), v3(0, 0, -1)].map(
      (n) => new T.Plane(n, -1),
    );
    seeds.forEach((b, j) => {
      if (i === j) return;
      const n = b.clone().sub(p).normalize();
      planes.push(new T.Plane(n, -0.5 * n.dot(b.clone().add(p))));
    });
    const hull: T.Vector3[] = [];
    for (let a = 0; a < planes.length; a++)
      for (let b = 0; b < a; b++)
        for (let c = 0; c < b; c++) {
          const x = planes[a],
            y = planes[b],
            z = planes[c];
          const v = y.normal.clone().cross(z.normal);
          const det = v.dot(x.normal);
          if (Math.abs(det) < 1e-7) continue;
          v.multiplyScalar(-x.constant)
            .addScaledVector(z.normal.clone().cross(x.normal), -y.constant)
            .addScaledVector(x.normal.clone().cross(y.normal), -z.constant)
            .divideScalar(det);
          if (planes.every((k) => k.distanceToPoint(v) < 1e-6)) hull.push(v);
        }
    const g = new ConvexGeometry(hull);
    const pos = g.getAttribute("position");
    const points: number[] = [],
      shades: number[] = [];
    function emit(a: T.Vector3, b: T.Vector3, c: T.Vector3, depth: number) {
      if (depth > 0) {
        const ab = a.clone().lerp(b, 0.5),
          bc = b.clone().lerp(c, 0.5),
          ca = c.clone().lerp(a, 0.5);
        emit(a, ab, ca, depth - 1);
        emit(b, bc, ab, depth - 1);
        emit(c, ca, bc, depth - 1);
        emit(ab, bc, ca, depth - 1);
        return;
      }
      for (const u of [a, b, c]) {
        const { x, y, z } = u;
        const w = 1 + 0.028 * cos(13 * x + 8 * z) * sin(15 * y - 10 * x) + 0.033 * cos(9 * y + 8 * x);
        points.push(
          w * x * (1 - 0.19 * (y * y + z * z)),
          w * y * (1 - 0.19 * (x * x + z * z)),
          w * z * (1 - 0.19 * (x * x + y * y)),
        );
        const baked = smooth(0.82, 1, Math.max(Math.abs(x), Math.abs(y), Math.abs(z)));
        const shade = 1 - 0.22 * baked + 0.07 * sin(20 * y + 7 * z - 11 * x);
        shades.push(shade, shade * (1 - 0.43 * baked), shade * (1 - 0.61 * baked));
      }
    }
    for (let k = 0; k < pos.count; k += 3)
      emit(
        v3().fromBufferAttribute(pos, k),
        v3().fromBufferAttribute(pos, k + 1),
        v3().fromBufferAttribute(pos, k + 2),
        2,
      );
    g.dispose();
    const piece = new T.BufferGeometry();
    piece.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    piece.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
    const geometry = mergeVertices(piece, 1e-6);
    piece.dispose();
    return { g: geometry, p };
  });
}
type Gap = (x: number, z: number, q: Chewing) => { upper: number; lower: number };
export function bite(
  s: Section,
  group: T.Group,
  gap: Gap | undefined,
  tongueAt: (x: number, z: number) => number | undefined,
  label = "bite",
) {
  const crumb = tissue(0xfccc7a, "chyme", 0.68, 3.5, 0.084);
  const light = new T.Color(0xffcf84),
    wet = new T.Color(0xe9a952);
  const solids = portions().map(({ g, p }, i) => {
    const surface = s.add(label, new T.Mesh(g, crumb), group);
    const pos = surface.geometry.getAttribute("position");
    const rest = pos.clone();
    return { surface, p, pos, rest, i };
  });
  return (q: Chewing) => {
    const release = smooth(0.165, 0.277, q.t);
    const shear = smooth(0.328, 0.689, q.t);
    const gather = smooth(0.665, 0.742, q.t);
    crumb.color.copy(light).lerp(wet, q.wet);
    crumb.roughness = 0.74 - 0.53 * q.wet;
    // Fragments are rearranged, never regenerated or added to the meal.
    for (const { p, pos, rest, surface, i } of solids) {
      const roll = (noise(i + 0.8) - 0.5) * (release + 1.3 * shear);
      const shrink = 1 - 0.13 * release - 0.134 * shear + 0.095 * q.collect;
      const baseX = 22.98 + q.lateral + 0.37 * sin(q.t * 26) - 0.95 * shear;
      // Follow the supporting molars through the arc of the jaw, then
      // carry the softened pieces inward across the sloping crowns.
      const baseZ =
        pivot.z + (46.74 - pivot.z) * cos(q.opening) - 44 * sin(q.opening) + q.forward + 0.91 * sin(q.t * 21);
      const take = smooth(0.73, 0.932, q.t + (noise(i + 0.33) - 0.5) * 0.026);
      const c = cos(roll),
        w = sin(roll);
      for (let k = 0; k < pos.count; k++) {
        const a = rest.getX(k) - p.x,
          b = rest.getY(k) - p.y,
          d = rest.getZ(k) - p.z;
        const px = (a * c - d * w) * shrink + p.x;
        const pz = (d * c + a * w) * shrink + p.z;
        const py = b * shrink + p.y;
        const x = baseX + (5.42 + 1.16 * q.pressure + 0.63 * shear) * px + p.x * 0.65 * release - 2.78 * pz;
        const z = baseZ + (7.21 + 1.31 * q.pressure + 0.62 * shear) * pz + p.z * 2.33 * release;
        // A fragment leaves a crown as the moving tongue reaches under
        // it. Sample both surfaces at the actual position of each vertex.
        const mx = x + (0.12 + 7.32 * px - x) * take,
          mz = z + (49.9 + 10.65 * pz - z) * take;
        const { lower, upper } = gap?.(mx, mz, q) ?? { lower: 1531, upper: 1537 };
        const tongue = gather > 0 ? tongueAt(mx, mz) : undefined;
        const crown = smooth(11.4, 18.7, mx);
        const floor =
          take === 1 && tongue !== undefined
            ? tongue
            : lower + gather * Math.max(0, (tongue ?? lower) - lower);
        const roof = upper + (1 - crown) * gather * (1559.2 - upper);
        const v = smooth(-1.09, 1.09, py);
        const thickness = Math.min(11.6 - 3.7 * shear + 6.58 * take, Math.max(1.02, roof - floor - 0.23));
        pos.setXYZ(k, mx, floor + 0.086 + v * thickness, mz);
      }
      pos.needsUpdate = true;
      surface.geometry.computeVertexNormals();
      surface.geometry.boundingSphere = null;
    }
    return solids;
  };
}
