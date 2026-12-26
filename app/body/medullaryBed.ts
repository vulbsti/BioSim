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
        -8.4 +
        7.1 * margin +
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
  const body = scatter(
    scene,
    "interstitium",
    new T.SphereGeometry(1, 22, 10),
    tissue(0xca7867, "vessel", 0.53, 1.31),
    40,
  );
  const core = scatter(scene, "interstitium", smallBall(), tissue(0x75374f, "vessel", 0.42, 1.5), 32);
  const lipid = scatter(scene, "interstitium", smallBall(), tissue(0xf1a355, "vessel", 0.27, 1.23), 70);
  for (let i = 0; i < 16; i++) {
    const y = -5.2 - 2.56 * i + 0.7 * (noise(i + 80) - 0.5),
      start = -12.7 + 0.27 * cos(i),
      end = 7.4 + sin(i * 0.51);
    const x = start + (end - start) * (0.19 + 0.62 * noise(i + 26)),
      z = -0.66 + 0.53 * noise(i + 38);
    const r = 0.65 + noise(i + 4) * 0.33,
      tilt = 0.078 * sin(i * 2.24);
    body.put(x, y, z, 4.2 + 1.5 * noise(i), r, 0.72, tilt);
    core.put(x, y, z + 0.48, 1.6, 0.53, 0.43, tilt);
    body.put((end + start) * 0.5, y - 0.4, z - 0.16, (end - start) * 0.55, 0.32, 0.44, tilt);
    for (let j = 0; j < 4; j++) {
      const offset = (j % 2 ? 1 : -1) * (1.91 + 1.6 * noise(91 + i * 6 + j));
      lipid.put(
        x + offset,
        y + tilt * offset - 0.37 + 0.86 * noise(71 + i * 4 + j),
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
