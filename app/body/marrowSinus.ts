import * as T from "three";
import { tissue, pi, sheet, noise, cos, sin, smooth, bump } from "./tissue";
import { scatter, type Section } from "./cells";
import { redCell } from "./redCell";

export const crossingX = 7.6;
// A cut longitudinally through the sinus. The left wall makes a temporary
// aperture, bounded by two lips that stay attached to the rest of the lining.
export function marrowSinus(s: Section) {
  const lining = tissue(0xb785b3, "edge", 0.38, 4.3, 0.027);
  const plies = [-1, 1].map((side) => {
    const h = sheet(41, 85);
    s.add("sinus", new T.Mesh(h.g, lining));
    return { side, h };
  });
  const endothelium = scatter(
    s,
    "sinus",
    new T.SphereGeometry(1, 28, 15),
    tissue(0x735481, "vessel", 0.36, 4, 0.018),
    16,
  );
  for (let i = 0; i < 14; i++) {
    const y = i % 2 === 0 ? -15.5 + 5.1 * (i / 2) : -15 + 5.27 * ((i - 1) / 2);
    if (i % 2 === 0 && Math.abs(y) < 3.6) continue;
    const a = i % 2 === 0 ? -0.27 : pi + 0.23;
    const r = 6.9 + 0.21 * sin(y * 0.63);
    endothelium.put(crossingX + 6.9 - r * cos(a), y, -r * sin(a), 0.45, 1.98, 0.49, 0.07 * sin(y));
  }
  endothelium.end();
  const disc = redCell();
  const e = disc.update(0);
  disc.geometry.translate(-(e.left + e.right) * 0.5, 0, 0);
  const blood = tissue(0xb51023, "edge", 0.32, 8, 0.009);
  const cells = scatter(s, "blood", disc.geometry, blood, 14);
  const lastColor = new T.Color(0x633d61);
  const light = new T.Color(0xffbdad);
  let old = -1;
  return (t: number, aperture: number) => {
    if (old !== aperture)
      for (const { side, h } of plies) {
        for (let j = 0; j <= h.columns; j++) {
          const u = j / h.columns;
          // The near edge rolls over towards the outside of the wall.
          const a = -0.45 + (pi + 0.9) * smooth(-0.035, 1.035, u);
          const shift = aperture * bump(a / 0.46);
          for (let i = 0; i <= h.rows; i++) {
            const v = i / h.rows;
            const y = side * (shift * (1 - v) ** 3 + 17.2 * v);
            const along = cos(9.4 * a + 0.36 * y + 0.7 * cos(y * 0.74) + 0.31 * sin(21 * a));
            const lip = bump(v / 0.035) * shift * 0.087;
            const line = Math.pow((1 + along) * 0.5, 24);
            const r =
              6.9 +
              0.28 * sin(y * 0.6) +
              0.09 * cos(y * 1.3 + 3 * a) +
              0.079 * sin(7 * a + 3.45 * y) +
              0.16 * line +
              lip;
            const k = i * (h.columns + 1) + j;
            const shade =
              0.28 +
              0.72 * (1 + cos(a * 2)) * 0.5 +
              0.28 * line +
              0.4 * lip +
              0.06 * sin(y * 3.9 + a * 19) +
              0.16 * bump(Math.min(u, 1 - u) / 0.04);
            h.points.setXYZ(k, crossingX + 6.9 - r * cos(a) + 0.15 * sin(y * 0.6), y, -r * sin(a));
            h.color.setXYZ(k, shade, shade, shade * 1.25);
          }
        }
        h.finish();
      }
    old = aperture;
    for (let i = 0; i < 12; i++) {
      const back = i < 6;
      const v = (i + 9.8 - (back ? 4.1 : 5.4) * t + (back ? 0.39 : 0)) % 6;
      const y = (v - 3) * 7.8;
      const scale = 0.71 + 0.18 * noise(i + 0.6);
      const q = sin(y * 0.29 + i * 3);
      const x = 14.6 + (back ? -2.62 : 2.76) + q * 0.56;
      cells.put(
        x,
        y,
        -3.62 + 0.45 * q - Number(back) * 0.47,
        scale,
        scale,
        scale,
        0.47 * sin(i) + q * 0.29,
        0.53 * sin(i * 5 + t * 4),
        0.38 * cos(t * 6 + i) + (back ? -0.68 : 0.74),
      );
      cells.mesh.setColorAt(i, lastColor.clone().lerp(light, back ? 0.43 : 0.78));
    }
    if (cells.mesh.instanceColor) cells.mesh.instanceColor.needsUpdate = true;
    cells.end();
  };
}
