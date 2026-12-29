import * as T from "three";
import { scatter, disc, type Section } from "./cells";
import { sheet, tissue, v3, noise, sin, cos, pi, smooth } from "./tissue";
import { openings, centralRadius, tractAt, type Flow } from "./lobularPaths";

// Cross-section of the portal area. The lumen descends behind the
// surface. Thin venous wall, muscular artery, cuboidal duct lining.
export function portalTracts(s: Section, paths: Flow[]) {
  const roles = ["portal", "artery", "bile", "central"] as const;
  const bank = scatter(
    s,
    "tissue",
    new T.SphereGeometry(1, 22, 16),
    tissue(0x742e31, "vessel", 0.43, 1.8),
    6,
  );
  const pools: { material: T.MeshStandardMaterial; index: number }[] = [];
  const drains: { role: (typeof roles)[number]; p: T.Vector3; r: number }[] = [];
  for (const role of roles) {
    const central = role === "central",
      duct = role === "bile",
      artery = role === "artery";
    const r = central ? centralRadius : duct ? 1.72 : artery ? 1.48 : 3.92;
    const outer = duct ? 1.98 : artery ? 1.28 : 0.75;
    const ring = tissue(
      central ? 0x955f7c : duct ? 0xe4b674 : artery ? 0xdc483f : 0xb66b72,
      "edge",
      0.34,
      2,
      0.096,
    );
    const nuclei = scatter(
      s,
      role,
      new T.SphereGeometry(1, 22, 16),
      tissue(duct ? 0x89442e : 0x662542, "vessel", 0.35, 2),
      192,
    );
    const lining = scatter(
      s,
      role,
      new T.SphereGeometry(1, 22, 16),
      tissue(duct ? 0xf1bb79 : artery ? 0xe85746 : central ? 0xbf808d : 0xcb8592, "vessel", 0.44, 2.5, 0.023),
      192,
    );
    const plasma = tissue(
      duct ? 0x8d9f1e : artery ? 0x8f1012 : central ? 0x2e0a19 : 0x421122,
      "fluid",
      0.68,
      2,
      0.028,
    );
    if (!duct) pools.push({ material: plasma, index: central ? 2 : artery ? 1 : 0 });
    const lake = scatter(s, role, new T.SphereGeometry(1, 22, 16), plasma, 6);
    for (let j = 0; j < (central ? 1 : 6); j++) {
      const p = role === "central" ? v3() : openings(j)[role];
      if (role === "portal") {
        const conn = tractAt(j, 50, -1.1, -6.87);
        bank.put(conn.x, conn.y, conn.z, 7.8, 11.92, 2.28, Math.atan2(conn.y, conn.x));
      }
      // Open the cut edge where each channel passes through. Keep the
      // far side of the inlet intact and open one notch into the bile duct.
      const joins = paths
        .filter((f) =>
          central
            ? f.role === "portal" && f.curve.points.at(-1)!.length() < centralRadius + 4.1
            : f.source === j && f.role === role && f.canal === undefined,
        )
        .flatMap((f) => f.curve.getSpacedPoints(17).map((q) => ({ q, width: f.width })));
      function dip(x: number, y: number) {
        let depth = 0;
        for (const { q, width } of joins) {
          const d = Math.hypot(x - q.x, y - q.y) / (duct ? width * 1.6 : width);
          if (d > 1.92) continue;
          depth = Math.max(depth, (duct ? 1.44 : 2.15 - q.z) * smooth(1.92, 1.09, d));
        }
        return depth;
      }
      const wall = sheet(16, central ? 105 : duct ? 42 : 72);
      const point = (a: number, h: number, e: number) => {
        const b = a + 0.029 * sin(6 * a + 2 * j);
        const k =
          h *
          (1 +
            0.074 * sin(3 * a + 1.2 * j) +
            0.035 * cos(5 * a + 1.12 * j + 0.23 * e) +
            0.014 * sin(12 * a + 3.42 * j));
        return v3(p.x + k * cos(b), p.y + k * sin(b), e + 0.15 * sin(3 * a + j));
      };
      for (let y = 0; y <= wall.rows; y++) {
        const t = y / wall.rows,
          lip = pi * Math.min(1, Math.max(0, (t - 0.33) / 0.52));
        const h = r + 0.5 * outer * (1 - cos(lip)) + 0.12 * cos(7 * t);
        const e = 1.19 + 0.49 * sin(lip) - Math.max(0.33 - t, 0) * 23 - Math.max(t - 0.85, 0) * 28;
        for (let x = 0; x <= wall.columns; x++) {
          const a = (2 * pi * x) / wall.columns,
            k = y * (wall.columns + 1) + x;
          const q = point(a, h + 0.044 * sin(22 * a + lip), e);
          const bright =
            0.45 + 0.56 * Math.min(1, Math.max(0, 0.61 + 0.23 * e)) + 0.083 * sin(13 * a + 3 * t);
          q.z -= dip(q.x, q.y) * smooth(-4, 1.1, q.z);
          wall.points.setXYZ(k, q.x, q.y, q.z);
          wall.color.setXYZ(k, bright, bright, bright);
        }
      }
      wall.finish();
      s.add(role, new T.Mesh(wall.g, ring));
      lake.put(p.x, p.y, -4.34, r + 1.22, r + 1.22, 1.45);
      const count = central ? 31 : duct ? 13 : artery ? 17 : 21;
      for (let x = 0; x < count; x++) {
        const a = (pi * 2 * (x + noise(31 * j + x) * 0.15)) / count;
        const e = 1.43 + 0.11 * sin(j * 3 + x);
        const q = point(a, r + 0.44 * outer, e);
        if (dip(q.x, q.y) > 0.38) continue;
        const l = ((r + 0.44 * outer) * pi) / count;
        lining.put(q.x, q.y, q.z, 0.56 * outer, l * 1.25, duct ? 0.86 : 0.36, a);
        const n = point(a, r + 0.55 * outer, e + (duct ? 0.72 : 0.29));
        nuclei.put(n.x, n.y, n.z, duct ? 0.32 : 0.13, duct ? 0.36 : l * 0.42, duct ? 0.25 : 0.13, a);
      }
      if (!duct) drains.push({ role, p, r });
    }
    if (duct) {
      // Preserve the cut face when viewing a highlighted duct through translucent tissue.
      lining.mesh.renderOrder = 3;
      nuclei.mesh.renderOrder = 4;
    }
    lake.end();
    lining.end();
    nuclei.end();
  }
  bank.end();
  const reds = Array.from(new Set(drains.map((d) => d.role))).map((role) => ({
    role,
    batch: scatter(
      s,
      role,
      disc(26),
      tissue(role === "artery" ? 0xf5342a : 0xc52032, "vessel", 0.29, 2, 0.022),
      120,
    ),
  }));
  return (clock: number, levels: T.Vector3, dye: T.Color, tracked?: T.Vector3, meal = false) => {
    for (const { material, index } of pools) {
      material.emissive.copy(dye).multiplyScalar(levels.getComponent(index) * (meal ? 0.39 : 0.256));
    }
    for (const { role, batch } of reds) {
      const out = role === "central";
      for (const { role: id, p, r } of drains)
        if (id === role) {
          for (let i = 0; i < (out ? 29 : role === "artery" ? 3 : 10); i++) {
            const u = (((clock * 0.44 + noise(13 * i + p.x)) % 1) + 1) % 1;
            const a = 2 * pi * noise(i * 3.4 + p.y) + 0.44 * sin(3 * u + i);
            const dist =
              (r - 0.82) * Math.sqrt(noise(i * 33 + p.x + 17)) * (out ? 1.2 - 0.51 * u : 0.55 + 0.41 * u);
            const z = out ? 0.74 - 3.12 * u : -2.13 + 2.87 * u;
            let sc = (0.49 + 0.13 * noise(i + 12)) * Math.min(1, 6 * u, 5 * (1 - u));
            const x = p.x + cos(a) * dist,
              y = p.y + sin(a) * dist;
            if (tracked) {
              sc = Math.min(sc, Math.hypot(x - tracked.x, y - tracked.y) - 0.74);
              if (sc <= 0) continue;
            }
            batch.put(x, y, z, sc, sc, sc, a, 1.61 + 0.51 * sin(i + u * 6), 0.34 * cos(4 * u - i));
          }
        }
      batch.end();
    }
  };
}
