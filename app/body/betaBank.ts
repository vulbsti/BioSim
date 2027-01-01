import * as T from "three";
import { scatter, smallBall, type Section } from "./cells";
import { bump, cos, sin, pi, noise, sheet, smooth, tissue } from "./tissue";
import { floor, source } from "./betaPacket";

// Section alongside the enlarged event. A cut through a neighbouring
// granule exposes its dense core and the pale space inside its envelope.
// Reserve granules are illustrative and never emit the tracked protein.
export function betaBank(scene: Section) {
  const cyto = sheet(76, 168);
  const background = (x: number, y: number) =>
    -5.66 +
    0.35 * sin(0.89 * x + 0.4 * y) +
    0.19 * cos(2.21 * x - 1.1 * y) +
    0.26 * sin(1.1 * y + 0.12 * x) +
    1.85 * smooth(11, 16, Math.abs(x));
  for (let i = 0; i <= cyto.rows; i++)
    for (let j = 0; j <= cyto.columns; j++) {
      const k = i * (cyto.columns + 1) + j,
        u = i / cyto.rows,
        x = (32 * j) / cyto.columns - 16,
        y = floor - 0.29 + u * (10.72 + 0.46 * sin(0.67 * x) + 0.23 * cos(1.45 * x)),
        z = background(x, y) + 0.1 * sin(4.3 * x + 0.8 * y) * sin(4 * y) - 1.04 * bump((x - source) / 3.4);
      const rim =
        0.43 + 0.34 * sin(pi * u) + 0.096 * cos(0.63 * x + 1.1 * y) + 0.11 * sin(0.7 * y + 0.38 * x);
      cyto.points.setXYZ(k, x, y, z);
      cyto.color.setXYZ(k, rim, rim * 0.87, rim * 0.91);
    }
  cyto.finish();
  scene.add("", new T.Mesh(cyto.g, tissue(0xa55347, "mucosa", 0.49, 5.4, 0.092)));
  const count = 64;
  const sacs = scatter(
    scene,
    "reserve",
    new T.SphereGeometry(1, 32, 16, pi, pi),
    tissue(0xc8997e, "vessel", 0.42, 9, 0.054),
    count,
  );
  const rims = scatter(
    scene,
    "reserve",
    new T.TorusGeometry(1, 0.041, 7, 42),
    tissue(0xe6b996, "vessel", 0.42, 11, 0.022),
    count,
  );
  const dense = scatter(
    scene,
    "reserve",
    new T.IcosahedronGeometry(1, 1),
    tissue(0x235954, "vessel", 0.52, 8, 0.071),
    count,
  );
  const crystals = scatter(
    scene,
    "reserve",
    smallBall(),
    tissue(0x5f9e8d, "vessel", 0.39, 8, 0.034),
    count * 46,
  );
  const field: { x: number; y: number; r: number }[] = [];
  // Keep the central docking path, the calcium channels and their
  // incoming ions clear. Larger granules lie closer to the cut.
  for (let i = 0; i < 700 && field.length < count; i++) {
    const x = 30.4 * (noise(i * 5 + 9) - 0.5),
      y = 1.45 + 8.84 * noise(i * 7 + 113),
      r = 0.57 + 1.49 * noise(i * 17 + 71) ** 2;
    if (
      Math.abs(x) > 16 - r ||
      y - r < 1.17 ||
      y + r > 10.69 ||
      Math.abs(x - source) < r + 3.1 ||
      field.some((p) => Math.hypot(x - p.x, y - p.y) < (r + p.r) * 1.023)
    )
      continue;
    field.push({ x, y, r });
    const z = background(x, y) + 0.32 + 0.54 * r + 1.28 * noise(i * 11 + 7),
      sy = r * (0.8 + 0.32 * noise(i * 9 + 5)),
      tilt = 0.29 * sin(7 * i),
      turn = 0.38 * cos(14 * i),
      angle = 0.7 * sin(i);
    sacs.put(x, y, z, r, sy, 0.8 * r, angle, tilt, turn);
    rims.put(x, y, z, r, sy, r, angle, tilt, turn);
    const load = 0.54 + 0.21 * noise(67 * i + 31),
      a = load * r,
      b = sy * load,
      c = 0.71 * a,
      cx = x + 0.11 * r * sin(i),
      cy = y + 0.13 * r * cos(i),
      cz = z - 0.19 * r;
    dense.put(cx, cy, cz, a, b, c, 0.62 * angle, 0.24 * tilt, 0.2 * turn);
    for (let j = 0; j < 46; j++) {
      const u = (j + 0.3) / 46,
        theta = j * 2.39996 + i;
      const d = (0.062 + 0.051 * noise(713 * i + j)) * r;
      crystals.put(
        cx + 0.93 * a * Math.sqrt(u) * cos(theta),
        cy + 0.93 * b * Math.sqrt(u) * sin(theta),
        cz + c * Math.sqrt(1 - u),
        d,
        0.73 * d,
        0.82 * d,
        theta,
      );
    }
  }
  for (const batch of [sacs, rims, dense, crystals]) batch.end();
}
