import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { adipocyte } from "./adipocytes";
import { type Section, scatter, smallBall, disc } from "./cells";
import { v3, sheet, tissue, sin, cos, pi, noise, smooth } from "./tissue";

// An opened capillary between two banks of white fat. The same surface
// locates the raised cut edge, the moving blood and the point of entry.
export function vesselAt(x: number) {
  const y = -9.26 + 1.41 * sin(0.129 * x) + 0.68 * cos(0.278 * x + 0.3);
  const radius = 3.83 + 0.17 * cos(0.478 * x) + 0.13 * sin(0.65 * x);
  return { y, radius, top: y + radius };
}

function fatLobules(s: Section) {
  const size = 0.325;
  // Space for connective tissue in the middle and for the capillary
  // below. These seeds only define the boundaries of neighbouring cells.
  const row = [
    [-34, 8],
    [-16, 7],
    [17, 7],
    [34, 9],
    [-28, 23],
    [-9, 24],
    [11, 25],
    [29, 23],
    [-39, -21],
    [-22, -20],
    [-5, -21],
    [13, -21],
    [32, -20],
    [-44, -7],
    [-34, -8],
    [-24, -9],
    [-15, -10],
    [-6, -10],
    [3, -9],
    [12, -8],
    [22, -9],
    [32, -9],
    [42, -9],
    [0, 4],
    [-1, 13],
  ];
  const seeds = row.map(([x, y], i) => ({
    x: x / size,
    y: y / size,
    z: -2.06 + noise(i + 48) * 1.3,
    seed: i + 18,
  }));
  const membrane = tissue(0xed996f, "mucosa", 0.44, 0.68);
  const lipid = [0xf1be62, 0xf1cd83, 0xe7a648, 0xffcf72].map((c) => tissue(c, "fluid", 0.37, 0.58, 0.094));
  const nuclei = scatter(s, "cell", new T.SphereGeometry(1, 24, 14), tissue(0x954866, "vessel", 0.39, 6), 16);
  const periphery = scatter(s, "cell", smallBall(), tissue(0xf7b38a, "vessel", 0.41, 3), 16 * 110);
  const spots = scatter(s, "cell", smallBall(), tissue(0x69304a, "vessel", 0.4, 5), 16 * 22);
  for (const c of seeds.slice(0, 13)) {
    const { wall, oil, nucleus: a, rim } = adipocyte(c, seeds);
    const { seed, z } = c,
      x = c.x * size,
      y = c.y * size;
    const outer = s.add("cell", new T.Mesh(wall, membrane)),
      inner = s.add("cell", new T.Mesh(oil, lipid[seed % 4]));
    for (const p of [outer, inner]) {
      p.position.set(x, y, z);
      p.scale.setScalar(size);
    }
    const { r, height } = rim(a);
    const nx = x + (r - 2.2) * size * cos(a),
      ny = y + (r - 2.2) * size * sin(a),
      nz = z + size * (height + 1.55);
    nuclei.put(nx, ny, nz, 2.21, 0.68, 0.57, a + pi / 2, 0.21);
    for (let i = 0; i < 20; i++) {
      const d = 3.88 * (noise(seed * 51 + i) - 0.5),
        w = 0.48 * sin(17 * i + seed) * Math.sqrt(1 - (d / 2.2) ** 2);
      spots.put(
        nx - d * sin(a) + w * cos(a),
        ny + d * cos(a) + w * sin(a),
        nz + 0.33,
        0.065 + 0.061 * noise(i + seed),
      );
    }
    for (let i = 0; i < 108; i++) {
      const q = 2 * pi * noise(seed * 58 + i * 0.66),
        p = rim(q);
      if (p.pocket > 0.56) continue;
      const d = size * (p.r - 0.25 - 1.44 * noise(seed + i));
      periphery.put(
        x + d * cos(q),
        y + d * sin(q),
        z + size * (p.height + 0.72 + noise(i)),
        0.17 + 0.32 * noise(i * 1.25 + seed),
        0.06 + 0.078 * noise(i + 18),
        0.094,
        q + pi / 2,
      );
    }
  }
  spots.end();
  nuclei.end();
  periphery.end();
}

