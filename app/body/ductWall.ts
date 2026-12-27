import * as T from "three";
import { ductRows } from "./water";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, sheet, tissue, noise, pi, sin, cos, smooth } from "./tissue";
import { type Section, scatter, smallBall } from "./cells";

// Longitudinal section. The lumen, cell borders, membrane and moving
// transverse face share the same centreline and boundary functions.
export const half = 28,
  rows = ductRows;
export const arch = (x: number) => 0.55 * sin(0.164 * x + 0.9) + 0.49 * sin(0.052 * x);
export const inside = (x: number) => 6.52 + 0.19 * sin(0.83 * x) + 0.14 * cos(1.19 * x + 0.63);
export const outside = (x: number) => 13.2 + 0.33 * sin(0.56 * x + 1.37) + 0.17 * cos(1.14 * x);
export const cellX = (i: number) => -half + ((2 * half) / rows) * (i + 0.5);
export const face = (x: number, side: number, u: number) =>
  arch(x) + side * (inside(x) + (outside(x) - inside(x)) * u);
export const floor = (x: number) => face(x, -1, 1) - 3.85 + 0.25 * sin(0.48 * x);

// Relief on the tube outside of the section. The front half slides
// off to the right. Leave an intact opposite wall behind the current.
export function ductWall(scene: Section, cut: T.Plane) {
  const near: T.Mesh[] = [];
  function side(front: boolean) {
    const skin = sheet(185, 70),
      lining = sheet(185, 70);
    for (let i = 0; i <= skin.rows; i++) {
      const x = (2 * half * i) / skin.rows - half;
      for (let j = 0; j <= skin.columns; j++) {
        const k = i * (skin.columns + 1) + j,
          a = (pi * j) / skin.columns;
        const tile = 4 * a + 0.09 * sin(x * 1.42) + 0.14 * sin(a * 8 + x * 0.57);
        const band =
          (pi * (x + half) * rows) / (half * 2) +
          0.34 * sin(4.36 * a + x * 0.51) +
          0.17 * sin(a * 8 - 0.4 * x);
        const fuzz = sin(21 * a + x * 3) * cos(15 * a + x * 1.44);
        const seam = Math.pow(Math.abs(sin(tile) * sin(band)), 0.49);
        const depth = (0.37 * seam + 0.053 * fuzz) * smooth(0, 0.24, sin(a));
        const store = (q: typeof skin, r: number, light: number) => {
          const s = sin(a),
            c = cos(a);
          q.points.setXYZ(k, x, arch(x) + r * c, r * s * (front ? 1 : -1));
          q.color.setXYZ(k, light, light * (0.84 + 0.14 * seam), 0.86 * light);
        };
        store(skin, outside(x) + depth, 0.67 + 0.38 * seam);
        store(lining, inside(x) - depth, 0.46 + 0.34 * seam);
      }
    }
    skin.finish();
    lining.finish();
    for (const item of [skin, lining]) {
      const m = tissue(item === skin ? 0xba7857 : 0xda8867, "mucosa", 0.38, 3.32, 0.083);
      if (front) m.clippingPlanes = [cut];
      const mesh = scene.add("wall", new T.Mesh(item.g, m));
      if (front) near.push(mesh);
    }
  }
  side(true);
  side(false);
  const edge = sheet(58, 17);
  const rim = scene.add("wall", new T.Mesh(edge.g, tissue(0xf7bd89, "edge", 0.45, 5)));
  function ring(x: number, far = false) {
    for (let i = 0, k = 0; i <= edge.rows; i++) {
      const a = pi * ((far ? 1 : 0) + i / edge.rows);
      for (let j = 0; j <= edge.columns; j++, k++) {
        const u = j / edge.columns;
        const r = inside(x) + (outside(x) - inside(x)) * u;
        edge.points.setXYZ(k, x, arch(x) + r * cos(a), r * sin(a));
        const d = 0.63 + 0.28 * sin(pi * u) - 0.12 * Math.pow(cos(a * 7.5 + 0.21 * sin(12 * u)), 16);
        edge.color.setXYZ(k, d, 0.9 * d, 0.87 * d);
      }
    }
    edge.finish();
  }
  for (const end of [-half, half]) {
    ring(end, true);
    scene.add("wall", new T.Mesh(edge.g.clone(), rim.material));
    ring(end);
    const m = rim.material.clone();
    m.clippingPlanes = [cut];
    near.push(scene.add("wall", new T.Mesh(edge.g.clone(), m)));
  }
  let last = -1;
  return {
    near,
    rim,
    update(u: number) {
      if (u === last) return;
      last = u;
      const x = (u * 2 - 1) * (half + 0.05);
      cut.constant = -x;
      rim.visible = u > 0 && u < 1;
      if (rim.visible) ring(x);
    },
  };
}

