import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type Section, scatter, smallBall } from "./cells";
import { contains } from "./neurohypophysis";
import { v3, tissue, noise, sheet, sin, cos, pi } from "./tissue";

// sample the closed contour in an oblique coronal section
export function spans(loop: T.Vector2[], y: number) {
  let min = 1e3,
    max = -1e3;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const a = loop[i],
      b = loop[j];
    if (a.y > y === b.y > y) continue;
    const x = a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y);
    min = Math.min(min, x);
    max = Math.max(max, x);
  }
  const x = (min + max) / 2,
    r = (max - min) / 2;
  const c = x + 0.066 * r * Math.sin(0.49 * y + 0.5);
  const w = r * (0.345 + 0.09 * Math.cos(0.71 * (y + 7.5)) + 0.044 * Math.sin(1.51 * y));
  return { min, max, c, left: c - w, right: c + w };
}
// Fine septa do not divide the medulla completely. A light central band
// continues between the darker, densely populated cortical lobules.
export function lobules(d: Section, loop: T.Vector2[], active: boolean, offset = 0) {
  const b = new T.Box2().setFromPoints(loop);
  const low = b.min.y + 0.65,
    high = b.max.y - 0.69;
  const center = sheet(225, 12);
  const p = (i: number) => low + (high - low) * i;
  for (let i = 0; i <= center.rows; i++) {
    const y = p(i / center.rows),
      { left, right } = spans(loop, y);
    for (let j = 0; j <= center.columns; j++) {
      const t = j / center.columns,
        x = left + t * (right - left),
        k = i * (center.columns + 1) + j;
      const n = 0.6 + 0.33 * sin(t * pi) + 0.09 * sin(2 * x + y);
      center.points.setXYZ(k, x, y, 0.036 + 0.042 * sin(t * pi));
      center.color.setXYZ(k, n, n, n);
    }
  }
  center.finish();
  d.add("medulla", new T.Mesh(center.g, tissue(0xd78a73, "edge", 0.58, 9.3, 0.014)));
  const stroma = tissue(0xeeb58a, "vessel", 0.47, 4.97, 0.009);
  function group(name: string, mat: T.Material, geos: T.BufferGeometry[]) {
    if (!geos.length) return;
    d.add(name, new T.Mesh(mergeGeometries(geos), mat));
    geos.forEach((g) => g.dispose());
  }
  const tracks: T.BufferGeometry[] = [],
    small: T.BufferGeometry[] = [],
    bodies: T.BufferGeometry[] = [];
  const outer = loop.map((point) => v3(point.x, point.y, 0.075));
  tracks.push(new T.TubeGeometry(new T.CatmullRomCurve3(outer, true), 264, 0.195, 8, true));
  for (let y = low + 3; y < high - 2; y += 8.64) {
    for (const s of [-1, 1]) {
      const a = y + (s > 0 ? 1.05 : 0);
      const pts: T.Vector3[] = [];
      for (let k = 0; k <= 18; k++) {
        const f = k / 18,
          h = a + 1.31 * s * f + 0.257 * sin(6 * f + a) + 0.097 * sin(16 * f + a);
        const { min, max, left, right } = spans(loop, h);
        const x = s < 0 ? min + (left - min) * f * 0.91 : max - (max - right) * f * 0.91;
        if (contains(loop, x, h)) pts.push(v3(x, h, 0.14 + 0.09 * sin(f * 3.15)));
      }
      if (pts.length < 4) continue;
      const path = new T.CatmullRomCurve3(pts);
      tracks.push(new T.TubeGeometry(path, 33, 0.16, 8));
      for (const q of pts) q.z += 0.126;
      small.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 31, 0.067, 8));
    }
  }
  for (const side of [-1, 1]) {
    const route: T.Vector3[] = [];
    for (let i = 1; i < 177; i++) {
      const y = p(i / 177),
        { left, right } = spans(loop, y);
      if (active && side === -1 && y < 3 + offset && y > -21 + offset && route.length > 0) {
        if (route.length >= 3)
          small.push(new T.TubeGeometry(new T.CatmullRomCurve3(route.splice(0)), 96, 0.094, 9));
        continue;
      }
      if (active && side === -1 && y < 3 + offset && y > -21 + offset) continue;
      route.push(v3((side < 0 ? left : right) + 0.115 * sin(4 * y), y, 0.178));
    }
    if (route.length >= 3) small.push(new T.TubeGeometry(new T.CatmullRomCurve3(route), 148, 0.094, 9));
  }
  // Concentric pink epithelial whorls are landmarks in the medulla.
  for (let i = 0; i < 10; i++) {
    let y = low + 4.25 + (i * (high - low - 8)) / 9 + 0.93 * sin(7.7 * i);
    if (active && y > -9 + offset && y < -4 + offset) continue;
    const { left, right, c } = spans(loop, y);
    const x = c + 0.204 * (right - left) * sin(2.23 * i + low);
    const r = Math.min(0.29 + 0.56 * noise(i * 7 + 14), (right - left) * 0.21);
    if (r < 0.29) continue;
    const pts = Array.from({ length: 114 }, (_, k) => {
      const a = 0.181 * k,
        t = r * (0.086 + (0.92 * k) / 114) * (1 + 0.104 * sin(3 * a - i) + 0.04 * sin(6 * a));
      return v3(
        x + t * cos(a) * 1.014,
        y + t * sin(a) * 0.89,
        0.354 + 0.185 * (1 - k / 114) + 0.049 * cos(3 * a),
      );
    });
    bodies.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 123, r * 0.169, 8));
  }
  group("capsule", stroma, tracks);
  group("vein", tissue(0xac3647, "vessel", 0.38, 4.8, 0.015), small);
  group("whorl", tissue(0xf3ac77, "vessel", 0.36, 9, 0.009), bodies);
  const outerCells = scatter(
    d,
    "cortex",
    new T.SphereGeometry(1, 7, 5),
    tissue(0x914f89, "vessel", 0.42, 2.7, 0.002),
    5000,
  );
  const innerCells = scatter(d, "medulla", smallBall(), tissue(0xd78c85, "fluid", 0.42, 2.7, 0.003), 2200);
  const layer = scatter(d, "cortex", smallBall(), tissue(0x542c62, "fluid", 0.37, 3.5, 0.002), 5000);
  let n = active ? 39894 : 926,
    count = 0,
    inner = 0;
  const tint = new T.Color();
  for (let y = b.min.y + 0.32, i = 0; y < b.max.y; y += 0.462, i++) {
    const { min, max, left, right } = spans(loop, y);
    for (let u = min + 0.226 + 0.21 * (i & 1); u < max; u += 0.519) {
      const q = n++;
      const x = u + 0.37 * (noise(q + 73) - 0.5) + 0.08 * sin(y * 5.2 + u),
        h = y + 0.349 * (noise(q + 77) - 0.5) + 0.093 * sin(3.72 * x + 2 * y);
      if (!contains(loop, x, h) || !contains(loop, x + 0.24, h) || !contains(loop, x - 0.24, h)) continue;
      const r = 0.177 + 0.137 * noise(q + 116),
        z = 0.093 + 0.097 * noise(q + 12);
      if (x > left && x < right && y > low && y < high) {
        if (noise(q + 23) < 0.426) continue;
        innerCells.mesh.setColorAt(inner++, tint.setScalar(0.46 + 0.65 * noise(q - 3)));
        innerCells.put(x, h, z + 0.01, r, r * 0.86, r * 0.75, 11 * noise(q + 29));
      } else {
        outerCells.mesh.setColorAt(count++, tint.setScalar(0.48 + 0.56 * noise(q + 8)));
        outerCells.put(x, h, z, r, 1.11 * r, r * 0.78, q);
        layer.put(x + 0.062 * cos(q), h + 0.054 * sin(q), z + 0.15, r * 0.71, r * 0.64, r * 0.48, q);
      }
    }
  }
  outerCells.end();
  layer.end();
  innerCells.end();
}
