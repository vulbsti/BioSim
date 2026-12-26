import * as T from "three";
import { scatter, smallBall, type Section } from "./cells";
import { bump, cos, noise, pi, sheet, sin, smooth, tissue } from "./tissue";

// Small representative region in the same coordinate frame as the
// unfolded tubule. A cut through the supporting tissue fits behind the
// bends, exposing the interstitial cells between the long vessels.
export function medullaryBed(scene: Section) {
  const material = tissue(0xa75c54, "mucosa", 0.54, 1.24, 0.19);
  const bed = sheet(112, 100);
  for (let i = 0; i <= bed.rows; i++) {
    const a = (i / bed.rows) * pi,
      y = -26.8 + 34.5 * cos(a);
    const span = sin(a) ** 0.52 * (32 + 2.5 * sin(9 * a) - 1.6 * cos(11 * a));
    for (let j = 0; j <= bed.columns; j++) {
      const angle = (2 * pi * j) / bed.columns;
      const x = span * sin(angle) - 2;
      const margin = cos(angle);
      const z =
        // Recess the bed below the backs of the two open limbs. The
        // translucent liquid reveals the lining behind it at any angle.
        -8.4 +
        7.1 * margin -
        3.84 * bump((x + 14.1) / 4.35) -
        5.68 * bump((x - 8) / 5.51) +
        0.56 * sin(0.63 * y + 0.4 * sin(x)) +
        0.36 * cos(x * 1.19 + 0.57 * y) +
        0.31 * sin(1.14 * y + 0.7 * x) -
        2.1 * bump((x + 21) / 4) -
        1.65 * bump((x - 17) / 4) -
        4.2 * smooth(41, 54, -y);
      const k = i * (bed.columns + 1) + j;
      bed.points.setXYZ(k, x, y + 0.83 * sin(0.71 * x) * sin(1.6 * y), z);
      const v = 0.5 + 0.18 * margin + 0.075 * cos(1.14 * x + 0.5 * sin(1.57 * y));
      bed.color.setXYZ(k, v, v * 0.89, v * 0.93);
    }
  }
  bed.finish();
  const slab = scene.add("interstitium", new T.Mesh(bed.g, material));
  // The long fibroblast processes extend across the gap between
  // tubules. Lipid inclusions and nuclei are enlarged for visibility.
  const process = new T.SphereGeometry(1, 38, 17);
  const surface = process.attributes.position;
  for (let k = 0; k < surface.count; k++) {
    const x = surface.getX(k),
      y = surface.getY(k),
      z = surface.getZ(k);
    const edge = 0.15 + 0.85 * bump(x / 0.435);
    surface.setXYZ(
      k,
      x,
      y * edge + 0.31 * sin(4.8 * x) + 0.08 * cos(13 * x),
      z * (0.35 + 0.65 * edge) + 0.17 * cos(6 * x),
    );
  }
  process.computeVertexNormals();
  const body = scatter(scene, "interstitium", process, tissue(0xca7867, "vessel", 0.53, 1.31), 40);
  const core = scatter(scene, "interstitium", smallBall(), tissue(0x75374f, "vessel", 0.42, 1.5), 32);
  const lipid = scatter(scene, "interstitium", smallBall(), tissue(0xf1a355, "vessel", 0.27, 1.23), 70);
  for (let i = 0; i < 20; i++) {
    const y = -6.1 - 2.012 * i + 1.12 * (noise(i + 80) - 0.5),
      start = -12.7 + 0.27 * cos(i),
      end = 7.4 + sin(i * 0.51);
    // The descending limb bows toward the centre near the hairpin.
    // Tuck the supporting cells behind both exposed lumens.
    const x = start + (end - start) * (0.24 + 0.46 * noise(i + 26)),
      z = -1.93 + 1.58 * noise(i + 38) - 1.02 * smooth(30, 45, -y);
    const r = 0.65 + noise(i + 4) * 0.33,
      tilt = 0.18 * sin(i * 2.24) + 0.08 * cos(i * 5.8);
    const length = 6.83 + noise(i + 53) * 3.18;
    body.put(x, y, z, length, r * 1.12, 0.74, tilt);
    core.put(
      x,
      y + 0.11,
      z + 0.52,
      1.04 + 0.77 * noise(i + 62),
      0.41 + 0.12 * noise(i + 70),
      0.39,
      tilt + 0.15,
    );
    for (let j = 0; j < 3; j++) {
      const offset = (j % 2 ? 1 : -1) * (1.76 + 1.13 * noise(91 + i * 6 + j));
      lipid.put(
        x + offset,
        y + tilt * offset + 0.28 * sin((4.8 * offset) / length) - 0.31 + 0.6 * noise(71 + i * 4 + j),
        z + 0.47,
        0.13 + 0.19 * noise(14 + i * 4 + j),
      );
    }
  }
  const parts = [slab, body.mesh, core.mesh, lipid.mesh];
  body.end();
  core.end();
  lipid.end();
  return (open: boolean) => {
    for (const p of parts) p.visible = open;
  };
}