// A cut row of tightly packed cuboidal cells on either side. Bulging
// surfaces share wavy borders, with a darker rim and folded basal side.
function panel(i: number, side: number) {
  const q = sheet(31, 34);
  const cell = (a: number, b: number) =>
    (2 * half * (i + a)) / rows -
    half +
    0.22 * sin((i + a) * 4.17 + side + b * 4) +
    0.094 * sin(17 * b + i + a) +
    0.035 * sin(38 * b + 5 * (i + a));
  for (let a = 0, k = 0; a <= q.rows; a++)
    for (let b = 0; b <= q.columns; b++, k++) {
      const u = a / q.rows,
        v = b / q.columns;
      const x = cell(0, v) * (1 - u) + cell(1, v) * u;
      const y = face(x, side, v);
      const raised = (sin(pi * u) * sin(pi * v)) ** 0.37;
      const basal = smooth(0.68, 0.97, v);
      const ruffle = 0.094 * basal * cos(58 * u + 7 * v + 2.5 * sin(15 * u));
      const z =
        0.26 + 0.48 * raised + 0.057 * cos(7 * u + 3 * sin(v * 8)) + 0.068 * sin(x * 2.2 + 3 * v) + ruffle;
      const shade =
        0.45 +
        0.48 * raised +
        0.21 * noise((i + 1) * side + 0.8) +
        0.69 * ruffle +
        0.12 * cos(u * 16 + v) * sin(6 * v + i * 0.75);
      q.points.setXYZ(k, x, y, z);
      q.color.setXYZ(k, shade, shade * (0.92 + 0.09 * v), shade * 0.96);
    }
  q.finish();
  return q.g;
}
export const single = (side: number, i: number) => side < 0 && i === 4;
export function lining(scene: Section, open: T.Plane, cells?: Set<T.Material>[]) {
  const parts: T.Mesh[] = [];
  const crop = (m: T.MeshStandardMaterial) => {
    m.clippingPlanes = [open];
    return m;
  };
  function add(id: string, g: T.BufferGeometry, m: T.MeshStandardMaterial) {
    const mesh = scene.add(id, new T.Mesh(g, crop(m)));
    parts.push(mesh);
    return mesh;
  }
  // The distal section uses a common wall and a single highlighted cell.
  // In the collecting duct the selected channel keeps its own cell visible.
  const groups = cells ? ["upper", ...cells.map((_, i) => i)] : ["wall", "cell"];
  for (const group of groups) {
    const id = group === "cell" || group === 4 ? "cell" : "wall";
    const first = parts.length;
    const nuclei = scatter(
      scene,
      id,
      new T.SphereGeometry(1, 23, 14),
      crop(tissue(0x743751, "vessel", 0.38, 8)),
      18,
    );
    const cores = scatter(scene, id, smallBall(), crop(tissue(0x47263f, "vessel", 0.36, 10)), 95);
    const mitochondria = scatter(
      scene,
      id,
      new T.SphereGeometry(1, 14, 9),
      crop(tissue(0xa34b28, "vessel", 0.42, 11)),
      290,
    );
    const bodies: T.BufferGeometry[] = [],
      edges: T.BufferGeometry[] = [],
      folds: T.BufferGeometry[] = [];
    const vesicles = scatter(scene, id, smallBall(), crop(tissue(0xf7bd88, "vessel", 0.37, 5)), 810);
    parts.push(nuclei.mesh, cores.mesh, mitochondria.mesh, vesicles.mesh);
    for (const side of [-1, 1])
      for (let i = 0; i < rows; i++) {
        if (
          group === "upper"
            ? side < 0
            : typeof group === "number"
              ? side > 0 || group !== i
              : (id === "cell") !== single(side, i)
        )
          continue;
        bodies.push(panel(i, side));
        const x = cellX(i),
          seed = 1 + i * 13 + 19 * side;
        const mid = x + 0.74 * sin(i * 4 + side),
          y = face(mid, side, 0.55 + 0.086 * sin(2.78 * seed));
        nuclei.put(
          mid,
          y,
          0.72,
          1.52 + 0.23 * cos(i * 4.71 + side),
          1.23 + 0.185 * sin(seed * 1.46),
          0.64,
          0.83 * sin(seed * 4),
        );
        for (let j = 0; j < 4; j++)
          cores.put(
            mid + 0.67 * cos(seed + j * 4),
            y + 0.66 * sin(seed + j * 8),
            1.22,
            0.225 + 0.11 * noise(i + j),
            0.21,
            0.17,
          );
        for (let j = 0; j < 36; j++) {
          const a = x + (noise(seed + j * 19.21) - 0.5) * 5.41;
          const at = face(a, side, 0.14 + noise(j * 11.5 + seed + 0.6) * 0.77);
          if (Math.hypot(a - mid, at - y) > 1.68) {
            const r = 0.045 + 0.078 * noise(11.73 * j + seed);
            vesicles.put(a, at, 0.71, r, r * 0.8, r);
          }
        }
        for (let j = 0; j < 9; j++) {
          const a = x + (j - 4) * 0.53 + 0.11 * sin(j + seed);
          const at = face(a, side, 0.84 + 0.046 * sin(seed + j * 2));
          mitochondria.put(a, at, 0.74, 0.137, 0.33 + 0.39 * noise(seed + j), 0.129, 0.37 * sin(j * 5));
        }
        for (let j = 0; j < 15; j++) {
          const ax = x + (j - 7) * 0.398 + 0.061 * cos(seed + j);
          const start = face(ax, side, 0.986);
          const length = 0.63 + 0.73 * noise(j * 4.31 + seed);
          const path = new T.CatmullRomCurve3([
            v3(ax, start, 0.69),
            v3(ax + 0.08, start - 0.47 * side * length, 0.74),
            v3(ax - 0.083, start - 0.79 * side * length, 0.74),
            v3(ax + 0.035, start - side * length, 0.73),
          ]);
          folds.push(new T.TubeGeometry(path, 8, 0.039, 5));
        }
        for (const u of [0, 1]) {
          const pts = Array.from({ length: 14 }, (_, j) => {
            const a = x + (half * ((2 * j) / 13 - 1)) / rows;
            return v3(a, face(a, side, u), 0.46);
          });
          edges.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, u ? 0.152 : 0.21, 9));
        }
      }
    function join(items: T.BufferGeometry[], paint: T.MeshStandardMaterial) {
      add(id, mergeGeometries(items), paint);
      items.forEach((g) => g.dispose());
    }
    join(bodies, tissue(id === "cell" ? 0xf5b087 : 0xdc9577, "mucosa", 0.45, 3.4, 0.092));
    join(edges, tissue(0xf4b276, "vessel", 0.34, 5));
    join(folds, tissue(0xce754b, "vessel", 0.4, 6));
    for (const s of [nuclei, cores, mitochondria, vesicles]) s.end();
    if (cells && typeof group === "number") {
      for (const mesh of parts.slice(first)) {
        cells[group].add(mesh.material as T.Material);
        mesh.userData.ductCell = group;
      }
    }
  }
  return parts;
}
