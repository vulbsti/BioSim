import * as T from "three";
import { type Section } from "./cells";
import { eyeZ, lidY, type TearState } from "./tearModel";
import { smooth, sin, cos, pi, noise, bump, sheet } from "./tissue";

const across = 128;
const xAt = (u: number) => -10.7 + 23.6 * u;

// Skin wraps around the moving palpebral edge. Both lids use the same
// position at closure. The underlying corneal bulge stays fixed.
function edge(u: number, upper: boolean, blink: number, v: number) {
  const h = upper ? 1 : -1;
  const x = xAt(u),
    start = lidY(x, upper, blink);
  const spread = Math.pow(Math.max(0, sin(pi * u)), 0.57);
  const yEnd = -2.36 + u * 2.8 + h * (upper ? 13.83 : 18.15) * Math.pow(spread, 0.81);
  const y = start + (yEnd - start) * v;
  const px = x + (2 * u - 1) * v * 5.6;
  const roll = 0.58 * bump((v - 0.026) / 0.039);
  const crease = upper
    ? 1.32 * bump((v - 0.58 + 0.17 * blink) / 0.062) * (1 - 0.72 * blink)
    : 0.28 * bump((v - 0.18) / 0.046);
  const z = eyeZ(px, y) + 0.41 + spread * (roll + 1.51 * smooth(0, 0.45, v) - crease - 2.2 * v * v);
  return { x: px, y, z };
}
export function eyelid(s: Section, root: T.Group, upper: boolean) {
  const panel = sheet(32, across);
  const m = new T.MeshStandardMaterial({ roughness: 0.52, vertexColors: true, side: T.DoubleSide });
  const skin = s.add("lids", new T.Mesh(panel.g, m), root);
  skin.renderOrder = 1;
  const c = new T.Color();
  for (let i = 0; i <= panel.rows; i++)
    for (let j = 0; j <= across; j++) {
      const v = i / panel.rows,
        u = j / across;
      const pink = 1 - smooth(0.025, 0.072, v);
      const flush = 0.04 * sin(13 * u + 2.3 * v) + 0.042 * sin(7 * v - 12.1 * u);
      c.setRGB(
        0.52 + 0.041 * pink + flush,
        0.25 - 0.133 * pink + 0.14 * flush,
        0.17 - 0.066 * pink + 0.21 * flush,
      );
      const crease =
        (upper ? 0.32 * bump((v - 0.58) / 0.055) : 0.1 * bump((v - 0.18) / 0.046)) +
        0.35 * bump((v - 0.069) / 0.016);
      c.multiplyScalar((0.966 + noise(i * 128 + j) * 0.068 - crease) * (0.68 + 0.32 * sin(pi * u)));
      panel.color.setXYZ(i * (across + 1) + j, c.r, c.g, c.b);
    }
  // Thin tapered lashes curve forward from the outer margin.
  const n = upper ? 76 : 51,
    segments = 7;
  const lashes = sheet(n * (segments + 1) - 1, 4);
  const index: number[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < segments; j++)
      for (let a = 0; a < 4; a++) {
        const k = (i * (segments + 1) + j) * 5 + a;
        index.push(k, k + 1, k + 5, k + 5, k + 1, k + 6);
      }
  lashes.g.setIndex(index);
  const hair = s.add(
    "lids",
    new T.Mesh(
      lashes.g,
      new T.MeshStandardMaterial({ color: 0x412418, roughness: 0.71, side: T.DoubleSide }),
    ),
    root,
  );
  hair.renderOrder = 3;
  let prev = -1;
  return (f: TearState) => {
    if (f.blink === prev) return;
    prev = f.blink;
    for (let i = 0; i <= panel.rows; i++)
      for (let j = 0; j <= across; j++) {
        const p = edge(j / across, upper, f.blink, i / panel.rows);
        panel.points.setXYZ(i * (across + 1) + j, p.x, p.y, p.z);
      }
    panel.finish();
    for (let i = 0; i < n; i++) {
      const u = 0.068 + ((i + noise(i + 28) * 0.85) * 0.907) / n;
      const p = edge(u, upper, f.blink, 0.037 + noise(i * 3 + 4) * 0.029);
      const l = (upper ? 3.6 : 1.72) * (0.59 + 0.41 * noise(i + 117)) * Math.pow(sin(pi * u), 0.34);
      for (let j = 0; j <= segments; j++) {
        const a = j / segments,
          r = (0.05 + 0.031 * noise(i)) * (1 - a * 0.93);
        const x = p.x + l * a * ((u - 0.34) * 0.86 + 0.32 * (noise(i * 7 + 6) - 0.5));
        const y =
          p.y +
          (upper ? 1 : -1) *
            l *
            a *
            (0.14 + 0.74 * a + 0.31 * noise(i + 637) - (upper ? 0.48 : 0.05) * f.blink);
        const z = p.z + l * a * (0.87 - 0.38 * a);
        for (let k = 0; k <= 4; k++) {
          const theta = (k * pi) / 2;
          lashes.points.setXYZ(
            (i * (segments + 1) + j) * 5 + k,
            x + r * cos(theta),
            y + r * sin(theta),
            z - r * sin(theta) * 0.62,
          );
        }
      }
    }
    lashes.finish();
  };
}

