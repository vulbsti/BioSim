import * as T from "three";
import { cos, sin, pi, noise, sheet, tissue, v3, diorama } from "./tissue";
import { scatter, spot, disc } from "./cells";
import { downstreamOpening } from "../simulation/coronary";
import type { Circulation } from "../pulse/model";

export const bedParts = {
  arteriole: [
    "Arteriole",
    "Small arteries can widen as demand rises. The circle shows a modelled opening. At the limit they cannot widen further.",
  ],
  capillary: [
    "Capillaries",
    "Fine vessels pass between beating fibres. Compare how quickly red cells cross these channels in the two examples.",
  ],
  erythrocyte: [
    "Red cells",
    "Red blood cells carry oxygen. Their passage illustrates relative flow. The model does not measure oxygen here.",
  ],
  myocardium: [
    "Heart muscle",
    "These striped, branching cells shorten together. Both samples keep the same beat. The percentage compares supply with the model’s demand.",
  ],
  venule: [
    "Venule",
    "Small veins gather blood after it passes along the fibres. Follow a dark red cell into the vessel on the right.",
  ],
} as const;
export type BedPart = keyof typeof bedParts;

// Face the same inlet as the small vessel on the left of the muscle bed.
// A narrowing lumen thickens this illustrative ring of smooth muscle.
export function arteriole() {
  const s = diorama(),
    n = 112;
  const blood = scatter(
    s,
    "erythrocyte",
    disc(22),
    new T.MeshStandardMaterial({ color: 0xb72c28, roughness: 0.265, emissive: 0x230207, side: T.DoubleSide }),
    36,
  );
  const ring = sheet(12, n),
    wall = tissue(0xd57962, "muscle", 0.41, 0.33, 0.05);
  s.add("arteriole", new T.Mesh(ring.g, wall));
  const nuclei = scatter(s, "arteriole", new T.SphereGeometry(1, 14, 9), spot(0x773043, 0.059), 65);
  const edge = scatter(s, "arteriole", new T.SphereGeometry(1, 12, 8), spot(0xffb483, 0.022), 52);
  let previous = -1;
  function update(model: Circulation, travel: number, _phase: number, target: string) {
    s.focus(target === "arteriole" || target === "erythrocyte" ? target : "");
    const radius = downstreamOpening(model);
    for (let j = 0; j < 36; j++) {
      const t = (noise(j + 0.18) + (0.185 * travel) / (radius * radius + 0.005)) % 1;
      const a = j * 2.4 + 0.12 * sin(travel * 0.28);
      const size = 0.17 + 0.067 * noise(j + 0.09);
      const r = Math.sqrt(noise(j + 0.362)) * Math.max(0, radius - size);
      const q = size * Math.min(1, t * 15, (1 - t) * 12);
      blood.put(
        r * cos(a),
        r * sin(a),
        -3.6 + 3.45 * t,
        q,
        q,
        q,
        j * 4.5,
        1.3 + 0.7 * sin(5 * t + j),
        j * 0.45,
      );
    }
    blood.end();
    if (previous === radius) return;
    previous = radius;
    const outer = Math.sqrt(1.03 + radius * radius);
    const bands = [
      [radius, -0.94, 0.24],
      [radius, -0.08, 0.7],
      [radius + 0.016, -0.005, 1.13],
      [radius + 0.061, 0.022, 1.34],
      [radius + 0.097, 0.005, 0.66],
      [radius + (outer - radius) * 0.34, 0.013, 1.05],
      [radius + (outer - radius) * 0.56, 0.013, 0.83],
      [radius + (outer - radius) * 0.72, 0.014, 1],
      [radius + (outer - radius) * 0.87, 0.004, 0.81],
      [outer - 0.022, 0.013, 1.19],
      [outer, -0.02, 1.05],
      [outer, -0.5, 0.61],
      [outer, -0.93, 0.38],
    ];
    for (let i = 0, k = 0; i < bands.length; i++) {
      const [r, z, w] = bands[i];
      for (let j = 0; j <= n; j++, k++) {
        const a = (j * 2 * pi) / n;
        const shape = r + 0.011 * sin(7 * a) + 0.008 * sin(15 * a + i * 0.31);
        ring.points.setXYZ(k, shape * cos(a), shape * sin(a), z + 0.012 * sin(9 * a));
        ring.color.setXYZ(k, w, w * (i < 4 ? 1.19 : 0.86), w * (i < 4 ? 0.89 : 0.75));
      }
    }
    ring.finish();
    for (let j = 0; j < 65; j++) {
      const a = (2 * pi * (j + 0.5 * noise(j))) / 65;
      const r = radius + (outer - radius) * (0.41 + 0.39 * noise(j + 0.45));
      nuclei.put(r * cos(a), r * sin(a), 0.018, 0.044 + 0.034 * noise(j + 0.11), 0.015, 0.022, a + pi * 0.5);
    }
    nuclei.end();
    for (let j = 0; j < 52; j++) {
      const a = (2 * pi * j) / 52;
      const r = radius + 0.038 + 0.009 * sin(7 * a);
      edge.put(r * cos(a), r * sin(a), 0.019, r * 0.059, 0.028, 0.027, a + pi * 0.5);
    }
    edge.end();
  }
  return { ...s, pose: update };
}
