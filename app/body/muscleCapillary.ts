import * as T from "three";
import { capillaryRadius } from "./capillaryCell";
import { axis } from "./myofibrils";
import { cos, sin, pi, smooth, sheet, tissue, v3 } from "./tissue";
import type { Section } from "./cells";

export function muscleStream(x: number) {
  return v3(x, axis(x) + 2.266 + 0.048 * sin(x * 2.4), 0.57 + 0.162 * cos(x * 1.13));
}

// Flattened, overlapping fields along one continuous wall. Keep the
// elongated nuclei in this sheet and let a few reach the section face.
// Positions and the thickness of the rim are enlarged illustrations.
const nuclei = [
  [-4.9, 1.45],
  [-4.1, -0.18],
  [-4.27, 2.89],
  [-3.1, 1.28],
  [-2.22, 3.32],
  [-1.91, 0.51],
  [-1.35, 2.02],
  [-0.45, -0.17],
  [0.11, 2.95],
  [0.62, 1.19],
  [1.63, 3.32],
  [2.11, 0.04],
  [2.76, 1.8],
  [3.65, 3.21],
  [4.26, 0.79],
  [4.95, 2.34],
  [5.3, -0.12],
];
export function muscleVessel(scene: Section) {
  const pigment = tissue(0xd87064, "vessel", 0.345, 4.6, 0.016);
  pigment.vertexColors = true;
  const cut = tissue(0xf5aa85, "vessel", 0.42, 5, 0.022);
  cut.vertexColors = true;
  const lip = -0.145,
    far = pi - lip;
  function patch(side: "inside" | "outside" | "upper" | "lower") {
    const edge = side === "upper" || side === "lower",
      outer = side === "outside";
    const surface = sheet(216, edge ? 7 : outer ? 17 : 38);
    const { points, color, rows, columns } = surface;
    for (let i = 0, k = 0; i <= rows; i++) {
      const x = -5.48 + (10.96 * i) / rows;
      const mid = muscleStream(x);
      for (let j = 0; j <= columns; j++, k++) {
        const u = j / columns;
        const theta = side === "upper" ? lip : side === "lower" ? far : lip + (far - lip) * u;
        const w = edge ? u : outer ? 1 : 0;
        const a = x + 0.085 * cos(4 * theta + 3 * x) + 0.042 * sin(9 * x + 3 * theta);
        const b = theta + 0.13 * sin(4 * x + theta) + 0.062 * sin(8 * x - theta);
        let d1 = 100,
          d2 = 100;
        for (const [nx, na] of nuclei) {
          const dist = (a - nx) ** 2 + 0.72 * (1 - cos(b - na));
          if (dist < d1) {
            d2 = d1;
            d1 = dist;
          } else if (dist < d2) d2 = dist;
        }
        const cell = Math.exp(-d1 * 11);
        const seam = 1 - smooth(0, 0.088, d2 - d1);
        const ripple = 0.0035 * sin(7 * b + 13 * a) + 0.002 * cos(11 * theta - 32 * x);
        const inner = capillaryRadius(x) + ripple - 0.011 * cell + 0.005 * seam;
        const r = inner + w * (0.041 + 0.066 * cell + 0.004 * cos(8 * a));
        points.setXYZ(k, x, mid.y + r * cos(theta), mid.z - r * sin(theta));
        const nucleus = cell * (edge ? 1.15 * sin(w * pi) : 0.82);
        const lamina = edge ? smooth(0.75, 0.95, w) : 0;
        const base = (1 - 0.22 * seam) * (0.93 + 0.115 * cos(3 * a + 4 * b) + 20 * ripple);
        color.setXYZ(
          k,
          base * (1 - 0.72 * nucleus) + 0.17 * lamina,
          base * (1 - 0.65 * nucleus) + 0.04 * lamina,
          base * (0.96 + 0.45 * nucleus) - 0.17 * lamina,
        );
      }
    }
    surface.finish();
    scene.add("vessel", new T.Mesh(surface.g, edge ? cut : pigment));
  }
  patch("inside");
  patch("outside");
  patch("upper");
  patch("lower");
}
