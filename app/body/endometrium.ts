import * as T from "three";
import { type Section, scatter, smallBall } from "./cells";
import { sheet, noise, tissue, sin, cos, pi, smooth, v3 } from "./tissue";
import type { OvarianFrame } from "../simulation/ovarian";

const X = 13,
  width = 11.15;
const base = -5.6;
const rise = (x: number) => 0.011 * x * x + 0.144 * sin(x * 1.14);
const face = (x: number) => 1.01 - 0.007 * x * x + 0.13 * sin(x * 0.9);
const upper = (x: number, s: OvarianFrame) =>
  base +
  12.13 * s.lining +
  rise(x) +
  0.19 * sin(x * 2.54 + 1.31 * s.lining) +
  0.07 * sin(6.75 * x) +
  1.23 * sin(2 * x + 7 * s.shed) * sin(pi * s.shed);
const glandColor = new T.Color(0xf4b58b),
  glandDeep = new T.Color(0x8e3440),
  surface = new T.Color(0xf69381),
  stroma = new T.Color(0xc8606c),
  deep = new T.Color(0x903438);

export function liningSection(d: Section) {
  const layer = sheet(52, 174),
    c = new T.Color();
  const piece = d.add("lining", new T.Mesh(layer.g, tissue(0xffffff, "muscle", 0.44, 4.2, 0.085)));
  piece.userData.section = "lining";
  const fibers = scatter(d, "lining", smallBall(), tissue(0xab4d46, "vessel", 0.38, 6, 0.034), 292);
  for (let i = 0; i < 274; i++) {
    const x = (noise(i) - 0.5) * 20.1,
      y = base - 2.93 + noise(i + 621) * 2.57;
    fibers.put(
      X + x,
      y + rise(x),
      face(x) - 0.01,
      0.39 + noise(i + 221) * 0.89,
      0.088 + noise(i * 2.26) * 0.138,
      0.116,
      0.18 * sin(x * 0.4 + y * 0.91),
    );
  }
  fibers.end();
  const beds = scatter(d, "lining", smallBall(), tissue(0x96334b, "vessel", 0.34, 6, 0.02), 493);
  const cells = scatter(d, "glands", smallBall(), tissue(0xe99a7d, "vessel", 0.31, 4, 0.042), 950);
  const fluid = scatter(d, "glands", smallBall(), tissue(0xf5d591, "vessel", 0.19, 6, 0.025), 186);
  const fragments = scatter(
    d,
    "lining",
    new T.IcosahedronGeometry(1, 1),
    tissue(0xd7575a, "vessel", 0.43, 3, 0.098),
    35,
  );
  const branches = scatter(d, "arteries", smallBall(), tissue(0xc62339, "vessel", 0.32, 5, 0.042), 870);
  const paths = Array.from({ length: 13 }, (_, i) => {
    const gland = i % 2 === 0;
    const g = sheet(88, gland ? 20 : 11);
    const m = tissue(gland ? 0xffffff : 0xda2428, gland ? "mucosa" : "vessel", 0.31, 4, 0.039);
    const mesh = d.add(gland ? "glands" : "arteries", new T.Mesh(g.g, m));
    return { g, gland, i, x: (i - 6) * 1.59 + 0.11 * sin(17 * i), mesh };
  });

  return (s: OvarianFrame) => {
    piece.userData.height = s.lining;
    piece.userData.secretory = s.secretion;
    // One continuous mesh for the cut face, surface, deeper side and base.
    for (let j = 0; j <= layer.columns; j++) {
      const v = j / layer.columns;
      const a = v * 2 * pi;
      const ease = (x: number) => Math.sign(x) * Math.abs(x) ** 0.31;
      const x = width * ease(sin(a)),
        z = 3.68 * (ease(cos(a)) - 1);
      const y0 = base + rise(x),
        yt = upper(x, s);
      for (let i = 0; i <= layer.rows; i++) {
        const bottom = i < 10;
        const q = Math.max(0, Math.min(1, (i - 10) / 32));
        const cap = smooth(42, 52, i),
          sole = 1 - smooth(0, 4, i);
        const b = x * (1 - cap - sole);
        const h = bottom ? y0 - 3.46 * (1 - smooth(4, 10, i)) : y0 + q * (yt - y0);
        const y = h + cap * (upper(b, s) - yt) + sole * (rise(b) - rise(x));
        const k = i * (1 + layer.columns) + j;
        layer.points.setXYZ(
          k,
          X + b,
          y,
          (z + 3.68) * (1 - cap - sole) - 3.68 + face(b) + 0.085 * sin(3 * y + 0.4 * b),
        );
        c.copy(deep)
          .lerp(stroma, smooth(9, 15, i))
          .lerp(surface, 0.77 * smooth(31, 42, i));
        c.multiplyScalar(0.95 + 0.08 * sin(2 * y + cos(0.7 * b)) + 0.08 * noise(k));
        layer.color.setXYZ(k, c.r, c.g, c.b);
      }
    }
    layer.finish();
    layer.color.needsUpdate = true;
    const lower = base - 0.03;
    for (let i = 0; i < 478; i++) {
      const x = (noise(502 + i) - 0.5) * 21.1;
      const y = lower + rise(x) + (upper(x, s) - lower - rise(x)) * noise(1237 + i);
      beds.put(X + x, y, face(x) + 0.02, 0.036 + noise(i * 2.73) * 0.062, 0.081, 0.065, sin(i * 4));
    }
    beds.end();
    for (const { g, gland, i, x: x0, mesh } of paths) {
      const angle = i * 1.61 + 1;
      const y0 = (gland ? lower : base - 2.76) + rise(x0),
        h = upper(x0, s) - y0;
      const point = (t: number) => {
        const loop = gland
          ? sin((8.12 + 1.75 * sin(i)) * pi * t + angle + 0.35 * cos(14 * t + 2.37 * i))
          : sin((10 + 1.46 * sin(i)) * pi * t + angle);
        const u = 0.22 + 0.78 * sin(pi * t);
        const x =
          x0 +
          u *
            (0.183 * sin((7 + sin(i) * 2.2) * t + angle) +
              (gland ? (0.414 + 0.067 * sin(i)) * s.coil : 0.28 * (0.24 + s.lining * 0.76)) * loop) +
          0.064 * sin(22 * t + angle);
        const z = face(x) + 0.174 + (gland ? 0.18 : 0.182) * u * cos(29 * t + angle);
        return v3(X + x, y0 + h * t * (gland ? 1 : 0.92), z);
      };
      mesh.userData.coil = gland ? s.coil : s.lining;
      for (let k = 0; k <= g.rows; k++) {
        const t = k / g.rows,
          p = point(t);
        const normal = point(t + 0.001)
          .sub(point(t - 0.001))
          .normalize();
        const across = v3(normal.y, -normal.x, 0).normalize();
        const r = gland
          ? (0.34 + 0.137 * s.coil) * (0.93 + 0.12 * sin(47 * t + i)) * Math.min(1, 0.1 + k / 3)
          : 0.131 + 0.018 * cos(t * 31.12);
        for (let j = 0; j <= g.columns; j++) {
          const a = (2 * pi * j) / g.columns;
          const index = k * (g.columns + 1) + j;
          const x = cos(a),
            z = sin(a);
          const glint = gland ? 0.74 + 0.51 * Math.min(1, Math.abs(x) * 1.7) : 1;
          g.points.setXYZ(index, p.x + across.x * r * x, p.y + across.y * r * x, p.z + z * r * glint);
          if (gland) {
            c.copy(glandDeep).lerp(glandColor, smooth(0.22, 0.78, Math.abs(x)));
            c.multiplyScalar(0.92 + 0.12 * cos(114 * t + 2 * sin(a)));
            g.color.setXYZ(index, c.r, c.g, c.b);
          }
        }
        if (gland && k % 2 === 0) {
          for (const side of [-1, 1]) {
            const radius = 0.087 + 0.04 * s.coil;
            cells.put(
              p.x + side * 0.81 * r * across.x,
              p.y + side * 0.81 * r * across.y,
              p.z + 0.53 * r,
              radius,
              0.91 * radius,
              0.95 * radius,
            );
          }
          if (s.secretion > 0.02 && k % 6 === 0) {
            const a = 0.116 * s.secretion;
            fluid.put(p.x, p.y, p.z + 0.855 * r, a, 1.45 * a, a);
          }
        }
      }
      if (!gland) {
        // Short arteriolar branches fan out beneath the luminal surface.
        for (let j = 0; j < 5; j++) {
          const y = 0.44 + 0.13 * j,
            base = point(y),
            side = (i + j) % 2 ? -1 : 1;
          const dl = 0.39 + 0.58 * noise(i + j * 13.7),
            phase = (j * 2 + i) * 1.72;
          let start = base;
          for (let k = 1; k <= 24; k++) {
            const u = k / 24;
            const x = start.x;
            const q = v3(
              base.x + side * (dl * u + 0.063 * sin(10.38 * u + phase)),
              base.y + h * (0.061 + 0.103 * noise(j + i)) * u + 0.121 * sin(u * 6.19 + phase),
              base.z - 0.02 + 0.03 * sin(u * 8),
            );
            const w = 0.057 - 0.032 * u;
            branches.put(
              0.5 * (q.x + x),
              0.5 * (q.y + start.y),
              0.5 * (q.z + start.z),
              q.distanceTo(start) * 0.65 + w * 0.3,
              w,
              w,
              Math.atan2(q.y - start.y, q.x - start.x),
            );
            start = q;
          }
        }
      }
      if (gland && s.secretion > 0.02) {
        const end = point(1);
        const size = (0.211 + 0.08 * sin(i * 6.21)) * s.secretion;
        fluid.put(end.x, end.y + 0.11, end.z, size, size * 1.33, size);
      }
      g.finish();
      g.color.needsUpdate = true;
    }
    beds.mesh.userData.shed = s.shed;
    const lifting = sin(pi * s.shed);
    if (lifting > 0.01) {
      for (let j = 0; j < 28; j++) {
        const x = (noise(j + 17.8) - 0.5) * 21;
        const r = lifting * (0.164 + 0.64 * noise(170 + j));
        fragments.put(
          X + x,
          upper(x, s) + lifting * (0.27 + 3.31 * noise(j + 81)),
          face(x) - 1.03 * noise(244 + j),
          r,
          r * 0.37,
          r * 0.52,
          1.51 * sin(73 * j + 6 * s.shed),
        );
      }
    }
    fragments.end();
    cells.end();
    fluid.end();
    branches.end();
  };
}