export function tearFilm(s: Section, root: T.Group) {
  const wet = sheet(35, across);
  // A short return of the lining covers the gap between the margin and
  // the sclera where the upper and lower lids join.
  const lining = sheet(18, across);
  const backing = s.add(
    "lids",
    new T.Mesh(
      lining.g,
      new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.25, vertexColors: true }),
    ),
    root,
  );
  backing.renderOrder = -1;
  const sheen = new T.MeshPhongMaterial({
    color: 0x78dae7,
    transparent: true,
    vertexColors: true,
    opacity: 0.22,
    depthWrite: false,
    side: T.DoubleSide,
    shininess: 96,
    specular: 0xeaffff,
  });
  const film = s.add("film", new T.Mesh(wet.g, sheen), root);
  film.renderOrder = 6;
  const borders = [true, false].map((upper) => {
    const lip = sheet(12, across);
    const liquid = new T.MeshPhongMaterial({
      color: 0x64d9f4,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      shininess: 86,
      specular: 0xd0ffff,
      side: T.DoubleSide,
      vertexColors: true,
    });
    const m = s.add("film", new T.Mesh(lip.g, liquid), root);
    m.renderOrder = 7;
    return { upper, lip };
  });
  return (f: TearState, target: string) => {
    film.visible = f.blink < 0.993;
    for (let j = 0; j <= across; j++) {
      const u = j / across,
        x = xAt(u),
        top = lidY(x, true, f.blink),
        bottom = lidY(x, false, f.blink);
      for (let i = 0; i <= lining.rows; i++) {
        const w = i / lining.rows,
          k = i * (across + 1) + j,
          y = bottom + (top - bottom) * w;
        lining.points.setXYZ(k, x, y, eyeZ(x, y) - 0.49 - 5.25 * (1 - smooth(6.5, 9, Math.hypot(x, y))));
        const pink = smooth(0.7, 1, Math.abs(2 * u - 1));
        lining.color.setXYZ(k, 0.61, 0.58 - 0.38 * pink, 0.49 - 0.32 * pink);
      }
      for (let i = 0; i <= wet.rows; i++) {
        const w = i / wet.rows,
          y = bottom + (top - bottom) * w;
        const q = i * (across + 1) + j;
        const ripple = bump((w - 0.14 * sin(pi * u) - 2.2 * f.spread + 1.02) / 0.12);
        wet.points.setXYZ(q, x, y, eyeZ(x, y) + 0.125 + 0.036 * ripple);
        const dim = 0.38 + 0.39 * f.spread + 0.28 * f.surface + 0.24 * ripple;
        wet.color.setXYZ(q, dim * 0.72, dim, dim);
      }
      for (const { upper, lip } of borders) {
        const wave = bump((u - 0.88 + f.t * 1.56) / 0.145);
        const charge = upper ? f.made * (1 - f.spread) : f.corner * (1.61 - u) * 2 + 0.49 * f.surface;
        const radius = (0.11 + 0.43 * charge + 0.16 * wave) * (0.2 + 0.8 * Math.pow(Math.sin(pi * u), 0.32));
        const y = upper ? top : bottom;
        const center = eyeZ(x, y) + 0.68;
        for (let i = 0; i <= lip.rows; i++) {
          const a = (2 * pi * i) / lip.rows,
            q = i * (across + 1) + j;
          lip.points.setXYZ(q, x, y + radius * sin(a), center + radius * cos(a));
          const k = 0.49 + 0.5 * wave + 0.39 * charge + 0.31 * bump((i / lip.rows - 0.19) / 0.052);
          lip.color.setXYZ(q, 0.74 * k, k, k);
        }
      }
    }
    lining.finish();
    wet.finish();
    borders.forEach(({ lip }) => lip.finish());
    sheen.opacity = target ? (target === "film" ? 0.48 : 0.046) : 0.086 + 0.11 * f.spread + 0.078 * f.surface;
  };
}
