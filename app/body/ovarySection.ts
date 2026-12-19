import * as T from "three";
import { type Section, scatter, smallBall } from "./cells";
import { v3, tissue, sheet, sin, cos, pi, bump, smooth, noise } from "./tissue";
import type { OvarianFrame } from "../simulation/ovarian";

const ox = -13.65,
  fy = 1.81,
  fx = 3.22;
const yellow = new T.Color(0xefad42),
  foldedCore = new T.Color(0x983932);
const hot = new T.Color(0xe9a179),
  scar = new T.Color(0xf3c59f);
const aperture = 1.31;
const radial = 142;

// A radial section with a genuine opening. The follicle, rim and cut
// surface share their edge. Remaining wall folds in around the cavity.
export function ovarySection(d: Section) {
  const core = sheet(29, radial),
    follicle = sheet(25, radial);
  const outer = d.add("ovary", new T.Mesh(core.g, tissue(0xffffff, "mucosa", 0.415, 4, 0.062)));
  outer.userData.section = "cortex";
  const chamber = d.add("follicle", new T.Mesh(follicle.g, tissue(0xffffff, "mucosa", 0.32, 5, 0.054)));
  chamber.userData.section = "dominant";
  const nuclei = scatter(d, "follicle", smallBall(), tissue(0xffd297, "vessel", 0.36, 4, 0.028), 1100);
  const rim = scatter(d, "ovary", smallBall(), tissue(0xf8c98c, "vessel", 0.35, 5, 0.086), 356);
  const lining = scatter(d, "ovary", smallBall(), tissue(0xad5547, "vessel", 0.24, 4, 0.027), 36);
  const cavities = scatter(
    d,
    "ovary",
    new T.SphereGeometry(1, 24, 18),
    tissue(0x672239, "vessel", 0.22, 5, 0.04),
    36,
  );
  const seeds = scatter(d, "ovary", smallBall(), tissue(0xffce80, "vessel", 0.32, 4, 0.032), 52);
  // Smaller follicles along the cortex. The centre of each is a shallow,
  // darker space, with an eccentric egg against the wall.
  const small = [
    [-7.64, 1.48, 1.88],
    [-6.9, -2.68, 1],
    [-3.95, -4.2, 1.36],
    [-2.85, 5.25, 1.22],
    [-5, 3.72, 0.68],
    [-9.4, -0.7, 0.58],
    [-1.8, -6.74, 0.46],
    [-0.9, -5.94, 0.65],
    [1.38, -6.36, 0.42],
    [3.44, -6.29, 0.77],
    [-7, 4.4, 0.56],
    [-1.1, 6.51, 0.53],
    [-8.54, -3.05, 0.44],
    [7.82, -3.94, 0.48],
    [-6.61, -4.67, 0.48],
    [-3.36, -6.32, 0.48],
    [-9.1, 2.88, 0.46],
    [-5.3, 5.34, 0.43],
    [-9.91, 1.04, 0.39],
  ];
  small.forEach(([x, y, r], i) => {
    const a = i * 2.421;
    lining.put(ox + x, y, 0.62, r, r * 0.94, 0.38, a);
    cavities.put(ox + x, y, 0.888, r * 0.78, r * 0.73, 0.172, a);
    seeds.put(ox + x + 0.45 * r * cos(a), y + 0.45 * r * sin(a), 1.07, 0.204 * r, 0.232 * r, 0.165 * r);
    for (let k = 0; k < 17; k++) {
      const t = (2 * pi * (k + 0.38 * noise(k * 17 + i))) / 17,
        w = 0.83 + 0.36 * noise(k * 24.13 + i);
      rim.put(
        ox + x + (0.8 + 0.07 * noise(k * 3 + i)) * r * cos(t),
        y + 0.807 * r * sin(t),
        0.93,
        0.134 * r * w,
        0.101 * r * w,
        0.077 * r * w,
        t,
      );
    }
  });
  for (const chain of [lining, cavities, seeds, rim]) chain.end();
  const bright = tissue(0xffdf92, "vessel", 0.24, 5, 0.041);
  bright.emissive.set(0xa26423);
  bright.emissiveIntensity = 0.33;
  const egg = d.add("egg", new T.Mesh(new T.SphereGeometry(0.684, 32, 21), bright));
  const halo = scatter(d, "egg", smallBall(), tissue(0xffecac, "vessel", 0.29, 5, 0.044), 128);
  for (let j = 0; j < 115; j++) {
    const z = 1 - (2 * (j + 0.5)) / 115,
      u = Math.sqrt(1 - z * z);
    const radius = 0.858 + 0.16 * noise(j);
    const width = 0.052 + 0.073 * noise(j + 47);
    if (z < 0.65)
      halo.put(
        radius * u * cos(j * 2.4),
        radius * u * sin(j * 2.4),
        radius * z,
        width * 0.91,
        width * 1.4,
        width,
        j * 2.4,
      );
  }
  halo.end();
  const vessels = [
    [
      [-10, -3.53],
      [-8.59, -3.34],
      [-7.13, -1.02],
      [-4.52, 0.26],
      [-3.12, 0.04],
      [-2.39, 1.17],
    ],
    [
      [-7.5, -1.41],
      [-5.39, -0.92],
      [-3.28, -1.84],
      [-2.12, -3.16],
      [-1.29, -3.49],
    ],
    [
      [-9.82, -3.6],
      [-7.66, -4.92],
      [-6.05, -5.11],
      [-4.23, -6.93],
      [-2, -7.38],
      [1, -7.33],
    ],
    [
      [-3.21, 0.1],
      [-4.53, 1.02],
      [-5.23, 2.37],
      [-5.92, 2.8],
      [-6.42, 4.07],
    ],
  ];
  for (const [i, path] of vessels.entries()) {
    const line = new T.CatmullRomCurve3(path.map(([x, y]) => v3(ox + x, y, 0.817)));
    d.add(
      "ovary",
      new T.Mesh(
        new T.TubeGeometry(line, 38, i ? 0.078 : 0.133, 7),
        tissue(i === 2 ? 0x7b4358 : 0xb83034, "vessel", 0.3, 4, 0.025),
      ),
    );
  }
  const c = new T.Color();
  return (s: OvarianFrame) => {
    const released = s.release,
      fold = s.luteal;
    const r = 1.73 + 4.59 * s.growth - s.collapse * (s.noSurge ? 5.21 : 2.24) + 1.18 * fold - 1.58 * s.scar;
    const gap = 0.146 * smooth(0.03, 0.38, released) * (1 - smooth(0.1, 0.93, s.collapse));
    const edge = 1 - 0.77 * s.collapse;
    for (let j = 0; j <= radial; j++) {
      const th = aperture + gap + ((2 * pi - 2 * gap) * j) / radial;
      const x = cos(th),
        y = sin(th),
        a = (x * x) / 135 + (y * y) / 71.5,
        b = (fx * x) / 135 + (fy * y) / 71.5;
      const limit = (Math.sqrt(b * b + a * (1 - (fx * fx) / 135 - (fy * fy) / 71.5)) - b) / a;
      const irregular = 0.018 * sin(th * 5 + 0.3) + 0.024 * cos(th * 3) + 0.015 * sin(th * 9);
      const fEdge = r * (1 + irregular + 0.048 * fold * sin(10 * th));
      const radius = Math.max(limit * (1 + 0.46 * irregular), fEdge + 0.24);
      const dist = radius - fEdge;
      for (let i = 0; i <= core.rows; i++) {
        const k = i * (radial + 1) + j;
        const t = Math.min(1, i / 13),
          angle = (Math.max(0, i - 13) / 16) * pi * 0.5;
        const fade = 1 - cos(angle),
          v = fEdge + t * dist;
        const a0 = th + ((2 * j) / radial - 1) * gap * smooth(0.07, 0.63, angle);
        const X = (fx + v * cos(a0)) * (1 - fade),
          Y = (fy + v * sin(a0)) * (1 - fade);
        const z = 0.67 - 0.17 * t + 0.074 * sin(1.61 * X + cos(Y * 2)) * 0.66 * t - 7.9 * sin(angle);
        core.points.setXYZ(k, ox + X, Y, z);
        const rich = bump((t - 0.98) / 0.14);
        c.set(0xc26b61)
          .lerp(hot, 0.35 + 0.26 * cos(X * 2 + sin(Y) * 2) * sin(Y * 0.79))
          .lerp(scar, rich * 0.82);
        core.color.setXYZ(k, c.r, c.g, c.b);
      }
      const ridges =
        0.51 + 0.28 * sin(9 * th + 1.2 * sin(3 * th)) + 0.13 * cos(19 * th - 0.33) + 0.08 * sin(28 * th);
      for (let i = 0; i <= follicle.rows; i++) {
        const k = i * (radial + 1) + j,
          u = i / follicle.rows;
        const tuck = sin(u * pi) * fold;
        const v = fEdge * (1 - u) * (1 - 0.27 * fold * ridges * sin(u * pi));
        // Close the far side as the tear narrows into the cavity.
        const a0 =
          th +
          ((2 * j) / radial - 1) * gap * smooth(0.091, 0.345, u) +
          tuck * (0.18 * sin(4 * th + 2 * u) + 0.19 * cos(3 * u));
        const z =
          0.67 +
          0.41 * sin(Math.min(1, u * 4) * pi) -
          1.52 * edge * smooth(0.19, 0.74, u) +
          tuck * (1.64 * ridges + 0.41 + 0.25 * sin(11 * th + 6 * u)) +
          0.29 * s.scar * sin(pi * u) -
          0.74 * fold * smooth(0.43, 0.81, u);
        follicle.points.setXYZ(k, ox + fx + v * cos(a0), fy + v * sin(a0), z);
        const wall = 1 - smooth(0.12 + 0.12 * fold, 0.235 + 0.23 * fold, u);
        c.set(0x60263d)
          .lerp(hot, wall)
          .lerp(yellow, fold * (0.51 + 0.49 * ridges))
          .lerp(foldedCore, fold * smooth(0.51 + 0.11 * sin(6 * th), 0.72, u))
          .lerp(scar, 0.92 * s.scar);
        c.multiplyScalar(0.72 + 0.19 * sin(5 * u + 2 * th) + 0.32 * wall);
        follicle.color.setXYZ(k, c.r, c.g, c.b);
        if (
          i > 0 &&
          i < (fold > 0.27 ? 19 : 6) &&
          j % 2 === 0 &&
          (i % 2 === 0 || j % 4 === 2) &&
          noise(k) > 0.21
        ) {
          const p = 0.05 + 0.059 * noise(k * 1.31) + 0.054 * fold;
          nuclei.put(
            ox + fx + v * cos(a0) + 0.7 * p * sin(k),
            fy + v * sin(a0) + 0.7 * p * cos(k * 4),
            z + 0.041,
            p,
            1.1 * p,
            0.09,
            th,
          );
        }
      }
    }
    core.finish();
    follicle.finish();
    core.color.needsUpdate = follicle.color.needsUpdate = true;
    nuclei.end();
    chamber.userData.radius = r;
    chamber.userData.open = gap;
    const rEgg = r * 0.59 + 5.52 * released;
    egg.position.set(ox + fx + rEgg * cos(aperture), fy + rEgg * sin(aperture), 0.996 + 0.45 * released);
    const scale = s.noSurge ? 1 - 0.95 * s.collapse : 1 - smooth(14.85, 15.65, s.day);
    egg.scale.setScalar(Math.max(0.02, scale));
    halo.mesh.position.copy(egg.position);
    halo.mesh.scale.copy(egg.scale);
    egg.userData.present = halo.mesh.userData.present = scale > 0.09;
  };
}
