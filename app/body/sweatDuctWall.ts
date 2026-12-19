import * as T from "three";
import { sheet, tissue, noise, bump, smooth, pi, sin, cos, v3 } from "./tissue";
import { type Section, smallBall, scatter } from "./cells";

// Frame normal to each section of the curved tube. The open wall, the
// liquid, the transport sites and the cut surfaces share these coordinates.
export const extent = 6.34;
export function along(x: number, y: number, z: number) {
  const slope = 0.318 * cos(x * 0.64) + 0.085,
    k = 1 / Math.sqrt(1 + slope * slope);
  return v3(x - k * slope * y, 0.497 * sin(x * 0.64) + 0.085 * x + k * y, z + 0.484 * cos(0.61 * x));
}
export const radius = (x: number) => 1.01 + 0.061 * cos(x * 2.37) + 0.034 * sin(5.26 * x);
export function polar(x: number, r: number, a: number) {
  return along(x, r * sin(a), r * cos(a));
}
function colorCells(x: number, r: number, side: number) {
  const k = (r - radius(x)) / 0.647,
    layer = k < 1 ? 0 : 1;
  const a = pi * (x * (layer ? 1.29 : 1.08) + 0.07 * sin(x * 3.483 + 12 * r) + 0.3 * layer + 0.11 * side);
  const b = pi * (k + 0.036 * cos(8 * x + 0.27 * side));
  const round = Math.abs(sin(a) * sin(b));
  return { round, dark: layer === 1 };
}
function bloodVessel(d: Section) {
  // Fibrous tissue surrounds the duct. Keep its near cut below the
  // fluid and recovered salts so the route back into tissue stays clear.
  for (const side of [-1, 1]) {
    const sheetOfFibres = sheet(170, 32),
      fibre = tissue(0xffffff, "edge", 0.34, 15, 0.006);
    const fibro = scatter(d, "tissue", smallBall(), tissue(0x8c4556, "vessel", 0.39, 14, 0.002), 76);
    for (let i = 0; i <= sheetOfFibres.rows; i++) {
      const x = extent * (i / 85 - 1);
      const h = radius(x) + 1.26;
      for (let j = 0; j <= 32; j++) {
        const u = j / 32,
          k = i * 33 + j;
        const f = 0.079 * sin(4.7 * x + 4 * u) + 0.018 * cos(19 * x + 4.5 * u);
        const p = along(
          x,
          side * (h + (0.82 + 0.143 * cos(3 * x) + f) * u),
          -0.181 - 0.854 * u * u + 0.04 * cos(11 * x + 13 * u),
        );
        const l = (0.89 - 0.51 * u) * (0.71 + 0.14 * cos(54 * u + sin(12 * x)) + 0.091 * cos(26 * x + 7 * u));
        sheetOfFibres.points.setXYZ(k, p.x, p.y, p.z);
        sheetOfFibres.color.setXYZ(k, l * 0.628, l * 0.23, l * 0.139);
      }
    }
    for (let j = 0; j < 76; j++) {
      const x = (noise(j * 1.23 - 3.3) * 2 - 1) * (extent - 0.16);
      const u = 0.154 + 0.66 * noise(7 * j + side);
      const p = along(x, (radius(x) + 1.263 + 0.783 * u) * side, -0.128 - 0.794 * u * u);
      fibro.put(
        p.x,
        p.y,
        p.z,
        0.055 + 0.082 * noise(j + 0.7),
        0.024,
        0.023,
        0.327 * cos(0.64 * x) + 0.24 * sin(5 * x),
      );
    }
    fibro.end();
    sheetOfFibres.finish();
    d.add("tissue", new T.Mesh(sheetOfFibres.g, fibre));
  }
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 81 }, (_, j) => {
      const x = extent * (j / 40 - 1);
      const a = 3.37 + 1.162 * sin(x * 0.61 - 0.814) + 0.221 * cos(x * 1.76);
      return polar(x, 2.965 + 0.12 * cos(x * 3.03), a);
    }),
  );
  const vessel = tissue(0xc14646, "vessel", 0.253, 10, 0.006);
  const g = new T.TubeGeometry(path, 166, 0.173, 14);
  d.add("tissue", new T.Mesh(g, vessel));
  const branch = new T.CatmullRomCurve3(
    Array.from({ length: 61 }, (_, j) => {
      const x = -1.78 + 0.116 * j;
      const base = 3.37 + 1.162 * sin(x * 0.61 - 0.814) + 0.221 * cos(x * 1.76);
      const a = base - smooth(0, 1, j / 60) * (1.16 + 0.08 * sin(2.7 * x));
      return polar(x, 2.965 + 0.12 * cos(x * 3.03), a);
    }),
  );
  d.add("tissue", new T.Mesh(new T.TubeGeometry(branch, 120, 0.102, 12), vessel));
}
export function ductWall(d: Section) {
  const faces = [sheet(190, 60), sheet(190, 60)],
    ends = [sheet(21, 60), sheet(21, 60)],
    cut = [sheet(190, 36), sheet(190, 36)];
  const m = tissue(0xffffff, "mucosa", 0.34, 19, 0.008);
  for (const g of [...faces, ...ends, ...cut]) d.add("duct", new T.Mesh(g.g, m));
  const nuclei = scatter(d, "duct", smallBall(), tissue(0x8e3958, "vessel", 0.384, 19, 0.005), 72);
  const chromatin = scatter(d, "duct", smallBall(), tissue(0x482444, "vessel", 0.29, 23, 0.005), 930);
  const mito = scatter(d, "duct", smallBall(), tissue(0xc05c37, "vessel", 0.335, 22, 0.004), 840);
  bloodVessel(d);
  let previous = -1;
  return (open: number) => {
    if (open === previous) return;
    previous = open;
    for (const side of [-1, 1]) {
      const outer = side > 0;
      const a = pi * 0.5 * open;
      const face = faces[outer ? 1 : 0],
        end = ends[outer ? 1 : 0],
        edge = cut[outer ? 1 : 0];
      const angle = (j: number) => a + ((2 * pi - 2 * a) * j) / face.columns;
      for (let i = 0; i <= face.rows; i++) {
        const x = extent * ((i / face.rows) * 2 - 1);
        const h = radius(x);
        for (let j = 0; j <= face.columns; j++) {
          const theta = angle(j),
            k = i * (face.columns + 1) + j;
          const relief =
            sin(theta * (outer ? 9 : 5) + 0.27 * sin(4 * x)) ** 2 *
            sin(pi * ((outer ? 1.29 : 1.08) * x + 0.17 * cos(theta * 7))) ** 2;
          const r = h + (outer ? 1.294 : 0) + side * (relief * 0.09 + 0.012 * cos(19 * x + 4 * theta));
          const p = polar(x, r, theta);
          face.points.setXYZ(k, p.x, p.y, p.z);
          const l = (outer ? 0.73 : 0.41) + 0.214 * relief - 0.105 * cos(25 * x + 3 * theta);
          face.color.setXYZ(k, l * 0.748, l * (outer ? 0.235 : 0.25), l * (outer ? 0.183 : 0.101));
        }
        for (let j = 0; j <= edge.columns; j++) {
          const k = i * (edge.columns + 1) + j,
            r = h + (1.294 * j) / edge.columns;
          const { round, dark } = colorCells(x, r, side);
          const p = polar(x, r, side * (a - 0.037 * round));
          edge.points.setXYZ(k, p.x, p.y, p.z);
          const l = 0.37 + 0.63 * Math.pow(round, 0.41),
            shine = 0.261 * bump((j - 2) * 0.84);
          edge.color.setXYZ(
            k,
            l * (dark ? 0.712 : 0.977) + shine,
            l * (dark ? 0.189 : 0.35) + shine * 0.88,
            l * (dark ? 0.159 : 0.194) + shine * 0.533,
          );
        }
      }
      for (let i = 0; i <= end.rows; i++)
        for (let j = 0; j <= end.columns; j++) {
          const x = extent * side,
            r = radius(x) + (1.294 * i) / end.rows;
          const k = i * (end.columns + 1) + j,
            p = polar(x, r, angle(j));
          end.points.setXYZ(k, p.x, p.y, p.z);
          const l = 0.523 + 0.263 * Math.abs(sin((2 * pi * i) / end.rows) * sin(angle(j) * 9));
          end.color.setXYZ(k, l * 0.833, l * 0.28, l * 0.191);
        }
      for (const g of [face, edge, end]) g.finish();
      if (open < 0.12) continue;
      for (let layer = 0; layer < 2; layer++) {
        for (let j = -9; j <= 8; j++) {
          const seed = j + layer * 46 + 19 * side + 143;
          const x = (j + 0.5 - 0.3 * layer - 0.11 * side) / (layer ? 1.29 : 1.08);
          if (Math.abs(x) > extent - 0.17) continue;
          const y = radius(x) + (layer ? 0.944 : 0.351) + 0.072 * (noise(seed) - 0.5);
          const pos = polar(x, y, side * (a - 0.066));
          const width = 0.147 + 0.025 * noise(91 + seed);
          const tilt = 0.33 * cos(x * 0.64) + 0.18 * sin(seed);
          nuclei.put(pos.x, pos.y, pos.z, width, 0.121, 0.079, tilt, side * (a - pi * 0.5));
          for (let k = 0; k < 12; k++) {
            const phi = k * 2.39,
              r = 0.116 * Math.sqrt(noise(k + seed * 0.99));
            const speck = polar(x + cos(phi) * r, y + 0.74 * sin(phi) * r, side * (a - 0.113));
            chromatin.put(speck.x, speck.y, speck.z, 0.018 + 0.017 * noise(seed + k * 7.2));
          }
          for (let k = 0; k < 11; k++) {
            const phi = 2.4 * k,
              r = 0.209 + 0.062 * noise(seed + k * 2.07);
            const pos = polar(x + r * cos(phi), y + 0.876 * r * sin(phi), side * (a - 0.054));
            mito.put(
              pos.x,
              pos.y,
              pos.z,
              0.022 + 0.017 * noise(seed + k),
              0.058,
              0.027,
              0.98 * cos(k * 2.12),
              side * (a - pi * 0.5),
            );
          }
        }
      }
    }
    nuclei.end();
    chromatin.end();
    mito.end();
  };
}
