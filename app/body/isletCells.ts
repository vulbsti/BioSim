import { sectionSurface, nuclearEnvelope } from "./cellSection";
import * as T from "three";
import { noise, sin, cos, diorama, tissue } from "./tissue";
import { scatter } from "./cells";
import { isletPoint, insideCell, type IsletCell } from "./isletSection";

type Scene = ReturnType<typeof diorama>;

export function buildCells(s: Scene, cells: IsletCell[]) {
  const allBetas = new Set<T.Material>();
  const byCell = new Map<string, Set<T.Material>>();
  const paints = new Map<string, T.MeshStandardMaterial>();
  const nucleus = nuclearEnvelope(),
    ball = new T.SphereGeometry(1, 7, 5);
  const outer = tissue(0x934754, "mucosa", 0.51, 1.5, 0.1);
  const outerNuclei = scatter(s, "islet", nucleus, tissue(0x642f52, "muscle", 0.38, 12, 0.038), cells.length);
  for (const c of cells) {
    const { seed, id, side } = c;
    const u = c.x + 1.3 * sin(seed * 0.3),
      v = c.d + 1.7 * cos(seed * 0.63) + 0.65;
    const p = isletPoint(u, side, v);
    if (!c.contact) {
      s.add(id, new T.Mesh(sectionSurface(c, isletPoint), outer));
      outerNuclei.put(u, p.y, p.z - 1.51, 3.7, 4.4, 2.9, seed);
      continue;
    }
    const paint = tissue(0xcd806f, "mucosa", 0.44, 1.1, 0.12);
    const mNucleus = tissue(0x87476b, "muscle", 0.35, 12, 0.052);
    const mGranule = tissue(0xf6ffff, "fluid", 0.27, 3, 0.02);
    const mOrgan = tissue(0xffffff, "vessel", 0.41, 2.6, 0.028);
    const owned = new Set([paint, mNucleus, mOrgan]);
    for (const m of owned) allBetas.add(m);
    byCell.set(id, new Set([...owned, mGranule]));
    paints.set(id, paint);
    s.add(id, new T.Mesh(sectionSurface(c, isletPoint), paint));
    const n = s.add(id, new T.Mesh(nucleus, mNucleus));
    const size = 4.31 + 0.61 * noise(seed + 55);
    n.position.copy(p);
    n.scale.set(size * 0.91, size, size * 0.65);
    n.rotation.z = seed;
    const detail = scatter(s, id, ball, mOrgan, 165);
    const packets = scatter(s, "granules", ball, mGranule, 142);
    packets.mesh.userData.cell = id;
    let index = 0,
      particles = 0;
    const tint = new T.Color();
    // Nucleoli and flecks of denser chromatin just within the envelope.
    for (let i = 0; i < 35; i++) {
      const a = i * 2.39996 + seed,
        r = i < 2 ? 0.4 : 0.5 + 0.4 * noise(seed + i * 14);
      const z = Math.sqrt(1 - r * r) * size * 0.66;
      const width = i < 2 ? 0.87 : 0.13 + 0.34 * noise(i * 7 + seed);
      detail.put(
        u + size * 0.88 * r * cos(a),
        p.y + size * r * sin(a),
        p.z + z,
        width,
        width * 0.8,
        width * 0.54,
        a,
      );
      detail.mesh.setColorAt(index++, tint.setHex(i < 2 ? 0x502540 : 0x562744));
    }
    // Nested rough ER profiles stop clear of the nucleus and the
    // plasma membrane. Their asymmetry varies across the section.
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 12; i++) {
        const a = (i - 5.5) * 0.185 + 0.85 * sin(seed),
          r = size + 0.98 + j * 0.68 + 0.18 * cos(i * 0.82 + seed);
        const x = u + r * sin(a),
          d = v + r * cos(a);
        if (insideCell(c, x, d) < 1.4) continue;
        const q = isletPoint(x, side, d);
        detail.put(x, q.y, q.z + 0.09, 0.99, 0.18, 0.21, -side * a);
        detail.mesh.setColorAt(index++, tint.setHex(j === 0 ? 0x733953 : 0x9e4851));
      }
    }
    const occupied: T.Vector2[] = [];
    for (let j = 0; j < 280 && particles < 136; j++) {
      const a = j * 2.39996 + seed,
        r = 5.6 + 9.51 * noise(seed * 17 + j * 53);
      const x = u + r * cos(a),
        d = v + r * sin(a);
      if (insideCell(c, x, d) < 1.43) continue;
      if (Math.abs(Math.atan2(x - u, d - v) - 0.85 * sin(seed)) < 1.14 && r < size + 3.5) continue;
      const test = new T.Vector2(x, d);
      if (occupied.some((old) => old.distanceToSquared(test) < 2.22)) continue;
      occupied.push(test);
      const q = isletPoint(x, side, d);
      if (j % 5 === 0) {
        detail.put(q.x, q.y, q.z + 0.21, 1.14, 0.36, 0.36, a);
        detail.mesh.setColorAt(index++, tint.setHex(0xb14f34));
        continue;
      }
      const rad = 0.4 + 0.22 * noise(seed - j * 91);
      packets.put(q.x, q.y, q.z + 0.11, rad, rad, rad * 0.73);
      packets.mesh.setColorAt(particles++, tint.setHex(0x94bdb0));
      packets.put(q.x, q.y, q.z + rad * 0.73, rad * 0.64, rad * 0.64, rad * 0.38);
      packets.mesh.setColorAt(particles++, tint.setHex(0x2a7773));
    }
    detail.end();
    packets.end();
  }
  outerNuclei.end();
  return { allBetas, byCell, paints };
}