function stroma(s: Section) {
  const bed = sheet(76, 105);
  for (let i = 0; i <= bed.rows; i++)
    for (let j = 0; j <= bed.columns; j++) {
      const x = ((2 * j) / bed.columns - 1) * 43,
        y = ((2 * i) / bed.rows - 1) * 26;
      const q = i * (bed.columns + 1) + j;
      const z = -8 + 0.55 * sin(0.69 * x + 0.36 * y) + 0.21 * sin(y * 1.9) + 0.34 * cos(0.87 * x - 0.44 * y);
      bed.points.setXYZ(q, x, y, z);
      const c = 0.36 + 0.062 * sin(1.33 * x + y * 0.93) + 0.24 * noise(i * 33 + j);
      bed.color.setXYZ(q, c, c * 0.92, c * 1.18);
    }
  bed.finish();
  s.add("matrix", new T.Mesh(bed.g, tissue(0x865050, "mucosa", 0.53, 2.6, 0.18)));
  // Loose crimped fibre bundles leave the wandering molecule visible.
  const threads: T.BufferGeometry[] = [];
  for (let i = 0; i < 44; i++) {
    const a = noise(i + 57) * pi * 0.78 - 0.35,
      x0 = (noise(55 + i * 1.24) - 0.5) * 37,
      y0 = noise(i + 73) * 20 - 2,
      z0 = -6.63 + noise(39 + i) * 2.96;
    for (let j = 0; j < 4; j++) {
      const points = Array.from({ length: 56 }, (_, k) => {
        const d = (k / 55 - 0.5) * 40;
        const wave =
          1.41 * sin(0.226 * d + i) +
          0.73 * cos(d * 0.57 + 0.8 * i) +
          0.116 * sin(3.4 * d + j * 0.87) +
          0.14 * j;
        const x = x0 + cos(a) * d - sin(a) * wave,
          y = y0 + sin(a) * d + cos(a) * wave;
        const fold = 1 - smooth(0, 3.5, y - vesselAt(x).top);
        return v3(x, y, z0 + 0.42 * sin(0.27 * d + i) + 0.108 * cos(2.3 * d + j) - 3.15 * fold);
      });
      threads.push(
        new T.TubeGeometry(new T.CatmullRomCurve3(points), 74, 0.024 + noise(i * 8 + j) * 0.057, 5, false),
      );
    }
  }
  const fibre = tissue(0xc98f89, "vessel", 0.41, 2, 0.062);
  fibre.transparent = true;
  fibre.opacity = 0.46;
  fibre.depthWrite = false;
  s.add("matrix", new T.Mesh(mergeGeometries(threads), fibre));
  for (const g of threads) g.dispose();
}

function localBlood(s: Section) {
  const wall = sheet(184, 46);
  const nuc = scatter(s, "wall", new T.SphereGeometry(1, 20, 13), tissue(0x922e4c, "vessel", 0.42, 4), 18);
  const grain = scatter(s, "wall", smallBall(), tissue(0x691f42, "vessel", 0.4, 6), 320);
  const end = tissue(0xe68171, "vessel", 0.36, 2.1, 0.093);
  const shell = tissue(0x983137, "mucosa", 0.36, 2.35, 0.136);
  for (let i = 0; i <= wall.rows; i++) {
    const x = 78 * (i / wall.rows - 0.5),
      { y, radius } = vesselAt(x);
    for (let j = 0; j <= wall.columns; j++) {
      const a = (pi * j) / wall.columns;
      const depth = sin(a);
      const k = i * (wall.columns + 1) + j;
      const shade = 0.29 + 0.46 * cos(a) ** 2 + 0.05 * sin(1.5 * x + 5 * a) + 0.055 * noise(k);
      const r = radius + depth * 0.09 * sin(1.6 * x + 1.2 * a);
      wall.points.setXYZ(k, x, y + r * cos(a), 0.21 - 1.37 * r * depth);
      wall.color.setXYZ(k, shade, shade * 0.75, shade * 0.83);
    }
  }
  wall.finish();
  s.add("wall", new T.Mesh(wall.g, shell));
  for (const side of [-1, 1]) {
    const margin = (x: number) => {
      const { y, radius } = vesselAt(x);
      return y + radius * side;
    };
    for (let j = 0; j < 9; j++) {
      const l = -40 + j * 9 + side * 1.46,
        mid = l + 4.5;
      const lip = new T.CatmullRomCurve3(
        Array.from({ length: 33 }, (_, k) => {
          const x = l + (k * 9.02) / 32;
          return v3(
            x,
            margin(x) + 0.063 * sin(x * 3) + side * 0.11 * sin((pi * k) / 32),
            0.19 + 0.053 * sin(x * 1.09),
          );
        }),
      );
      s.add("wall", new T.Mesh(new T.TubeGeometry(lip, 36, 0.43, 16, false), end));
      const angle = Math.atan((margin(mid + 0.7) - margin(mid - 0.7)) / 1.4),
        cy = margin(mid) + side * 0.17;
      nuc.put(mid, cy, 0.45, 1.46, 0.462, 0.46, angle, 0.09);
      for (let k = 0; k < 16; k++) {
        const u = 2.39 * (noise(8.55 * j + k) - 0.5);
        grain.put(
          mid + u,
          cy + u * Math.sin(angle) + 0.27 * sin(k * 32.81),
          0.78,
          0.045 + 0.052 * noise(k + j),
        );
      }
    }
  }
  nuc.end();
  grain.end();
  const cells = scatter(s, "blood", disc(40), tissue(0xc52233, "fluid", 0.31, 2.5, 0.034), 12);
  return (t: number) => {
    for (let i = 0; i < 12; i++) {
      const u = ((i + 0.072 * (noise(144 + i) - 0.5)) / 12 + 0.6 * (t - 0.77) + 1.5 - 1 / 24) % 1,
        x = 78 * (u - 0.5);
      const { y, radius } = vesselAt(x);
      const r = radius * (0.55 + 0.09 * noise(i + 39)) * smooth(0, 0.046, u) * (1 - smooth(0.954, 1, u));
      cells.put(
        x,
        y - 0.41 + 0.47 * sin(3.83 * i + 13 * u),
        -1.91 + 0.36 * cos(i * 2.37 + 5 * u),
        r,
        0.88 * r,
        r,
        0.44 * sin(8 * i + 10 * u),
        1.085 + 0.49 * sin(i + 26 * u),
        0.36 * cos(9 * i + 17 * u),
      );
    }
    cells.end();
  };
}
export function depotTissue(s: Section) {
  stroma(s);
  fatLobules(s);
  return localBlood(s);
}
