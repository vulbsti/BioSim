import * as T from "three";
import { sin, cos, noise, sheet, smooth, pi, tissue } from "./tissue";
import type { Section } from "./cells";

// A view into the same rod that touches the plant wall. Open a real seam
// along the front so the outer surface can't intercept a tap inside.
function halfGap(x: number, open: number) {
  return 1.39 * open * Math.sqrt(Math.max(0, 1 - (x / 0.948) ** 6));
}
function wall(x: number, a: number) {
  return (
    0.038 * cos(11 * x + a * 3) +
    0.015 * sin(37 * x - 5 * a) +
    0.02 * cos(41 * x + sin(3 * a)) +
    0.014 * sin(12 * a + 3 * x)
  );
}
export function openMicrobe(d: Section) {
  const outside = sheet(86, 56),
    inside = sheet(outside.rows, 28);
  const skin = tissue(0x4dd2b8, "mucosa", 0.32, 3.9, 0.083);
  const body = d.add("flora", new T.Mesh(outside.g, skin));
  const face = d.add("flora", new T.Mesh(inside.g, tissue(0x97f7db, "mucosa", 0.42, 1.3, 0.136)), body);
  const flecks = d.add(
    "flora",
    new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), tissue(0x17796f, "vessel", 0.37, 2.3), 620),
    body,
  );
  flecks.raycast = () => {};
  const o = new T.Object3D();
  let previous = -1;
  function section(open: number) {
    if (previous === open) return;
    previous = open;
    face.visible = open > 0.0001;
    let k = 0,
      n = 0;
    for (let i = 0; i <= outside.rows; i++) {
      const x = sin((i / outside.rows - 0.5) * pi);
      const r = 1.91 * Math.sqrt(Math.max(0.0001, 1 - x ** 6));
      const gap = halfGap(x, open);
      const y = 0.55 * x * x,
        z = 0.26 * sin(3 * x);
      const from = k;
      for (let j = 0; j <= outside.columns; j++, k++) {
        const a = pi / 2 + gap + ((2 * pi - 2 * gap) * j) / outside.columns;
        const wrinkle = wall(x, a),
          radius = r * (1 + wrinkle);
        outside.points.setXYZ(k, x * 4.86, y + radius * cos(a), z + radius * sin(a));
        const c = 0.94 + 1.8 * wrinkle - 0.18 * x * x - 0.091 * cos(2 * a + 5 * x);
        outside.color.setXYZ(k, 0.93 * c, c, c * (0.89 + 0.135 * sin(2 * x)));
      }
      if (!face.visible) continue;
      // Both sides of the section use the actual ragged edge of this ring.
      // The rim, a shallow recess and the darker exposed interior turn with it.
      for (let j = 0; j <= inside.columns; j++, n++) {
        const u = j / inside.columns,
          v = 2 * u - 1;
        const edge = Math.min((0.948 - Math.abs(x)) * 3, 1 - Math.abs(v));
        const depth = smooth(0, 0.21, edge);
        const ridge =
          0.072 * sin(11 * x + 3 * v + 2 * cos(7 * v)) * cos(32 * x - 9 * v) +
          0.072 * (noise(1791 + n) - 0.49) +
          0.064 * sin(27 * v + 6 * sin(12 * x - 5 * v));
        const iy = outside.points.getY(from) * (1 - u) + outside.points.getY(k - 1) * u;
        const iz = outside.points.getZ(from) * (1 - u) + outside.points.getZ(k - 1) * u;
        inside.points.setXYZ(n, x * 4.86, iy, iz + open * depth * (ridge - 0.37));
        const c = (0.137 + 0.35 * ridge + 0.18 * noise(n + 841)) * (1 + 0.59 * (x * x + v * v));
        const rim = 1 - depth;
        inside.color.setXYZ(n, 0.7 * c + 0.71 * rim, c + rim, c * 1.24 + 0.83 * rim);
      }
    }
    outside.finish();
    if (face.visible) inside.finish();
    let count = 0;
    for (let i = 0; i < 620; i++) {
      const x = noise(624 + i) * 2 - 1,
        a = noise(i + 93) * pi * 2;
      const r = 1.91 * Math.sqrt(Math.max(0, 1 - x ** 6)) * (1 + wall(x, a));
      const size = 0.06 + 0.056 * noise(312 + i);
      if (i < 440) {
        if (open && Math.abs(a - pi / 2) < halfGap(x, open) + 0.015) continue;
        o.position.set(x * 4.86, r * cos(a) + 0.55 * x * x, r * sin(a) + 0.26 * sin(3 * x));
      } else {
        if (!open || Math.abs(x) > 0.838) continue;
        const s = halfGap(x, open);
        o.position.set(
          x * 4.86,
          r * 0.84 * cos(a) * sin(s) + 0.55 * x * x,
          r * cos(s) + 0.26 * sin(3 * x) - 0.24 * open,
        );
      }
      o.scale.setScalar(i < 440 ? size : size * 1.36 * open);
      o.updateMatrix();
      flecks.setMatrixAt(count++, o.matrix);
    }
    flecks.count = count;
    flecks.instanceMatrix.needsUpdate = true;
  }
  section(0);
  return { body, section };
}
