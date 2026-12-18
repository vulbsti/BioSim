import * as T from "three";
import { sheet, cos, sin, smooth, sat, tissue, noise, pi } from "./tissue";
import { scatter, spot, type Section, smallBall } from "./cells";
import { surface, bed, depth, front, type Turnover } from "./boneLayers";

// Upper dome and sealed border use the same footprint on the advancing
// section. The basal folds follow the local height of the retreating pit.
export function osteoclast(d: Section) {
  const dome = sheet(125, 44),
    sole = sheet(125, 44),
    face = sheet(149, 51),
    gap = sheet(149, 7);
  const outside = d.add("clast", new T.Mesh(dome.g, tissue(0xcb6355, "mucosa", 0.29, 3.9, 0.056)));
  const border = d.add("clast", new T.Mesh(sole.g, tissue(0xe68053, "edge", 0.38, 5.4, 0.042)));
  const flesh = d.add("clast", new T.Mesh(face.g, tissue(0xe47267, "mucosa", 0.37, 4.3, 0.05)));
  const acid = tissue(0xe68826, "fluid", 0.29, 5.8, 0.01);
  acid.emissive.setRGB(0.83, 0.25, 0.017);
  const sliver = d.add("pit", new T.Mesh(gap.g, acid));
  const nuclei = scatter(
    d,
    "clast",
    new T.SphereGeometry(1, 28, 19),
    tissue(0x773044, "vessel", 0.34, 7.32, 0.086),
    7,
  );
  const chromatin = scatter(d, "clast", smallBall(), spot(0x4a2135, 0.05), 50);
  const granules = scatter(d, "clast", smallBall(), tissue(0xf0a675, "vessel", 0.34, 9.8, 0.07), 320);
  const lysosome = scatter(d, "clast", smallBall(), spot(0xb14143, 0.13), 240);
  const parts = [outside, border, flesh, sliver, nuclei.mesh, chromatin.mesh, granules.mesh, lysosome.mesh];
  return (s: Turnover, u: number) => {
    const w = s.clast,
      z = front(u);
    for (const m of parts) m.visible = w > 0.005;
    if (w <= 0.005) return;
    const a = 10.92 * w,
      b = 7.64 * w;
    function bounds(x: number, z: number) {
      const r2 = Math.min(1, (x / a) ** 2 + (z / b) ** 2);
      const rim = smooth(0, 0.29, 1 - r2);
      const bone = bed(x, z, s);
      const folds = sin(x * 8.55 + z * 4 + 0.88 * sin(x * 3.9 + s.day * 0.8));
      const height = bone + rim * w * (0.59 + 0.34 * folds + 0.132 * cos(x * 12.3 + z * 4.6));
      const raised = Math.sqrt(1 - r2) * w;
      const top =
        bone +
        raised *
          (7.37 +
            0.42 * cos(1.7 * x + 0.48 * z) +
            0.14 * sin(3.16 * z - x) +
            0.58 * cos(1.9 * z - 0.15 * x) +
            0.13 * sin(4.6 * x - 1.67 * z)) +
        (surface(x, z) - bone) * 0.47;
      return { bone, height, top, rim };
    }
    const low = -b,
      high = Math.min(b, z);
    for (let j = 0; j <= dome.columns; j++) {
      const h = low + ((high - low) * j) / dome.columns;
      const r = a * Math.sqrt(sat(1 - (h / b) ** 2));
      for (let i = 0; i <= dome.rows; i++) {
        const x = r * ((2 * i) / dome.rows - 1);
        const { height, top, rim } = bounds(x, h);
        const k = i * (dome.columns + 1) + j;
        dome.points.setXYZ(k, x, top, h);
        sole.points.setXYZ(k, x, height, h);
        const light = 0.58 + 0.31 * rim + 0.18 * noise(k) + 0.094 * cos(6.6 * x + 2 * h);
        dome.color.setXYZ(k, light, 0.89 * light, 0.9 * light);
        sole.color.setXYZ(k, light, light, 0.83 * light);
      }
    }
    dome.finish();
    sole.finish();
    const show = z < b;
    for (const m of parts.slice(2)) m.visible = show;
    if (!show) return;
    const r = a * Math.sqrt(sat(1 - (z / b) ** 2));
    for (let i = 0; i <= face.rows; i++) {
      const x = r * ((2 * i) / face.rows - 1),
        { height, top, bone, rim } = bounds(x, z);
      for (let j = 0; j <= face.columns; j++) {
        const t = j / face.columns,
          k = i * (face.columns + 1) + j;
        const y = height + (top - height) * t;
        const groove = (1 - smooth(0, 1.9, y - height)) * (0.17 + 0.14 * cos(x * 18.6));
        const light = 0.62 + 0.21 * rim + 0.17 * noise(k) + groove - 0.16 * Math.exp(-t * 47);
        face.points.setXYZ(k, x, y, z + 0.043 * sin(pi * t) * cos(x * 11.7 + 2.1 * y));
        face.color.setXYZ(k, light, light * (1 + groove * 0.84), light * (0.97 - groove));
      }
      for (let j = 0; j <= gap.columns; j++) {
        gap.points.setXYZ(
          i * (gap.columns + 1) + j,
          x,
          bone + ((height - bone) * j) / gap.columns,
          z + 0.002,
        );
      }
    }
    face.finish();
    gap.finish();
    const core = Array.from({ length: 6 }, (_, i) => {
      const x = (i - 2.5) * r * 0.292;
      const { height, top } = bounds(x, z);
      const radius = Math.min((top - height) * 0.239, r * 0.108);
      const y = height + (top - height) * (0.53 + 0.13 * sin(i * 5.46 + z * 1.58));
      const turn = -0.69 * sin(i * 2.8 + 0.7 * z);
      nuclei.put(x, y, z + 0.066, radius * 1.04, radius * 0.87, radius * 0.51, turn);
      for (let j = 0; j < 6; j++) {
        const q = i * 6 + j,
          v = radius * (0.09 + 0.14 * noise(q + 7));
        chromatin.put(
          x + radius * 0.45 * cos(q * 4.13),
          y + radius * 0.46 * sin(q * 6.72),
          z + 0.41 * radius,
          v,
          v * 0.83,
          v,
          0.6 * cos(q),
        );
      }
      return { x, y, radius };
    });
    for (let i = 0; i < 320; i++) {
      const x = r * (noise(i + 9.21) * 2 - 1);
      const { top, height } = bounds(x, z);
      const y = height + (top - height) * (0.12 + 0.76 * noise(i * 3 + 0.6));
      const radius = Math.min(r * 0.03, (top - height) * 0.074) * (0.28 + 0.72 * noise(12 * i + 9));
      if (core.some((q) => Math.hypot(q.x - x, q.y - y) < q.radius + radius)) continue;
      const box = i % 3 ? granules : lysosome;
      box.put(x, y, z + 0.074, radius, 0.84 * radius, 0.72 * radius, 1.2 * i);
    }
    for (const box of [nuclei, chromatin, granules, lysosome]) box.end();
  };
}
export function osteoblasts(d: Section) {
  const body = new T.SphereGeometry(1, 32, 24);
  const pos = body.attributes.position;
  const sq = (a: number) => Math.sign(a) * Math.abs(a) ** 0.58;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    pos.setXYZ(
      i,
      sq(x) * (0.89 - 0.14 * y + 0.09 * cos(9 * z + 3 * y)),
      sq(y) + 0.063 * cos(x * 9 + 5 * z) + 0.04 * sin(z * 11 + 4 * x),
      sq(z) * (0.98 + 0.052 * cos(7 * y - 5 * x)),
    );
  }
  body.computeVertexNormals();
  const cells = scatter(d, "builder", body, tissue(0x58a7aa, "vessel", 0.32, 6.4, 0.065), 80);
  const nuclei = scatter(
    d,
    "builder",
    new T.SphereGeometry(1, 18, 10),
    tissue(0x514469, "vessel", 0.38, 6.1),
    80,
  );
  const gold = scatter(d, "builder", smallBall(), spot(0xffac87, 0.17), 360);
  // Retain a thin layer of lining cells outside the working interval.
  const resting = scatter(
    d,
    "bone",
    new T.SphereGeometry(1, 16, 9),
    tissue(0xa67c68, "vessel", 0.42, 5),
    150,
  );
  const core = scatter(d, "bone", smallBall(), spot(0x905559, 0.023), 140);
  return (s: Turnover, u: number) => {
    const edge = front(u);
    for (let j = 0; j < 7; j++) {
      const z = 8.7 - j * 2.91;
      if (z > edge + 0.06) continue;
      for (let i = -8; i <= 8; i++) {
        const k = i + 9 + 17 * j;
        const x = i * 2.41 + 0.28 * sin(3 * k);
        const active = depth(x, z) > 0.17;
        if (active && s.day > 1.7 && s.day < 20) continue;
        const w = active ? s.builder : 0;
        const a = bed(x, z, s);
        const slope = Math.atan((bed(x + 0.45, z, s) - bed(x - 0.45, z, s)) / 0.9);
        if (w <= 0.001) {
          const alpha = active ? 1 - s.clast : 1;
          resting.put(x, a + 0.14, z, 1.24, 0.22 * alpha, 1.04, slope);
          core.put(x, a + 0.29, z, 0.53, 0.21 * alpha, 0.46, slope);
        } else {
          const h = 0.32 + w * (1.35 + 0.46 * noise(k * 7.5)),
            p = x - 0.48 * sin(slope);
          cells.put(p, a + h * 0.87, z, 1.32, h, 1.47, slope);
          nuclei.put(p - 0.22 * sin(slope), a + 1.12 * h, z + 0.92, 0.66, 0.43 * h, 0.69, slope);
          for (let v = 0; v < 5; v++) {
            const q = p + 0.83 * (noise(v * 7 + 4 * k) - 0.5);
            gold.put(
              q,
              a + 0.42 * h + (q - p) * Math.tan(slope),
              z + 1.23,
              0.116,
              0.151,
              0.194,
              0.78 * cos(k * 4 + v),
            );
          }
        }
      }
    }
    for (const row of [cells, nuclei, gold, resting, core]) row.end();
  };
}
