import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cut, insideCell, nuclearEnvelope, sectionSurface, type Seed } from "./cellSection";
import { disc, scatter, smallBall, type Section } from "./cells";
import { isletVessel, isletCells, isletPoint } from "./isletSection";
import { cos, noise, pi, sat, sheet, sin, smooth, tissue, v3 } from "./tissue";

// A possible bed around the opened capillary. Distances, connections,
// direction and transit times are illustrative, not a patient vascular map.
// End points are shared. The centre line is the one used by the close view.
type Point = [number, number, number];
type Branch = { path: T.CatmullRomCurve3; radius: number; length: number };
export function isletBranches() {
  const start = isletVessel(0).toArray() as Point,
    end = isletVessel(1).toArray() as Point;
  const a: Point = [-93, 42, 2],
    b: Point = [-23, 57, -4],
    c: Point = [56, 47, 3],
    d: Point = [98, 32, -2];
  const e: Point = [-83, -40, 6],
    g: Point = [-52, -64, -7],
    h: Point = [17, -48, 3],
    i: Point = [78, -43, 0];
  const j: Point = [-12, 88, -17],
    k: Point = [5, -83, -9];
  const add = (r: number, ...points: Point[]): Branch => {
    const path = new T.CatmullRomCurve3(points.map((p) => v3(...p)));
    return { path, radius: r, length: path.getLength() };
  };
  return [
    add(7.7, [-143, -23, -9], [-131, -9, -3], [-122, -2, 3], start),
    add(7.3, end, [121, 9, 2], [133, 21, 1], [141, 33, -6]),
    add(5.4, start, [-119, 22, -4], [-108, 36, -1], a),
    add(5.1, a, [-69, 54, 7], [-56, 44, 10], [-40, 46, 3], b),
    add(5.6, b, [2, 40, 1], [23, 35, 7], [37, 41, 6], c),
    add(4.6, c, [75, 51, 9], [88, 49, 6], d),
    add(5.2, d, [115, 25, -5], end),
    add(4.5, a, [-88, 62, -9], [-57, 80, -5], [-30, 76, 2], j),
    add(4.4, b, [-28, 70, -9], j),
    add(4.8, j, [13, 86, -7], [24, 71, 5], [43, 66, 6], c),
    add(4.4, j, [1, 99, -30], [37, 92, -21], [71, 80, -16], [89, 67, -15], d),
    add(5.1, start, [-118, -21, 0], [-105, -42, 2], e),
    add(4.9, e, [-63, -33, 4], [-46, -37, -1], [-31, -52, -2], [-9, -54, -1], h),
    add(4.7, e, [-81, -56, 5], [-67, -66, 2], g),
    add(4.6, g, [-25, -78, 3], [-9, -72, 1], k),
    add(4.4, g, [-46, -95, -14], [-21, -99, -20], k),
    add(4.6, k, [20, -68, -4], h),
    add(5.6, h, [43, -53, 9], [58, -42, 7], i),
    add(4.5, k, [26, -90, -19], [57, -81, -10], [68, -61, 2], i),
    add(5.5, i, [90, -39, 5], [113, -25, -3], end),
    add(4.3, b, [-8, 21, -31], [9, 7, -58], [10, -25, -46], h),
    add(4.8, g, [-81, -45, -38], [-57, -1, -47], [-50, 25, -40], a),
    add(4.5, c, [80, 20, -31], [63, -9, -61], [55, -25, -28], i),
  ];
}

