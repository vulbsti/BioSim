import * as T from "three";
import { sheet, tissue, v3, pi, sin, cos, smooth, bump } from "./tissue";
import type { Section } from "./cells";

type Grid = ReturnType<typeof sheet>;

// Close the side which faces the viewer in the cutaway. The upper
// wall is a reflected continuation of the one-sided nose cast.
export function farPharynx(s: Section, root: T.Group, top: Grid, shift: T.Vector3) {
  const g = sheet(top.rows, top.columns + 20);
  const mesh = s.add("throat", new T.Mesh(g.g, tissue(0xc97468, "mucosa", 0.36, 1.1, 0.14)), root);
  mesh.visible = false;
  const p = v3();
  for (let i = 0; i <= g.rows; i++) {
    const u = i / g.rows,
      base = i * (top.columns + 1);
    for (let j = 0; j <= g.columns; j++) {
      const v = Math.min(top.columns, Math.max(0, j - 10));
      const blend = Math.min(1, j / 10, (g.columns - j) / 10);
      const k = i * (g.columns + 1) + j,
        n = base + v;
      p.fromBufferAttribute(top.points, n).add(shift);
      const lip = sin(pi * blend) * (v ? -1 : 1);
      p.y -= lip * 1.1 * (1 - smooth(0.04, 0.43, u));
      p.z += lip * 1.11 * smooth(0.04, 0.43, u);
      p.x += (shift.x - p.x) * 2 * blend;
      g.points.setXYZ(k, p.x, p.y, p.z);
      g.color.setXYZ(k, top.color.getX(n), top.color.getY(n), top.color.getZ(n));
    }
  }
  g.finish();
  return { g, mesh };
}

// Fork the last tracheal ring. Its two halves share front, back and
// the rounded central ridge (carina). Distal cuffs point towards the
// centres of the atlas main bronchi FJ2450 and FJ2539.
export function mainFork(s: Section, root: T.Group) {
  const branches = [-1, 1].map((side) => {
    const panel = sheet(74, 44);
    const m = s.add(
      side > 0 ? "left-main" : "right-main",
      new T.Mesh(panel.g, tissue(0xe17d6f, "mucosa", 0.33, 2, 0.088)),
      root,
    );
    m.visible = false;
    return { m, panel, side };
  });
  let built = false;
  return (inside: boolean, ring: Grid) => {
    for (const { m } of branches) m.visible = inside;
    if (!inside || built) return;
    const start = v3();
    for (const { panel: g, side } of branches) {
      const angle = side > 0 ? 0.805 : 0.575;
      for (let j = 0; j <= g.columns; j++) {
        const a = (2 * pi * j) / g.columns,
          outer = j <= g.columns / 2;
        const x = sin(a),
          z = cos(a);
        const col = (11 + (side > 0 ? -j : j) + 44) % 44;
        start.fromBufferAttribute(ring.points, outer ? col : j < 33 ? 33 : 11);
        for (let i = 0; i <= g.rows; i++) {
          const u = i / g.rows,
            down = (13 * i) / 25;
          const joint = smooth(0, 25, i);
          const reach = Math.max(0, down - 13);
          const r =
            (side > 0 ? 5.95 : 6.36) +
            (0.22 * cos(1.26 * down) + 0.105 * sin(4 * a + 0.82 * down)) * smooth(0, 12, down);
          const k = i * (g.columns + 1) + j;
          let cx = side * (r + reach * sin(angle) + r * x * (1 - (1 - cos(angle)) * smooth(0, 10, reach)));
          let cy = 1364 - reach * cos(angle) + sin(angle) * r * x * smooth(0, 10, reach);
          let cz = -15.32 - 0.21 * reach + r * z;
          if (i < 25) {
            if (outer) {
              const along = i / 25;
              cx = start.x + (side * r * (1 + x) - start.x) * joint;
              cy = start.y + (1364 - start.y) * along;
              cz = start.z + (-15.32 + r * z - start.z) * joint;
            } else {
              // Fold the middle of each half smoothly around a common ridge.
              const t = 1 - i / 25;
              const front = ring.points.getZ(11),
                back = ring.points.getZ(33);
              const ridge = back + (front - back) * (0.5 + 0.5 * z);
              cx = side * r * (1 + x) * joint;
              cy = 1364 + t * (13 * Math.pow(z, 4) - 1.8 * x);
              cz = ridge + (-15.32 + r * z - ridge) * joint;
            }
          }
          g.points.setXYZ(k, cx, cy, cz);
          const shade =
            0.74 +
            0.12 * sin(a * 3 + u * 15) ** 2 +
            0.094 * cos(1.26 * down) +
            0.16 * (1 - smooth(0, 9, down));
          g.color.setXYZ(k, shade, shade * 0.97, shade * 0.94);
        }
      }
      g.finish();
      const normals = g.g.getAttribute("normal");
      const n = v3(),
        other = v3();
      for (let i = 0; i <= g.rows; i++) {
        const first = i * (g.columns + 1),
          last = first + g.columns;
        n.fromBufferAttribute(normals, first).add(other.fromBufferAttribute(normals, last)).normalize();
        normals.setXYZ(first, n.x, n.y, n.z);
        normals.setXYZ(last, n.x, n.y, n.z);
      }
    }
    // Share the tangent plane along the central ridge. The two panels
    // have opposite winding, so orient the normals before averaging.
    const [a, b] = branches.map(({ panel }) => panel.g.getAttribute("normal"));
    const n = v3(),
      v = v3();
    for (let j = 22; j <= 44; j++) {
      n.fromBufferAttribute(a, j).sub(v.fromBufferAttribute(b, j)).normalize();
      a.setXYZ(j, n.x, n.y, n.z);
      b.setXYZ(j, -n.x, -n.y, -n.z);
    }
    built = true;
  };
}

