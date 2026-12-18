import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { tissue, smooth, sin, cos, type diorama } from "./tissue";

// A separate example of a cell already recognized for clearance.
// One local replay, not a prediction about a cell delayed at a slit.
export function engulfment(t: number) {
  const close = smooth(0.1, 0.39, t);
  const pull = smooth(0.365, 0.6, t);
  const digest = smooth(0.53, 0.79, t);
  const radius = 4.18 - 2.54 * digest;
  const cx = 5.46 - 5.1 * pull;
  const cellX = cx + 2.93 * (1 - smooth(0, 0.11, t));
  const heme = smooth(0.68, 0.79, t);
  const openRing = smooth(0.8, 0.875, t);
  const release = smooth(0.845, 0.975, t);
  return { cx, radius, cellX, close, pull, digest, heme, openRing, release };
}
export type Stages = ReturnType<typeof engulfment>;

const edge = 13,
  resolution = 72,
  step = (edge * 2) / resolution;
const smoothing = (x: number, y: number, blend: number) => {
  const d = Math.max(blend - Math.abs(x - y), 0);
  return Math.max(x, y) + (d * d) / (4 * blend);
};

// Implicit surface so the two lips actually meet and enclose a pocket.
// Retain the back half of the cell, the lip, the inside of the pocket
// and a lightly undulating section through the cytoplasm at the front.
export function engulf(scene: ReturnType<typeof diorama>) {
  const mat = tissue(0x866186, "edge", 0.43, 63, 0.011);
  const body = scene.add("macrophage", new MarchingCubes(resolution, mat, true, false, 25000));
  body.isolation = 0;
  body.scale.setScalar(edge);
  const n = resolution;
  const base = new Float32Array(n * n * n),
    face = new Float32Array(n * n);
  const color = new T.BufferAttribute(new Float32Array(body.geometry.getAttribute("position").count * 3), 3);
  body.geometry.setAttribute("color", color);
  const coord = Array.from({ length: n }, (_, i) => i * step - edge);
  const advance = coord.map((x) => 0.92 * smooth(-4, 2, x));
  // The cell surface is independent of the traveling cup.
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = coord[i],
        y = coord[j];
      const wrinkle =
        0.36 * sin(2.1 * x - 0.28 * y) * cos(1.27 * y + 0.11 * x) + 0.29 * cos(3.9 * y + x) * sin(2.24 * x);
      face[j * n + i] = 0.18 + 0.18 * wrinkle;
      for (let k = 0; k < n; k++) {
        const z = coord[k];
        const d = Math.hypot(x + 4.65, y * 0.94, z * 1.14);
        const r = 6.74 + wrinkle + 0.38 * cos(1.26 * y - 0.41 * x + z) * sin(0.67 * x + 0.22 * y);
        base[k * n * n + j * n + i] = r - d;
      }
    }
  let key = -1;
  function update({ cx, radius, close, pull, digest }: Stages) {
    const level = close + pull + digest;
    if (key === level) return;
    key = level;
    body.reset();
    body.field.fill(-10);
    const reach = cx - 5.44 + 11.68 * close;
    const r = radius + 1.65 + 1.4 * pull;
    for (let k = 10; k <= 39; k++) {
      const z = coord[k];
      for (let j = 10; j <= 62; j++) {
        const yz = coord[j] ** 2 + z * z;
        let index = k * n * n + j * n + 2;
        for (let i = 2; i <= n - 3; i++, index++) {
          const x = coord[i],
            dist = Math.sqrt((x - cx) ** 2 + yz);
          const outside = base[index] + advance[i] * pull;
          const cup = -smoothing(dist - r, x - reach, 1.24);
          const unified = smoothing(outside, cup, 1.98);
          const section = Math.min(dist - radius, face[j * n + i] - z);
          body.field[index] = -smoothing(-unified, -section, 0.58);
        }
      }
    }
    body.update();
    const p = body.geometry.getAttribute("position");
    for (let i = 0; i < body.geometry.drawRange.count; i++) {
      const x = p.getX(i) * edge,
        y = p.getY(i) * edge,
        z = p.getZ(i) * edge;
      const depth = Math.sqrt((x - cx) ** 2 + y * y + z * z) - radius;
      const lining = smooth(0.45, 0, depth);
      const light = smooth(-3, 0.3, z);
      const rim = smooth(0.3, 0, z) * (1 - lining);
      color.setXYZ(
        i,
        0.57 + 0.42 * light + lining * 0.93 + rim * 0.18,
        0.52 + 0.36 * light + lining * 0.45,
        0.63 + 0.26 * light - lining * 0.26 + rim * 0.25,
      );
    }
    color.needsUpdate = true;
    body.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 1.15);
  }
  return { update, body };
}