// Carry the same moving corpuscle along adjoining branches. A particle
// cannot jump to a disconnected vessel at a fork.
export const isletPaths = [
  [0, 2, 3, 4, 5, 6, 1],
  [0, 2, 7, 9, 5, 6, 1],
  [0, 2, 3, 8, 10, 6, 1],
  [0, 11, 12, 17, 19, 1],
  [0, 11, 13, 14, 16, 17, 19, 1],
  [0, 11, 13, 15, 18, 19, 1],
  [0, 2, 3, 20, 17, 19, 1],
  [0, 11, 13, 21, 7, 9, 22, 19, 1],
];
function frame(path: T.CatmullRomCurve3, u: number) {
  const axis = path.getTangentAt(u),
    side = v3(-axis.y, axis.x, 0).normalize(),
    up = axis.clone().cross(side);
  return { p: path.getPointAt(u), side, up };
}
function vessel(s: Section, vein: Branch, index: number, wall: T.Material, edge: T.Material) {
  const { radius: r, path, length } = vein;
  const g = sheet(Math.ceil(length * 0.88), 15);
  const lips = [[], []] as T.Vector3[][];
  for (let i = 0; i <= g.rows; i++) {
    const t = i / g.rows,
      { p, side, up } = frame(path, t);
    const radius = r * (1 + 0.09 * sin(13 * t + index) + 0.16 * sat(1 - 7 * Math.min(t, 1 - t)));
    for (let m = 0; m <= g.columns; m++) {
      const a = (pi * m) / g.columns,
        l = 0.41 + 0.59 * Math.abs(cos(a)) ** 2;
      const v = p
        .clone()
        .addScaledVector(side, cos(a) * radius)
        .addScaledVector(up, -0.88 * radius * sin(a));
      const q = i * (g.columns + 1) + m;
      g.points.setXYZ(q, v.x, v.y, v.z);
      g.color.setXYZ(q, l, l * 0.75, l * 0.68);
      if (!m || m === g.columns) lips[m ? 1 : 0].push(v);
    }
  }
  g.finish();
  s.add("blood", new T.Mesh(g.g, wall));
  for (const lip of lips)
    s.add("blood", new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(lip), g.rows, 0.7, 6, false), edge));
}

// The cells on the outside of the tube have a raised nucleus and long
// processes along and around the vessel, also near bifurcations.
function pericytes(s: Section, branches: Branch[]) {
  const pigment = tissue(0xb77591, "vessel", 0.38, 2, 0.045);
  const somas = scatter(s, "pericytes", new T.SphereGeometry(1, 14, 10), pigment, 20);
  const cores = scatter(s, "pericytes", smallBall(), tissue(0x703559, "fluid", 0.31), 20);
  for (const [i, u, dir] of [
    [2, 0.76, 1],
    [3, 0.51, 1],
    [4, 0.28, -1],
    [5, 0.43, 1],
    [7, 0.51, 1],
    [9, 0.65, -1],
    [10, 0.57, 1],
    [11, 0.58, -1],
    [12, 0.44, 1],
    [13, 0.46, -1],
    [14, 0.7, -1],
    [16, 0.64, -1],
    [17, 0.7, 1],
    [19, 0.31, -1],
    [18, 0.61, -1],
  ]) {
    const { path, radius: r, length } = branches[i];
    const mid = frame(path, u),
      p = mid.p
        .clone()
        .addScaledVector(mid.side, dir * (r + 1))
        .addScaledVector(mid.up, 1.2);
    const tangent = path.getTangentAt(u),
      angle = Math.atan2(tangent.y, tangent.x);
    somas.put(p.x, p.y, p.z, 5.4, 2.65, 1.75, angle);
    cores.put(p.x, p.y, p.z + 1.27, 3.1, 1.65, 1, angle);
    for (const sign of [-1, 1]) {
      for (const wrap of [false, true]) {
        const line: T.Vector3[] = [];
        for (let a = 0; a <= 10; a++) {
          const t = a / 10,
            { p, side, up } = frame(path, sat(u + (sign * t * (wrap ? 6 : 15)) / length)),
            theta = wrap ? t * 1.85 : 0;
          line.push(
            p
              .addScaledVector(side, dir * (r + 0.52) * cos(theta))
              .addScaledVector(up, 1.2 - (r + 0.33) * sin(theta)),
          );
        }
        s.add(
          "pericytes",
          new T.Mesh(
            new T.TubeGeometry(new T.CatmullRomCurve3(line), 11, wrap ? 0.38 : 0.55, 6, false),
            pigment,
          ),
        );
      }
    }
  }
  somas.end();
  cores.end();
  return pigment;
}

