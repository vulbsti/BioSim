import * as T from "three";
import { type Section, scatter, spot } from "./cells";
import { sheet, tissue, v3, pi, noise, cos, sin, smooth } from "./tissue";
import type { Inside, Surface } from "./clearance";
import { columns } from "./ciliaryStroke";
import { airwayRow } from "./airwayRow";

// A section through a staggered row of cell bodies. The top of a
// ciliated cell follows its own root site. Its neighbours share the
// boundary and widen or narrow as the section passes the nucleus.
export function ciliatedWall(s: Section, point: Surface) {
  const p = v3();
  function layer(capacity: number, lit: boolean) {
    const skin = tissue(lit ? 0xffbf81 : 0xf69885, "edge", 0.44, 1.85, 0.067);
    const panels = Array.from({ length: capacity }, () => {
      const grid = sheet(26, 46);
      const mesh = s.add("lining", new T.Mesh(grid.g, skin));
      return { grid, mesh };
    });
    const body = tissue(lit ? 0x974059 : 0x7e3451, "vessel", 0.48, 3.1, 0.075);
    const nuclei = scatter(s, "lining", new T.SphereGeometry(1, 24, 14), body, capacity);
    const dense = spot(0x421937, 0.025);
    const dots = scatter(s, "lining", new T.SphereGeometry(1, 9, 7), dense, capacity * 6);
    const energy = spot(lit ? 0xe87b26 : 0xb85b35, 0.096);
    const cluster = scatter(s, "lining", new T.SphereGeometry(1, 10, 7), energy, capacity * 12);
    const cap = spot(lit ? 0xffd181 : 0xc77953, 0.045);
    const roots = scatter(s, "lining", new T.SphereGeometry(1, 8, 5), cap, capacity * 10);
    const paints = [skin, body, dense, energy, cap];
    let next = 0;
    function build(
      i: number,
      lo: number,
      hi: number,
      centre: number,
      a: number,
      front: number,
      r: Inside,
      tuft: boolean,
    ) {
      const { grid, mesh } = panels[next++];
      mesh.visible = true;
      mesh.userData.column = i;
      const span = hi - lo,
        depth = 2.24 + 1.08 * noise(i + 301);
      const reach = 4.44 + 0.27 * cos(i * 2);
      const basis = pi * 0.5 + a;
      const uv = grid.g.getAttribute("uv");
      // Both cells evaluate their shared seam at the same phase.
      function seam(j: number, t: number) {
        return 0.0011 * sin(j * 31 + t * 8) * sin(pi * t);
      }
      for (let x = 0, k = 0; x <= grid.rows; x++) {
        const f = x / grid.rows,
          bulge = sin(pi * f),
          border = smooth(0, 0.3, bulge);
        for (let y = 0; y <= grid.columns; y++, k++) {
          const cap = Math.max(0, 1 - y / 7);
          const t = Math.max(0, (y - 7) / (grid.columns - 7));
          const u = lo + span * f + seam(i, t) * (1 - f) + seam(i + 1, t) * f;
          const h = t * (4.38 + (reach - 4.38) * bulge);
          const radius = r(u, front);
          const lump =
            0.43 * bulge * smooth(0, 0.06, t) * (0.78 + 0.22 * cos(9 * t + 31 * i)) +
            0.06 * bulge * sin(38 * f + i) * sin(pi * t);
          point(u, front - lump / radius + cap * 0.065, radius + h - 0.065 * sin(pi * cap * 0.81) * bulge, p);
          grid.points.setXYZ(k, p.x, p.y, p.z);
          uv.setXY(k, u * columns, t);
          const rim = 0.35 + 0.66 * border;
          const tone =
            rim *
            (0.85 + 0.19 * noise(i + 31) + 0.05 * cos(22 * t + 2 * f)) *
            (1 - 0.24 * t) *
            (0.76 + 0.24 * bulge);
          const band = 0.23 * Math.exp(-Math.pow((t - 0.062) * 35, 2));
          grid.color.setXYZ(
            k,
            tone + band,
            tone * (0.79 + 0.21 * bulge + 0.13 * t) + band,
            tone * (0.89 + 0.29 * t) + band * 0.8,
          );
        }
      }
      uv.needsUpdate = true;
      grid.finish();
      const set = (u: number, h: number, z: number) => {
        const rad = r(u, front);
        point(u, front - z / rad, rad + h, p);
      };
      const u = lo + 0.5 * span + seam(i, depth / reach);
      const long = 0.63 + 0.22 * noise(i + 13);
      const wide = Math.min(0.56, span * 32);
      set(u, depth, 0.42);
      nuclei.put(p.x, p.y, p.z, wide, long, 0.216, 0, basis, 0.13 * sin(i * 8));
      for (let n = 0; n < 6; n++) {
        const angle = n * 2.4 + i * 1.1;
        const scale = n === 0 ? 0.09 + 0.04 * noise(3 * i) : 0.023 + 0.038 * noise(n + i * 31);
        const d = 0.23 + 0.49 * noise(i + 6 * n);
        set(
          u + (d * wide * cos(angle)) / 111,
          depth + d * long * sin(angle),
          0.41 + 0.215 * Math.sqrt(1 - d * d),
        );
        dots.put(p.x, p.y, p.z, scale, scale * 1.17, scale * 0.78, 0, basis);
      }
      if (!tuft) return;
      const count = 8 + Math.floor(5 * noise(i + 901));
      for (let j = 0; j < count; j++) {
        const key = i * 511 + j;
        const x = 0.13 + 0.74 * ((0.618 * j + noise(i * 91)) % 1);
        const h = 0.44 + 0.87 * noise(key + 101) + 0.34 * noise(i + 621) * x;
        set(lo + span * x, h, (0.43 + 0.09 * noise(key + 19)) * sin(pi * x));
        cluster.put(
          p.x,
          p.y,
          p.z,
          0.041 + 0.041 * noise(key + 7),
          0.113 + 0.16 * noise(key + 5),
          0.067,
          0,
          basis,
          2.65 * (noise(key) - 0.5),
        );
      }
      for (let j = 0; j < 10; j++) {
        const x = (j - 4.5) / 9;
        set(centre + x * 0.008, 0.115, 0.3 + 0.08 * cos(pi * x));
        roots.put(p.x, p.y, p.z, 0.034, 0.11, 0.043, 0, basis, 0.13 * cos(i + 3 * j));
      }
    }
    function finish() {
      for (let n = next; n < capacity; n++) panels[n].mesh.visible = false;
      next = 0;
      for (const g of [nuclei, dots, cluster, roots]) g.end();
    }
    function opacity(alpha: number) {
      for (const m of paints) {
        if (m.transparent !== alpha < 1) m.needsUpdate = true;
        m.transparent = alpha < 1;
        m.opacity = alpha;
        m.depthWrite = true;
      }
    }
    return { build, finish, opacity };
  }
  const wall = layer(26, false),
    chosen = layer(1, true);
  let row: ReturnType<typeof airwayRow>,
    centres: number[] = [];
  function build(id: number, a: number, r: Inside, selected: number) {
    row = airwayRow(id);
    centres = Array.from({ length: columns }, (_, i) => row.byColumn.get(i)?.u ?? (i + 0.5) / columns);
    for (let i = 0; i < columns; i++) {
      const lo = Math.max(row.low, i ? (centres[i - 1] + centres[i]) / 2 : 0);
      const hi = Math.min(row.high, i + 1 < columns ? (centres[i] + centres[i + 1]) / 2 : 1);
      if (hi - lo < 0.0001) continue;
      (i === selected ? chosen : wall).build(i, lo, hi, centres[i], a, row.front, r, row.byColumn.has(i));
    }
    wall.finish();
    chosen.finish();
  }
  function pick(u: number) {
    let i = 0;
    for (let j = 1; j < columns; j++) if (Math.abs(u - centres[j]) < Math.abs(u - centres[i])) i = j;
    return row.byColumn.get(i);
  }
  return {
    build,
    pick,
    focus: (selected: number, dim: boolean) => {
      wall.opacity(selected ? 0.29 : dim ? 0.76 : 1);
      chosen.opacity(1);
    },
  };
}
