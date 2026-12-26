import * as T from "three";
import { type Section, scatter, smallBall, channel, spot } from "./cells";
import { v3, noise, sin, cos, pi, tissue, sheet } from "./tissue";
export const half = 45;
export const top = (x: number) => -6.2 + 1.41 * sin(x * 0.174) + 0.52 * cos(0.32 * x) + 0.18 * sin(x * 1.43);
export function gastricSurface(d: Section, radius = half) {
  const n = Math.round((13 * radius) / half),
    step = (radius * 2) / n;
  const paint = tissue(0xffdad4, "edge", 0.39, 3.5, 0.09);
  const nuclei = scatter(d, "cells", new T.SphereGeometry(1, 22, 16), spot(0x592b54, 0.08), n * 3);
  const chromatin = scatter(d, "cells", smallBall(), spot(0x966092, 0.04), n * 50);
  const droplets = scatter(d, "secretion", smallBall(), spot(0xa0d2b7, 0.056), n * 56);
  const brush = scatter(d, "cells", smallBall(), spot(0xdd9072, 0.078), n * 39);
  const join = scatter(d, "cells", smallBall(), spot(0xb36946, 0.036), n * 7);
  const junction = scatter(d, "cells", smallBall(), spot(0x873840, 0.067), n * 2);
  const pores: Array<{ x: number; y: number }> = [];
  // Lamina propria between the epithelium and the exposed vessel.
  const support = sheet(62, 140);
  for (let i = 0, k = 0; i <= support.rows; i++) {
    const a = (pi * 2 * i) / support.rows;
    for (let j = 0; j <= support.columns; j++, k++) {
      const x = (2 * radius * j) / support.columns - radius;
      const w = 0.46 * sin(0.37 * x + a * 5) + 0.49 * cos(x * 0.731 - 2 * a);
      const y = -22.3 + 12.96 * cos(a) + 0.53 * w;
      support.points.setXYZ(k, x, y, -7.86 + (6.67 + w) * sin(a));
      const c = 0.53 + 0.14 * sin(16 * a + 0.46 * x) + 0.073 * noise(k);
      support.color.setXYZ(k, c, 0.48 * c, 0.38 * c);
    }
  }
  support.finish();
  d.add("cells", new T.Mesh(support.g, tissue(0xeac1a8, "edge", 0.45, 3.5, 0.1)));
  const stroma = scatter(d, "cells", smallBall(), spot(0x68353b, 0.05), 172);
  for (let i = 0; i < 165; i++) {
    const x = radius * (2 * noise(i + 12) - 1);
    stroma.put(x, -26.8 - 4 * noise(i + 9), -1.35, 1.1, 0.27, 0.39, 0.42 * cos(x));
  }
  stroma.end();
  // Surface mucous cells have an apical store of secretory material and
  // a lower, elongated nucleus. Keep the supporting vessel below them.
  for (let c = 0; c < n; c++) {
    const x = -radius + (c + 0.5) * step,
      length = 21 + 1.62 * cos(0.36 * x);
    const y = top(x),
      basal = x + 1.58 * sin(0.255 * x);
    const cell = sheet(32, 44);
    for (let i = 0, k = 0; i <= cell.rows; i++) {
      const u = i / cell.rows,
        w = 0.87 + 0.16 * sin(u * 2.77) + 0.033 * sin(16 * u + c);
      for (let j = 0; j <= cell.columns; j++, k++) {
        const angle = (2 * pi * j) / cell.columns;
        const dx = Math.sign(cos(angle)) * Math.abs(cos(angle)) ** 0.7;
        const a = x + dx * step * 0.515 * w + (basal - x) * u;
        const z = sin(angle);
        const b = top(a) - u * length - 0.76 * dx * dx + 0.09 * sin(j * 3 + u * 12) + 1.16 * z;
        cell.points.setXYZ(k, a, b, -4.91 + z * 5.43 + sin(u * 4) * 0.43);
        const shell =
          (0.61 + 0.19 * cos(1.8 * dx) + 0.06 * sin(u * 7 + c) + 0.066 * noise(j + 41 * c)) * (1 - 0.32 * u);
        const pale = 1.0 - u;
        cell.color.setXYZ(k, shell, 0.22 * shell + 0.25 * pale ** 3, 0.25 * shell + 0.18 * pale ** 3);
      }
    }
    cell.finish();
    d.add("cells", new T.Mesh(cell.g, paint));
    const b = y - length * 0.733,
      z = 0.07 + 0.24 * sin(c);
    nuclei.put(basal, b, z, 1.84, 3.26, 1.06, 0.27 * cos(x));
    nuclei.put(basal - 0.52, b + 0.39, z + 1, 0.56, 0.72, 0.51, 0.23 * c);
    for (let i = 0; i < 25; i++) {
      const a = i * 2.39,
        r = 0.96 * noise(i * 3 + c);
      chromatin.put(
        basal + 1.58 * r * cos(a),
        b + 2.8 * r * sin(a),
        z + 1.08 - 0.28 * r,
        0.09,
        0.19,
        0.17,
        a,
      );
    }
    for (let j = 0; j < 32; j++) {
      const t = c * 117 + j;
      const a = x + step * (noise(t) - 0.5) * 0.79;
      const r = 0.32 + 0.31 * noise(j + 31);
      droplets.put(
        a,
        top(a) - 0.6 - 6.33 * noise(t + 41),
        0.52 + 0.33 * noise(t + 8),
        r,
        r * 1.29,
        r,
        0.31 * t,
      );
    }
    for (let j = 0; j < 25; j++) {
      const px = x + step * (j / 25 - 0.5);
      brush.put(px, top(px) + 0.14, 0.31, 0.143, 0.52 + 0.39 * noise(j + 8 * c), 0.18, 0.21 * sin(px));
    }
    junction.put(x + step * 0.5, y - 0.68, 0.8, 0.22, 1.17, 0.33, 0.13 * sin(x));
    join.put(x, y - 0.59, -3.79, step * 0.495, 1.12, 4.74, 0.02);
    join.put(basal, y - length, -4.72, step * 0.51, 1.59, 4.8, 0.17 * cos(c));
    pores.push({ x, y });
  }
  for (const list of [nuclei, chromatin, droplets, brush, junction, join]) list.end();
  const red = channel(
    d,
    "blood",
    (u) => v3(2 * radius * u - radius, -33.28 + 0.72 * sin(10 * u), 1.5),
    4.64,
    16,
    true,
  );
  const mist = spot(0x9de3cf, 0.35);
  mist.opacity = 0.54;
  mist.transparent = true;
  mist.depthWrite = false;
  const stream = scatter(d, "secretion", smallBall(), mist, pores.length * 5);
  return (t: number, low: boolean) => {
    red(t * 0.62);
    for (const { x, y } of pores)
      for (let j = 0; j < 4; j++) {
        const u = (3.4 * t + j / 4 + noise(2 * x)) % 1;
        const s = (0.59 + 0.92 * u) * Math.sqrt(sin(u * pi)) * (low ? 0.31 : 1);
        stream.put(x + 1.3 * sin(x * 0.8 + u * 4), y + 1.43 * u, 1.06, s * 1.31, s, s, 0.28 * sin(u + x));
      }
    stream.end();
  };
}