// Continue the whole circumference down from the posterior throat.
// Build the two prominences and the vestibular folds in this same
// surface so the edges stay attached on a trip past the epiglottis.
export function vestibule(s: Section, root: T.Group, top: Grid, shift: T.Vector3) {
  const mirror = farPharynx(s, root, top, shift);
  const count = top.columns + mirror.g.columns;
  const upperRing = v3(),
    cuff = v3(),
    next = v3();
  function edge(g: Grid, j: number, p: T.Vector3) {
    const a = Math.min(g.columns - 1, Math.floor(j)),
      n = g.rows * (g.columns + 1) + a;
    return p.fromBufferAttribute(g.points, n).lerp(next.fromBufferAttribute(g.points, n + 1), j - a);
  }
  // Include every vertex on both boundaries. The lower ring begins
  // at the subject's left, the upper ring near the front midline.
  const start = 5 / count + 0.25;
  const at = (u: number) => (u + 1) % 1;
  const samples = new Set(Array.from({ length: count * 2 }, (_, j) => j / (count * 2)));
  for (let j = 0; j < 44; j++) samples.add(at(j / 44 - start));
  const knots = [...samples].sort((a, b) => a - b).filter((v, j, a) => !j || v - a[j - 1] > 0.000001);
  knots.push(1);
  const panels = [0, 1].map((k) => {
    const g = sheet(54, knots.length - 1);
    const mesh = s.add(
      k ? "throat" : "vestibule",
      new T.Mesh(g.g, tissue(0xe38678, "mucosa", 0.316, 1.7, 0.105)),
      root,
    );
    mesh.visible = false;
    return { g, mesh, k };
  });
  let built = false;
  return (inside: boolean, ring: Grid) => {
    mirror.mesh.visible = inside;
    for (const { mesh } of panels) mesh.visible = inside;
    if (!inside || built) return;
    for (const [j, q] of knots.entries()) {
      const a = at(q + start),
        theta = a * 2 * pi,
        w = cos(theta),
        v = sin(theta);
      const as = at(q) * count;
      if (as <= top.columns) edge(top, as, upperRing).add(shift);
      else edge(mirror.g, count - as, upperRing);
      edge(ring, a * ring.columns, cuff);
      const hill = bump((Math.abs(w) - 0.46) / 0.29) * smooth(0.4, 0.8, -v);
      for (const { g, k } of panels) {
        for (let i = 0; i <= g.rows; i++) {
          const t = (k + i / g.rows) / 2;
          const r = t * (upperRing.y - cuff.y);
          const cuffIn = smooth(0, 2.6, r);
          const widen = smooth(0.18, 1, t);
          const bulge = hill * bump((r - 5.05 - 0.46 * w) / 3.5) * cuffIn;
          const fold = bump((r - 1.97) / 1.83) * cuffIn * (1 - 0.57 * v * v);
          const depth = sin(pi * t);
          const width = 6.79 - 2.42 * fold - 0.84 * bulge + 0.36 * sin(4 * theta + r * 0.31);
          const height = 7.12 + 0.28 * cos(theta * 3) - 0.74 * fold;
          const xMid = -0.6 + width * w;
          const zMid = 5.8 + height * v + 2.26 * bulge - 0.55 * fold;
          const x = cuff.x + (xMid - cuff.x) * cuffIn;
          const z = cuff.z + (zMid - cuff.z) * cuffIn;
          const y = cuff.y + r + 0.7 * bulge;
          const id = i * (g.columns + 1) + j;
          g.points.setXYZ(
            id,
            x + (upperRing.x - x) * widen,
            y,
            z + (upperRing.z - z) * widen + 2.71 * smooth(0.42, 0.96, v) * depth,
          );
          const shade =
            0.7 + 0.19 * bulge + 0.08 * fold + 0.037 * depth * sin(r * 0.86 + 3 * v) - 0.28 * widen;
          g.color.setXYZ(id, shade, shade * 0.93, shade * 0.94);
        }
        if (j === g.columns) g.finish();
      }
    }
    built = true;
  };
}
