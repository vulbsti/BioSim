import * as T from "three";
import { motionAt, type Macule } from "../simulation/inertia";
import { type Section, scatter, smallBall, spot } from "./cells";
import { sin, cos, pi, noise, tissue, v3 } from "./tissue";

function lathe(points: number[][]) {
  return new T.LatheGeometry(
    points.map(([x, y]) => new T.Vector2(x, y)),
    18,
  );
}
// The tallest projection pivots with the bundle and meets the same
// material point on the underside of the shearing gel at every phase.
export const shaftLength = 1.82;
export function populate(d: Section) {
  const soma = lathe([
    [0, -2.01],
    [0.21, -1.99],
    [0.38, -1.81],
    [0.49, -1.55],
    [0.53, -1.23],
    [0.5, -0.81],
    [0.355, -0.63],
    [0.31, -0.3],
    [0.35, -0.096],
    [0.39, 0.013],
    [0.24, 0.061],
    [0, 0.074],
  ]);
  const shaft = lathe([
    [0, 0],
    [0.5, 0.044],
    [1, 0.155],
    [1, 0.86],
    [0.89, 0.964],
    [0.62, 0.994],
    [0, 1],
  ]);
  const short = scatter(d, "bundle", shaft, tissue(0xf4ac68, "vessel", 0.3, 12, 0.008), 995);
  const tall = scatter(d, "bundle", shaft, tissue(0x3dc8c8, "vessel", 0.27, 10, 0.007), 34);
  const tips = scatter(d, "bundle", smallBall(), spot(0x6affed, 0.19), 34);
  const wire = scatter(d, "nerve", smallBall(), tissue(0xc98047, "vessel", 0.32, 7, 0.019), 270);
  const groups = ["first", "second"].map((name, j) => {
    const m = tissue(j ? 0xe89577 : 0x75beb2, "vessel", 0.355, 9, 0.048);
    const body = scatter(d, name, soma, m, 14);
    const base = scatter(d, name, smallBall(), tissue(j ? 0xb94756 : 0x426478, "vessel", 0.35, 9, 0.026), 18);
    const collar = scatter(
      d,
      name,
      smallBall(),
      tissue(j ? 0xf2ad8b : 0x7fcac2, "vessel", 0.35, 9, 0.018),
      18,
    );
    return { body, base, collar, m };
  });
  const support = scatter(d, "support", smallBall(), tissue(0xa55058, "vessel", 0.5, 7, 0.04), 130);
  const cells: {
    x: number;
    y: number;
    z: number;
    k: number;
    cohort: number;
    nerve: T.Mesh<T.TubeGeometry, T.MeshStandardMaterial>;
  }[] = [];
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 8; i++) {
      const k = i + row * 8;
      const x = (i - 3.5) * 1.46 + 0.13 * sin(k * 3.51) + (row % 2) * 0.26;
      const z = 0.81 - row * 1.39 + 0.066 * cos(i * 2.11),
        y = 0.045 * sin(x * 1.38) - 0.074 * row;
      const cohort = i < 4 ? 0 : 1;
      const g = groups[cohort];
      const size = 0.9 + noise(83 + k) * 0.19;
      g.body.put(x, y, z, size, size, size);
      g.base.put(x + 0.021, y - 1.38 * size, z + 0.38, 0.265, 0.32, 0.18, 0.13 * sin(2.1 * k));
      g.collar.put(x, y + 0.011, z, 0.401, 0.115, 0.38);
      const strand = new T.CatmullRomCurve3([
        v3(x + 0.31, y - 1.55 * size, z + 0.29),
        v3(x + 0.29, -2.19, z + 0.26),
        v3(0.972 * x, -2.68, z + 0.19),
        v3(0.9 * x, -3.13, z + 0.12),
        v3(0.68 * x + 0.36 * sin(3.31 * k), -3.58, z + 0.039),
      ]);
      const nerve = d.add(
        "nerve",
        new T.Mesh(new T.TubeGeometry(strand, 27, 0.083, 9), tissue(0xe89c57, "vessel", 0.36, 8, 0.02)),
      );
      nerve.userData.side = cohort;
      nerve.material.vertexColors = true;
      nerve.geometry.setAttribute(
        "color",
        new T.BufferAttribute(new Float32Array(nerve.geometry.getAttribute("position").count * 3), 3),
      );
      for (let j = 0; j < 9; j++) {
        const a = 2.81 + 0.44 * j;
        wire.put(x + 0.465 * cos(a), y - 1.53 * size + 0.397 * sin(a), z + 0.284, 0.127, 0.136, 0.095, a);
      }
      cells.push({ x, y, z, cohort, nerve, k });
    }
  wire.end();
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 3; j++) {
      const x = (i - 4) * 1.46 + (j % 2) * 0.22,
        z = 0.762 - j * 1.39;
      support.put(x, -1.14, z, 0.43, 1.27, 0.637, 0.05 * sin(13 * i + j));
      support.put(x, -2.19, z, 0.845, 0.554, 0.76, 0.21 * sin(i));
    }
  for (let i = 0; i < 68; i++)
    support.put(
      (noise(i * 5) - 0.5) * 12.18,
      -1.48 - noise(i) * 1.12,
      -2.39 + 0.22 * sin(i),
      0.61,
      0.71,
      0.6,
    );
  support.end();
  for (const g of groups) {
    g.body.end();
    g.base.end();
    g.collar.end();
  }
  return (s: Macule, tilt: number) => {
    for (const [i, g] of groups.entries()) {
      const strength = i ? s.second : s.first;
      g.body.mesh.userData.strength = strength;
      g.m.emissive
        .setHex(i ? 0xfd5923 : 0x13f7d9)
        .multiplyScalar(0.032 + 0.24 * Math.max(0, strength - 0.73));
    }
    // Sample the signal at the earlier instant when a wave left the receptor.
    // Every wave travels at the same display speed. Activity changes spacing.
    const stamps = Array.from({ length: 28 }, (_, i) => {
      const u = s.t - (0.127 * i) / 27;
      const m = motionAt(u, s.mode);
      return u < 0 ? [14 * u, 14 * u] : [m.a, m.b];
    });
    for (const { x, y, z, k, cohort, nerve } of cells) {
      const polarity = (cohort ? -1 : 1) * (s.upright ? -1 : 1);
      const h = y + 0.071;
      for (let col = 0; col < 7; col++) {
        for (let row = -2; row <= 2; row++) {
          const r = 0.032 + 0.005 * noise(k * 37 + col * 5 + row);
          const len =
            0.588 + col * 0.135 + noise(139 * k + 17 * row + 23 * col) * 0.057 - 0.041 * Math.abs(row);
          short.put(
            x + polarity * (-0.286 + 0.079 * col),
            h,
            z + row * 0.086 + 0.009 * sin(col * 3),
            r,
            len,
            r,
            -tilt,
          );
        }
      }
      tall.put(x + 0.29 * polarity, h, z, 0.05, shaftLength, 0.05, -tilt);
      tips.put(
        x + 0.29 * polarity + shaftLength * sin(tilt),
        h + shaftLength * cos(tilt),
        z,
        0.097,
        0.083,
        0.092,
      );
      const rate = cohort ? s.second : s.first;
      nerve.material.emissive.setRGB(0.36, 0.088, 0.021).multiplyScalar(rate * rate * 0.44);
      const color = nerve.geometry.getAttribute("color");
      for (let j = 0; j < 28; j++) {
        const pulse = (0.5 + 0.5 * cos(2 * pi * (stamps[j][cohort] + 0.23 * noise(k * 12.7)))) ** 6;
        for (let i = 0; i < 10; i++)
          color.setXYZ(j * 10 + i, 0.54 + 2.4 * pulse, 0.4 + 4 * pulse, 0.42 + 5.8 * pulse);
      }
      color.needsUpdate = true;
    }
    tall.mesh.userData.tilt = tilt;
    short.end();
    tall.end();
    tips.end();
  };
}
