import * as T from "three";
import { tissue, sheet, sat, sin, cos, pi, noise, smooth } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";

export const wallX = -35.6;
export const lumenAxis = (x: number) => (x < -15 ? 0 : 2.72 * sin((x + 15) * 0.078) * smooth(-15, 14, x));

export function acinarEvent(p: number, held: boolean) {
  const contact = smooth(0.04, 0.262, p);
  const radius = held ? 0 : 1.64 * smooth(0.265, 0.36, p) * (1 - smooth(0.55, 0.691, p));
  const released = held ? 0 : smooth(0.311, 0.554, p);
  const collapse = held ? 0 : smooth(0.563, 0.703, p);
  const expelled = held ? 0 : smooth(0.879, 0.988, p);
  return {
    contact,
    radius,
    collapse,
    stored: 1 - released,
    lumen: released - expelled,
    downstream: expelled,
  };
}

// A meridional cut through a representative, enlarged vesicle. Draw
// the interior and the edges of both membranes, then join their lips.
export function fusionPore(s: Section) {
  const wall = tissue(0xf7a173, "vessel", 0.39, 6.1, 0.056);
  const inner = sheet(40, 24);
  const vesicle = s.add("vesicle", new T.Mesh(inner.g, tissue(0xd47a37, "edge", 0.45, 3.9, 0.047)));
  const seam = sheet(28, 28);
  const neck = s.add("pore", new T.Mesh(seam.g, tissue(0xf8ae65, "vessel", 0.36, 4.3, 0.037)));
  const rim = scatter(s, "pore", smallBall(), wall, 188);
  const cargo = scatter(s, "cargo", smallBall(), tissue(0xffde76, "vessel", 0.32, 2, 0.024), 184);
  const juice = scatter(s, "cargo", smallBall(), tissue(0xffe981, "fluid", 0.32, 4, 0.03), 172);
  const core = s.add(
    "cargo",
    new T.Mesh(new T.SphereGeometry(1, 22, 14), tissue(0xf2b644, "fluid", 0.28, 6, 0.049)),
  );
  const fill = sheet(76, 19);
  const amber = tissue(0xf2b24c, "fluid", 0.32, 3, 0.065);
  amber.transparent = true;
  amber.opacity = 0.67;
  amber.depthWrite = false;
  amber.emissive.set(0x814013).multiplyScalar(0.41);
  const cloud = s.add("cargo", new T.Mesh(fill.g, amber));

  return (t: number, held: boolean) => {
    const state = acinarEvent(t, held);
    const { radius, stored, collapse, contact } = state;
    const x = wallX - 3.46 - (1 - contact) * 2.66 + 2.41 * collapse;
    const r = 3.09 * (1 - collapse);
    const face0 = 1.03;
    const angle0 = Math.asin(sat((radius * 0.62) / Math.max(0.02, r)));
    vesicle.visible = r > 0.08;
    if (vesicle.visible) {
      for (let i = 0; i <= inner.rows; i++) {
        const a = angle0 + ((pi - angle0) * i) / inner.rows;
        const ax = x + r * cos(a),
          radial = r * sin(a);
        for (let j = 0; j <= inner.columns; j++) {
          const b = (j / inner.columns) * pi;
          const k = i * (inner.columns + 1) + j;
          const d = radial * (1 + 0.026 * sin(12 * a + 11 * b));
          inner.points.setXYZ(k, ax, d * cos(b), face0 - d * sin(b));
          const bright = 0.53 + 0.49 * Math.pow(Math.abs(cos(b)), 2);
          inner.color.setXYZ(k, bright, bright, bright);
        }
        for (const side of [-1, 1]) rim.put(ax, side * radial, face0, 0.156, 0.163, 0.145, a);
      }
      inner.finish();
    }
    neck.visible = radius > 0.02;
    if (neck.visible) {
      const start = x + r * cos(angle0);
      for (let i = 0; i <= seam.rows; i++) {
        const u = i / seam.rows;
        const size = radius * (0.62 + 0.38 * u - 0.27 * sin(pi * u));
        const ax = start + (wallX + 0.28 - start) * u;
        for (let j = 0; j <= seam.columns; j++) {
          const b = (j / seam.columns) * pi;
          seam.points.setXYZ(i * (seam.columns + 1) + j, ax, size * cos(b), face0 - size * sin(b));
        }
        for (const side of [-1, 1]) rim.put(ax, side * size, face0, 0.14, 0.16, 0.16);
      }
      seam.finish();
    }
    for (let i = 0; i < 23; i++)
      for (const side of [-1, 1]) {
        const y = side * (radius + ((3.78 - radius) * i) / 22);
        rim.put(wallX + 0.28 + 0.026 * y * y, y, face0, 0.235, 0.24, 0.22);
      }
    rim.end();
    const volume = 2.91 * Math.cbrt(stored);
    core.visible = volume > 0.04;
    core.scale.set(volume, volume, 0.735 * volume);
    core.position.set(x + 0.33 * (1 - stored), 0, 0.16);
    for (let j = 0; j < 134 * stored; j++) {
      const a = j * 2.3989 + 0.18 * noise(j);
      const h = (j + 0.3) / (134 * stored + 1);
      const v = volume * Math.sqrt(h);
      const size = (0.145 + 0.114 * noise(j)) * Math.min(1, stored * 8);
      cargo.put(x + cos(a) * v, sin(a) * v, 0.28 + 0.79 * volume * Math.sqrt(1 - h), size, size, size);
    }
    cargo.end();
    // Follow a finite plume from the opened pore. Its front reaches
    // the duct before the trailing edge. No product can precede fusion.
    const front = smooth(0.311, 0.883, t),
      back = smooth(0.554, 0.988, t);
    cloud.visible = state.lumen > 0.003;
    function channel(u: number) {
      const a = back + (front - back) * u;
      const x = wallX - 1.95 + 107 * a;
      const spread = 1.41 + 1.93 * smooth(0, 0.083, a);
      const y = lumenAxis(x) + 0.64 * sin(19 * a - 10 * t) * smooth(0, 0.067, a);
      const z = 1.23 - 0.57 * smooth(0, 0.44, a) + 0.12 * sin(29 * a - 14 * t);
      const spreadOut = smooth(0.011, 0.05, a);
      const size =
        spread * (0.84 + 0.12 * cos(48 * a - 33 * t)) * Math.pow(Math.max(0, 4 * u * (1 - u)), 0.37);
      const jet = 0.39 * radius * Math.min(1, u * 130, (1 - u) * 16);
      const d = (size * spreadOut + jet * (1 - spreadOut)) * Math.min(1, Math.sqrt(state.lumen * 3.45));
      return { x, y, z, d };
    }
    if (cloud.visible) {
      for (let i = 0; i <= fill.rows; i++) {
        const { x, y, z, d } = channel(i / fill.rows);
        for (let j = 0; j <= fill.columns; j++) {
          const b = (j * 2 * pi) / fill.columns;
          const width = d * (1 + 0.12 * sin(3 * b + i * 0.36 - 21 * t));
          fill.points.setXYZ(i * (fill.columns + 1) + j, x, y + width * cos(b), z + 0.52 * width * sin(b));
        }
      }
      fill.finish();
      for (let i = 0; i < 172; i++) {
        const u = noise(i + 412);
        const { x, y, z, d } = channel(u);
        const a = i * 2.399 + 12 * t;
        const r = (0.165 + noise(i) * 0.197) * sat(9 * state.lumen);
        const width = d * (0.36 + 0.64 * noise(i + 88));
        juice.put(x, y + width * cos(a), z + 0.62 * width * sin(a), r, r * 0.91, r);
      }
    }
    juice.end();
    cloud.userData.release = state;
    return state;
  };
}