// Surround the two rows of numbered cells with cut and deeper profiles.
// Leave physical space for the larger vessels, even where they turn back
// behind the section. The other profiles are untyped endocrine neighbors.
type Sample = { p: T.Vector3; r: number };
function edgeCells(s: Section, vessels: Sample[]) {
  const cells: Seed[] = [];
  const field = (x: number, _side: number, y: number) =>
    v3(x, y, 4 + 0.9 * cos(0.17 * x) + 0.6 * sin(0.32 * y) + 1.8 * cos(0.044 * x + 0.087 * y));
  // The profiles meet the abluminal surface. Keep short penetrating
  // vessels open at this plane, even where they dive below the cut.
  const wall = vessels.filter(({ p }) => p.z > -9).map(({ p, r }) => ({ x: p.x, d: p.y, r: r + 0.68 }));
  for (const c of isletCells()) {
    if (!c.contact) continue;
    for (const corner of c.boundary) {
      const p = isletPoint(corner.x, c.side, corner.d);
      wall.push({ x: p.x, d: p.y, r: 1.35 });
    }
    const p = isletPoint(c.x, c.side, c.d);
    wall.push({ x: p.x, d: p.y, r: 9.6 });
  }
  for (let k = 0; k < 1400; k++) {
    const seed = k + 700,
      x = 249 * (noise(131 * seed) - 0.5),
      d = 195 * (noise(seed * 17) - 0.5);
    if ((x / 120) ** 2 + (d / 98) ** 2 > 1 + 0.077 * sin(0.134 * x - 0.055 * d)) continue;
    if (Math.abs(d - isletVessel(sat(x / 224 + 0.5)).y) < 29) continue;
    if (cells.some((c) => (c.x - x) ** 2 + (c.d - d) ** 2 < (12.4 + 2 * noise(seed)) ** 2)) continue;
    if (wall.some((q) => (x - q.x) ** 2 + (d - q.d) ** 2 < (q.r + 4.35) ** 2)) continue;
    cells.push({ seed, x, d, id: "islet", side: 1 });
  }
  const profiles: T.BufferGeometry[] = [];
  const cores = scatter(
    s,
    "islet",
    nuclearEnvelope(),
    tissue(0x854364, "muscle", 0.43, 9, 0.053),
    cells.length,
  );
  const small = scatter(
    s,
    "islet",
    new T.SphereGeometry(1, 5, 4),
    tissue(0xffffff, "fluid", 0.4),
    cells.length * 114,
  );
  const tint = new T.Color();
  let mark = 0;
  for (const c of cells) {
    const { x, d, seed } = c;
    let boundary = Array.from({ length: 9 }, (_, i) => {
      const theta = (i / 9) * 2 * pi + seed,
        r = 12 + 3.5 * noise(seed * 0.72 + i);
      return { x: x + r * cos(theta), d: d + r * sin(theta) };
    });
    for (const b of cells) if (b !== c && Math.hypot(b.x - x, b.d - d) < 33) boundary = cut(boundary, c, b);
    // Reflect this seed across the tangent to each nearby vessel.
    // Bisecting that pair leaves the wall on the edge of the cell.
    for (const q of wall) {
      const dx = q.x - x,
        dy = q.d - d,
        len = Math.hypot(dx, dy);
      if (len > q.r + 16) continue;
      const k = 2 * (1 - q.r / len);
      boundary = cut(boundary, c, { x: x + k * dx, d: d + k * dy });
    }
    const profile = { ...c, boundary },
      shape = sectionSurface(profile, field);
    const colors = shape.getAttribute("color");
    tint
      .setHex(noise(seed + 0.32) < 0.51 ? 0xb9766b : 0xb07a73)
      .multiplyScalar(0.92 + 0.19 * noise(seed + 0.37));
    for (let m = 0; m < colors.count; m++)
      colors.setXYZ(m, colors.getX(m) * tint.r, colors.getY(m) * tint.g, colors.getZ(m) * tint.b);
    profiles.push(shape);
    const r = Math.min(insideCell(profile, x, d) * 0.74, 2.94 + 1.29 * noise(seed + 21));
    const u = x + 1.2 * cos(seed),
      v = d + 1.35 * sin(seed * 1.13),
      p = field(u, 1, v);
    const low = 1.37 + 0.61 * noise(seed + 4);
    cores.put(u, v, p.z - low, r, r * 0.84, r * 0.62, seed * 0.12);
    for (let i = 0; i < 24; i++) {
      const theta = i * 2.4 + seed,
        rho = i === 0 ? 0.18 : 0.44 + 0.41 * noise(seed + 52 * i);
      const size = i === 0 ? r * 0.18 : 0.23 + 0.24 * noise(seed + 7 * i);
      const h = r * 0.62 * Math.sqrt(1 - rho * rho);
      small.put(
        u + rho * r * cos(theta),
        v + rho * r * 0.9 * sin(theta),
        p.z - low + h,
        size,
        size * 0.77,
        size * 0.69,
        theta,
      );
      small.mesh.setColorAt(mark++, tint.setHex(0x4e2649));
    }
    for (let i = 0; i < 90; i++) {
      const a = 2.39996 * i + seed,
        rho = 1.35 * Math.sqrt(i + 0.6);
      const tx = x + rho * cos(a),
        ty = d + rho * sin(a);
      if (insideCell(profile, tx, ty) < 1.02 || Math.hypot(tx - u, ty - v) < r + 0.24) continue;
      const size = 0.21 + 0.3 * noise(seed - 14 * i);
      small.put(tx, ty, field(tx, 1, ty).z - 1.62, size * (i % 7 ? 1 : 2.36), size, size * 0.78, a);
      small.mesh.setColorAt(mark++, tint.setHex(i % 7 ? (i % 3 ? 0xd2a197 : 0x934d67) : 0xb1483d));
    }
  }
  const surface = mergeGeometries(profiles);
  s.add("islet", new T.Mesh(surface, tissue(0xffffff, "mucosa", 0.41, 1.25, 0.12)));
  for (const piece of profiles) piece.dispose();
  cores.end();
  small.end();
}
function neighbours(s: Section, branches: Branch[]) {
  const points = branches.flatMap((b) =>
    b.path.getSpacedPoints(Math.ceil(b.length / 3)).map((p) => ({ p, r: b.radius })),
  );
  edgeCells(s, points);
  const back = new T.IcosahedronGeometry(1, 2);
  const deep = scatter(s, "islet", back, tissue(0xffffff, "vessel", 0.5, 2, 0.15), 820);
  const tint = new T.Color();
  let inside = 0;
  for (let layer = 1; layer <= 5; layer++) {
    const pitch = 17.2;
    for (let row = -7; row <= 7; row++)
      for (let col = -8; col <= 8; col++) {
        const seed = 1000 * (layer + 1) + 400 + (row + 7) * 32 + col;
        const x = pitch * (col + 0.46 * (row % 2) + 0.5 * (noise(seed) - 0.5)),
          y = 0.89 * pitch * (row + 0.66 * (noise(seed + 198) - 0.5));
        const z = -1 + 5 * sin(0.058 * x + 0.023 * y) + 1.7 * cos(y * 0.19) - layer * 15.8;
        const d = (x / 122) ** 2 + (y / 100) ** 2 + (z / 90) ** 2;
        if (d > 1 + 0.08 * sin(0.16 * x + 0.032 * y) + 0.052 * cos(y * 0.28)) continue;
        let gap = 18;
        const pos = v3(x, y, z);
        for (const { p, r } of points) {
          if (Math.abs(x - p.x) > 23 || Math.abs(y - p.y) > 23) continue;
          gap = Math.min(gap, pos.distanceTo(p) - r);
        }
        if (gap < 2.6) continue;
        const spread = 11.64 * (1 + 0.17 * noise(seed + 17)) * Math.min(1, 0.36 + gap * 0.069);
        deep.put(
          x,
          y,
          z,
          spread,
          spread * (0.65 + 0.42 * noise(seed + 27)),
          spread * 0.91,
          seed * 0.77,
          0.2,
          0.3,
        );
        deep.mesh.setColorAt(
          inside++,
          tint
            .setHex(noise(seed + 53) < 0.5 ? 0x904149 : 0xaa5656)
            .multiplyScalar(0.82 + 0.36 * noise(seed + 21)),
        );
      }
  }
  deep.end();
  // A softly undulating connective bed below the open cells, cut back
  // from the mouths of their capillaries.
  const lining = sheet(56, 110);
  for (let i = 0; i <= lining.rows; i++) {
    const a = (i / lining.rows) * pi;
    for (let j = 0; j <= lining.columns; j++) {
      const t = (j / lining.columns) * 2 * pi;
      const k = i * (lining.columns + 1) + j;
      const x = sin(a) * cos(t) * 117,
        y = sin(a) * sin(t) * 96;
      const r = 1 + 0.028 * sin(0.184 * x) * cos(y * 0.21) + 0.02 * cos(x * 0.33 + y * 0.14);
      const depth = cos(a) > 0 ? 18 : 46;
      const low = 0.64 + 0.18 * noise(k);
      lining.points.setXYZ(k, r * x, r * y, -32 + depth * r * cos(a) + 2 * cos(0.1 * x) * sin(0.18 * y));
      lining.color.setXYZ(k, low, low * 0.8, low * 0.79);
    }
  }
  lining.finish();
  s.add("islet", new T.Mesh(lining.g, tissue(0x984951, "mucosa", 0.59, 2.9, 0.26)));
  return deep.mesh.material as T.Material;
}
export function isletBed(s: Section) {
  const start = s.group.children.length;
  const branches = isletBranches();
  const wall = tissue(0xbe3534, "mucosa", 0.31, 1.5, 0.038),
    lip = tissue(0xb54a46, "vessel", 0.31, 3, 0.09);
  branches.forEach((b, i) => vessel(s, b, i, wall, lip));
  const support = pericytes(s, branches);
  const background = neighbours(s, branches);
  const paths = isletPaths.map((indices) => {
    const route = indices.map((i) => branches[i]);
    const length = route.reduce((n, b) => n + b.length, 0);
    return (t: number) => {
      let d = t * length;
      for (const b of route) {
        if (d <= b.length) return frame(b.path, d / b.length);
        d -= b.length;
      }
      return frame(route.at(-1)!.path, 1);
    };
  });
  const blood = scatter(s, "blood", disc(11), tissue(0xc62734, "fluid", 0.3, 1.42, 0.023), 132);
  const shells = s.group.children.slice(start);
  return (show: boolean, time: number, target: string) => {
    support.emissive.setHex(target === "pericytes" ? 0xf390be : 0);
    for (const shell of shells) shell.visible = show;
    if (!show) return;
    // Repeated translucent layers otherwise add up to an opaque mass.
    if (target && target !== "islet") background.opacity = 0.025;
    for (const [route, at] of paths.entries()) {
      for (let i = 0; i < 13; i++) {
        const t = (time + (i + 0.58 * noise(i * 91 + route) + route * 0.34) / 13) % 1;
        const { p, up, side } = at(t);
        const radius = (2.32 + 0.57 * noise(i + route * 47)) * smooth(0, 0.024, Math.min(t, 1 - t));
        p.addScaledVector(up, -0.68).addScaledVector(side, 1.08 * sin(29 * t + 92 * i + route));
        blood.put(
          p.x,
          p.y,
          p.z,
          radius,
          radius * 0.97,
          radius,
          Math.atan2(-side.x, side.y),
          1.15 + 0.84 * sin(i + 18 * t),
        );
      }
    }
    blood.end();
  };
}
