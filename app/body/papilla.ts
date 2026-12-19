import * as T from "three";
import { type Section, scatter, cell, smallBall } from "./cells";
import { sheet, tissue, noise, pi, sin, cos, smooth, v3 } from "./tissue";

// A cut turns about the axis of the taste pore. Both exposed edges share
// the radial profile of the wall at every opening.
export function papilla(s: Section) {
  const outline = [
    [3.85, 25.6],
    [4.7, 28.4],
    [10.8, 28.1],
    [23.1, 24.65],
    [36, 19.48],
    [44.21, 12.31],
    [50.8, 2.4],
    [52, -14],
    [51.2, -26],
    [46, -28.96],
    [31.8, -27.96],
    [18.43, -26.81],
    [15.3, -23],
    [20.41, -13.84],
    [21.8, -4.16],
    [20.29, 5.69],
    [16.3, 14.6],
    [10.7, 20.1],
    [5.2, 23.16],
  ];
  const section = new T.CatmullRomCurve3(
    outline.map(([x, y]) => v3(x, y, 0)),
    true,
  ).getPoints(122);
  const wall = sheet(122, 116),
    mat = tissue(0xc77775, "mucosa", 0.29, 1.35, 0.084);
  s.add("pore", new T.Mesh(wall.g, mat));
  const shape = new T.Shape(section.slice(0, -1).map((p) => new T.Vector2(p.x, p.y)));
  const edge = new T.ShapeGeometry(shape);
  const cutPaint = tissue(0xa64f59, "vessel", 0.46, 1.1, 0.085);
  const sides = [-1, 1].map((side) => {
    const group = new T.Group();
    s.group.add(group);
    s.add("pore", new T.Mesh(edge, cutPaint), group);
    // The epithelium around the bud is layered. Cells flatten near the pore.
    const lower = tissue(0xbe7178, "vessel", 0.48, 1.2, 0.053);
    const upper = tissue(0xe29080, "vessel", 0.37, 1.05, 0.068);
    const basal = scatter(s, "pore", cell(7), lower, 100);
    const flat = scatter(s, "pore", cell(11), upper, 100);
    const centers = scatter(s, "pore", smallBall(), tissue(0x873f55, "vessel", 0.41, 1.27, 0.063), 200);
    group.add(basal.mesh, flat.mesh, centers.mesh);
    for (let row = 0; row < 11; row++) {
      const y = -23.89 + 5.05 * row;
      const xlist: number[] = [];
      for (let i = 1; i < section.length; i++) {
        const a = section[i - 1],
          b = section[i];
        if (a.y > y !== b.y > y) xlist.push(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y));
      }
      if (xlist.length !== 2) continue;
      const lo = Math.min(...xlist),
        hi = Math.max(...xlist);
      const n = Math.max(1, Math.round((hi - lo) / (row > 7 ? 9 : 6.86)));
      const step = (hi - lo) / n;
      for (let j = 0; j < n; j++) {
        const seed = row * 33 + j + side * 0.21;
        const offset = noise(seed + 1) - 0.5;
        const x = lo + (j + 0.5) * step,
          h = y + offset * 1.8;
        const w = step * (0.465 + 0.052 * noise(seed));
        const a = 2.48 + noise(seed + 0.75) * 0.52;
        (row > 7 ? flat : basal).put(x, h, 0.23 * side, w, a, 0.92, 0.24 * offset, 0, side > 0 ? 0 : pi);
        if (row < 10)
          centers.put(x + offset, h + 0.31 * offset, side * 0.69, w * 0.41, a * 0.37, 0.36, offset * 0.83);
      }
    }
    flat.end();
    basal.end();
    centers.end();
    return { side, group };
  });
  let before = -1;
  return (open: number) => {
    if (Math.abs(open - before) < 0.0001) return;
    before = open;
    const arc = 1.727 * open;
    for (const { side, group } of sides) {
      group.rotation.y = side * arc - pi * 0.5;
      group.visible = open > 0.002;
    }
    for (let i = 0; i <= wall.rows; i++)
      for (let j = 0; j <= wall.columns; j++) {
        const k = i * (wall.columns + 1) + j;
        const a = arc + ((2 * pi - 2 * arc) * j) / wall.columns;
        const q = section[i];
        const lift = Math.min(1, q.x * 0.072) * smooth(0, 4, Math.min(j, wall.columns - j));
        const wave = lift * (0.43 * sin(9 * a + q.y * 0.21) + 0.25 * sin(21 * a + 0.16 * q.x));
        const r = q.x + wave;
        wall.points.setXYZ(k, r * sin(a), q.y + 0.3 * wave, r * cos(a));
        const shade = 0.71 + 0.25 * smooth(-24, 27, q.y) + 0.06 * sin(q.y * 0.43 + 5 * a);
        wall.color.setXYZ(k, shade, shade * (0.94 + 0.053 * cos(q.y * 0.55)), shade * 0.98);
      }
    wall.finish();
  };
}
