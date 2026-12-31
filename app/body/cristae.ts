import * as T from "three";
import { v3, tissue, cos, sin, pi, noise, sheet, smooth } from "./tissue";
import type { Section } from "./cells";

// Long curved section. Coordinates are illustrative and unitless.
// Both limiting membranes continue around the back of the specimen.
const bend = (x: number) => 0.21 * sin(0.84 * x) + 0.04 * x - 0.086 * cos(1.6 * x);
function width(x: number) {
  const taper = Math.max(0, 1 - Math.abs(x / 5.15) ** 3.4);
  return 2.47 * Math.sqrt(taper) * (1 + 0.071 * cos(1.52 * x) - 0.03 * sin(3 * x));
}
function shape(x: number, a: number, r: number) {
  const d = r * (1 + 0.042 * sin(a * 3 + x) + 0.016 * cos(a * 9 - 0.9 * x) + 0.013 * sin(x * 5 - a * 2));
  return v3(x, bend(x) + d * sin(a), 0.91 * d * cos(a));
}
export function membranes(scene: Section) {
  const cover = tissue(0xd58540, "mucosa", 0.44, 6, 0.019);
  const inner = tissue(0xaf4a42, "mucosa", 0.51, 7, 0.021);
  const lip = tissue(0xffca76, "edge", 0.38, 7, 0.03);
  function surface(id: string, ratio: number, material: T.Material) {
    const field = sheet(118, 80);
    const edges = [sheet(118, 6), sheet(118, 6)];
    scene.add(id, new T.Mesh(field.g, material));
    const rim = lip.clone();
    rim.customProgramCacheKey = lip.customProgramCacheKey;
    rim.onBeforeCompile = lip.onBeforeCompile;
    const visible = edges.map((e) => scene.add(id, new T.Mesh(e.g, rim)));
    return (u: number) => {
      for (const m of visible) m.visible = u > 0.001;
      for (let i = 0; i <= field.rows; i++) {
        const s = pi * (i / field.rows - 0.5);
        const x = 5.15 * sin(s),
          r = width(x) * ratio;
        const phi = u * (1.29 + 0.15 * cos(0.92 * x) + 0.058 * sin(x * 1.97)) * smooth(0, 1.26, r);
        for (let j = 0; j <= field.columns; j++) {
          const a = phi + ((2 * pi - 2 * phi) * j) / field.columns;
          const p = shape(x, a, r);
          const k = i * (field.columns + 1) + j;
          field.points.setXYZ(k, p.x, p.y, p.z);
          const c =
            0.91 +
            0.09 * cos(a * 47 + 3 * sin(2 * x + a * 3) + 2 * sin(x * 6 + a)) +
            0.049 * cos(x * 17 + sin(a * 21));
          field.color.setXYZ(k, c, c, c);
        }
        for (const [side, g] of edges.entries()) {
          for (let j = 0; j <= g.columns; j++) {
            const a = (pi * j) / g.columns;
            const p = shape(x, (side ? -1 : 1) * (phi - 0.017 * sin(a)), r * (0.976 + 0.025 * cos(a)));
            g.points.setXYZ(i * (g.columns + 1) + j, p.x, p.y, p.z);
          }
        }
      }
      field.finish();
      for (const e of edges) e.finish();
    };
  }
  const shell = surface("outer", 1, cover);
  const lining = surface("fold", 0.906, inner);
  lip.dispose();
  let prev = -1;
  return (open: number) => {
    if (prev === open) return;
    prev = open;
    shell(smooth(0, 0.92, open));
    lining(0.94 * smooth(0.115, 1, open));
  };
}

// Each crista is a lamella with a flattened interior, a narrow junction
// and a rounded ridge. Protein heads face the matrix along that ridge.
export function lamella(i: number) {
  const x = (i - 5) * 0.81 + 0.132 * sin(i * 3.79);
  const r = width(x) * 0.881;
  const side = i % 2 === 0 ? 1 : -1;
  const reach = r * (1.05 + 0.45 * noise(i + 33));
  const tilt = 0.23 * cos(i * 5.11);
  const base = bend(x);
  // u along the fold, v across its width (away ↔ near).
  function at(u: number, v: number, face = 0) {
    const k = Math.max(0, Math.min(1, u));
    const top = smooth(0, 0.2, k);
    const rad = r * (0.4 + 0.232 * top - 0.08 * k + 0.037 * sin(k * 11 + i));
    const z = rad * v + 0.135 * sin(k * 5 + 3 * i) + 0.1;
    const y =
      base +
      side *
        (r * Math.sqrt(Math.max(0.01, 1 - (z / (r * 0.986)) ** 2)) * (1 - k) +
          k * (r - reach + 0.37 * v * v + 0.07 * cos(v * 5 + i)));
    const h = (0.087 + 0.065 * top + 0.023 * sin(u * 13 + v * 5 + i)) * (0.9 + 0.1 * cos(v * 3));
    const a =
      x +
      tilt * (u - 0.5) +
      0.13 * sin(u * 5 + i + v * 0.81) +
      0.065 * sin(u * 11 - v * 3 + i * 0.5) +
      0.04 * sin(8 * v + u * 5);
    return v3(a + h * face, y, z);
  }
  return { at, side, r, reach };
}
export type Fold = ReturnType<typeof lamella>;
export function cristae(scene: Section, folds: Fold[]) {
  const surfaces = folds.map(() => new Set<T.Material>());
  for (const [i, { at, side }] of folds.entries()) {
    const wall = tissue(0xca6655, "mucosa", 0.44, 6, 0.035);
    const ridge = tissue(0xfca260, "edge", 0.4, 7, 0.032);
    const inside = tissue(0x632a32, "vessel", 0.55, 8, 0.036);
    for (const m of [wall, inside, ridge]) surfaces[i].add(m);
    const add = (mesh: T.Mesh) => {
      mesh.userData.crista = i + 1;
      scene.add("fold", mesh);
    };
    for (const sign of [-1, 1]) {
      const g = sheet(38, 26);
      for (let j = 0; j <= g.rows; j++) {
        for (let k = 0; k <= g.columns; k++) {
          const u = j / g.rows,
            v = (k * 2) / g.columns - 1,
            f = at(u, v, sign);
          const n = j * (g.columns + 1) + k;
          g.points.setXYZ(n, f.x, f.y, f.z);
          const b = (0.64 + 0.26 * v + 0.17 * u) * (0.92 + 0.075 * sin(u * 55 + i + v * 3));
          g.color.setXYZ(n, b * 1.12, b, b);
        }
      }
      g.finish();
      add(new T.Mesh(g.g, wall));
      const cut = Array.from({ length: 34 }, (_, j) => at(j / 33, 1, sign));
      add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cut), 52, 0.034, 8), inside));
    }
    const edge = sheet(30, 14);
    for (let k = 0; k <= edge.rows; k++)
      for (let j = 0; j <= edge.columns; j++) {
        const angle = (j * pi) / edge.columns;
        const p = at(1, (k * 2) / edge.rows - 1, cos(angle));
        edge.points.setXYZ(k * (edge.columns + 1) + j, p.x, p.y - side * 0.14 * sin(angle), p.z);
      }
    edge.finish();
    add(new T.Mesh(edge.g, ridge));
  }
  return surfaces;
}
