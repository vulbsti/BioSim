import * as T from "three";
import type { Section } from "./cells";
import { bump, smooth, sin, cos, pi, sheet, tissue } from "./tissue";

// A shared contact surface for the palate and rising tongue. Atlas mm.
// Ridges at the front, a fixed hard arch and a yielding posterior edge.
const width = (u: number) => 19 * sin(0.09 + 2.83 * u) + 8.6 * smooth(0.63, 1, u);
export function palateHeight(x: number, z: number, raised: number) {
  const u = T.MathUtils.clamp((79 - z) / 72, 0, 1),
    back = smooth(0.63, 1, u);
  const r = Math.abs(x),
    outside = Math.min(1, r / width(u));
  const folds = smooth(0.041, 0.132, u) * (1 - smooth(0.286, 0.42, u));
  const wrinkle = 0.5 + 0.5 * cos(0.99 * z + 0.26 * r + 0.49 * sin(0.8 * r + 0.23 * z));
  const ridges = folds * (0.58 * wrinkle ** 2 + 0.42 * bump(r / 1.8));
  return 1556 + 5 * sin(pi * u) - 6 * outside ** 2 - 3.2 * back + (3.92 + 7.5 * raised) * back ** 2 - ridges;
}

// Each side shares a sagittal border. Keep the edge in section and
// complete both sides around the camera during the ride.
export function swallowingPalate(s: Section, root: T.Group) {
  const mucosa = sheet(122, 38),
    edge = sheet(mucosa.rows, 12);
  const surface = tissue(0xb65c58, "mucosa", 0.31, 2.1, 0.055);
  const far = s.add("palate", new T.Mesh(mucosa.g, surface), root);
  far.userData.reference = "oral-roof";
  const near = s.add("palate", new T.Mesh(mucosa.g, surface), root);
  near.scale.x = -1;
  const margin = s.add("palate", new T.Mesh(edge.g, tissue(0xe8957e, "edge", 0.43, 1.6, 0.074)), root);
  margin.userData.reference = "roof-section";
  let last = -1;
  return (raised: number, riding: boolean) => {
    near.visible = riding;
    margin.visible = !riding;
    if (raised === last) return;
    last = raised;
    for (let i = 0; i <= mucosa.rows; i++) {
      const u = i / mucosa.rows,
        z = 79 - 72 * u;
      for (let j = 0; j <= mucosa.columns; j++) {
        const v = j / mucosa.columns,
          k = i * (mucosa.columns + 1) + j;
        const x = width(u) * (v - 1);
        mucosa.points.setXYZ(k, x, palateHeight(x, z, raised), z);
        const light = 0.68 + 0.32 * v + 0.071 * cos(0.83 * z + 0.46 * x);
        mucosa.color.setXYZ(k, light, light * 0.9, light * 0.86);
      }
      const back = smooth(0.63, 1, u);
      const thickness = (5.4 + 1.87 * sin(pi * u) - 1.75 * back) * Math.sqrt(smooth(1, 0.932, u));
      for (let j = 0; j <= edge.columns; j++) {
        const w = j / edge.columns,
          k = i * (edge.columns + 1) + j;
        const x = 0.41 * sin(pi * w);
        edge.points.setXYZ(k, x, palateHeight(0, z, raised) + thickness * w, z);
        const bone = (1 - back) * smooth(0.29, 0.6, w);
        const light = 0.69 + 0.33 * bone - 0.18 * bump((w - 0.36) / 0.088) + 0.08 * sin(0.92 * z + 0.38 * w);
        edge.color.setXYZ(k, light, light * (0.56 + 0.65 * bone), light * (0.54 + 0.64 * bone));
      }
    }
    mucosa.finish();
    edge.finish();
  };
}
