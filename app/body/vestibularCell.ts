import * as T from "three";
import { diorama, v3, sin, cos, pi, noise, sheet, tissue, bump, type InteriorScene } from "./tissue";
import { scatter, smallBall, spot } from "./cells";
import { vestibularBundle } from "./vestibularBundle";
import { readTurn, vestibularAt } from "../simulation/headTurn";

// A representative type II cell at a vestibular crest. Distances
// around the synaptic cleft and within the bundle are exaggerated.
function sensoryCell(section: boolean) {
  const g = sheet(50, 80);
  for (let i = 0, k = 0; i <= g.rows; i++) {
    const v = i / g.rows;
    const waist = 0.96 - 0.14 * bump((v - 0.85) * 6) + 0.11 * bump((v - 0.45) * 7);
    const r =
      2.21 *
      waist *
      (1 - (1 - Math.min(1, v / 0.27)) ** 2) ** 0.5 *
      (1 - Math.max(0, (v - 0.966) / 0.034) ** 3);
    for (let j = 0; j <= g.columns; j++, k++) {
      const a = (pi * 2 * j) / g.columns;
      const w = r * (1 + 0.034 * sin(4 * a + 2 * v) + 0.027 * cos(3 * a - 3 * v));
      const x = w * cos(a) + 0.093 * sin(6 * v),
        z = w * sin(a),
        y = -7.49 * (1 - v);
      const cut = section && z > 0.31;
      const light = cut ? 0.97 + 0.018 * cos(2 * x) + 0.02 * cos(y * 7) : 0.68 + 0.08 * cos(5 * a + 5 * v);
      g.points.setXYZ(k, x, y, cut ? 0.31 + 0.013 * sin(x * 8) * cos(y * 13) : z);
      g.color.setXYZ(k, light, light * (cut ? 0.84 : 0.66), light * (cut ? 0.77 : 0.69));
    }
  }
  g.finish();
  return g.g;
}
export function vestibularScene(): InteriorScene {
  const d = diorama();
  const surface = tissue(0xe08953, "edge", 0.39, 3.3, 0.062),
    outer = tissue(0xd78667, "edge", 0.4, 4, 0.045);
  const core = sensoryCell(true),
    shell = sensoryCell(false);
  d.add("cell", new T.Mesh(core, surface));
  const sphere = new T.SphereGeometry(1, 32, 22);
  function ell(
    key: string,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    b: number,
    rot = 0,
  ) {
    const obj = d.add(key, new T.Mesh(sphere, m));
    obj.position.set(x, y, z);
    obj.scale.set(w, h, b);
    obj.rotation.z = rot;
    return obj;
  }
  const nucleus = tissue(0x813e5a, "vessel", 0.33, 7, 0.018);
  ell("cell", nucleus, 0.1, -4.71, 0.31, 1.26, 1.18, 0.72);
  ell("cell", tissue(0x50213e, "fluid", 0.38, 4, 0.03), -0.22, -4.62, 0.95, 0.4, 0.31, 0.15, 0.41);
  const plate = tissue(0xc97044, "vessel", 0.41, 8, 0.03);
  ell("cell", plate, 0.01, -0.051, 0, 1.78, 0.19, 1.8);
  const folds = scatter(d, "cell", smallBall(), tissue(0x9f4535, "vessel", 0.39, 6, 0.067), 80);
  const particles = scatter(d, "cell", smallBall(), tissue(0xffb071, "vessel", 0.39, 8, 0.035), 240);
  for (let i = 1; i < 288; i++) {
    const x = (noise(i * 0.931) - 0.5) * 3.56,
      y = -0.55 - noise(i * 3.56) * 5.84;
    if ((x / 1.37) ** 2 + ((y + 4.65) / 1.28) ** 2 < 1) continue;
    if (i % 6 === 0) folds.put(x, y, 0.32, 0.107, 0.23, 0.116, noise(i + 32) * pi);
    else particles.put(x, y, 0.33, 0.038 + 0.069 * noise(2.41 * i));
  }
  folds.end();
  particles.end();
  const background = tissue(0x8f5564, "vessel", 0.55, 2.65, 0.061);
  for (const s of [-1, 1]) {
    for (let row = 0; row < 2; row++) {
      const x = s * (row ? 2.91 : 5.64),
        y = row ? -0.03 : -0.43,
        z = row ? -5.43 : -0.91;
      const o = d.add("ridge", new T.Mesh(shell, outer));
      o.position.set(x, y, z);
      ell("ridge", background, x - 2.65 * s, y - 4.43, z, 1.01, 4.5, 1.86, s * 0.021);
      ell("ridge", background, x - 2.71 * s, y - 0.47, z, 1.18, 0.51, 1.67, -s * 0.028);
    }
    ell("ridge", background, s * 8.31, -5.58, -2.8, 1.39, 5.2, 4.9, -s * 0.08);
  }
  const stroma = scatter(d, "ridge", smallBall(), tissue(0xae6365, "vessel", 0.5, 4.1, 0.058), 380);
  const basal = tissue(0x3a766c, "vessel", 0.46, 4, 0.06);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = (j + 1.45) * 1.29;
      const height = -0.09 - 0.018 * x * x;
      for (let i = 0; i < 24; i++) {
        const a = i + j * 24 + (side === 1 ? 78 : 11);
        const px = x + 1.32 * noise(4.3 * a);
        const py = (i / 24) * 8.6;
        if (px > 3.9 && px < 7.61 && py < 6.5) continue;
        stroma.put(
          side * px,
          height - py - 0.61,
          noise(18 * a) * 0.74 - 0.47,
          0.47 + 0.35 * noise(a * 5),
          0.72 + noise(a * 0.7) * 0.51,
          0.49,
          side * (noise(a) + 0.4) * 0.32,
        );
      }
    }
    const path = new T.CatmullRomCurve3([
      v3(side * 5.74, -7.69, 0.26),
      v3(side * 5.49, -8.37, 0.03),
      v3(side * 4.81, -9.55, -0.64),
      v3(side * 6.84, -10.45, -1.5),
      v3(side * 9.29, -11.93, -3.8),
    ]);
    d.add("ridge", new T.Mesh(new T.TubeGeometry(path, 32, 0.31, 14), basal));
    ell("ridge", basal, side * 5.5, -7.81, 0.21, 1.27, 0.65, 0.8, -side * 0.13);
  }
  stroma.end();
  const matrix = scatter(d, "ridge", sphere, tissue(0x86475b, "vessel", 0.39, 3, 0.071), 100);
  for (let i = 0; i < 48; i++) {
    matrix.put(
      ((i % 12) - 5.5) * 1.82,
      -9.08 - noise(i) * 1.7,
      -7.4 + Math.floor(i / 12) * 1.92,
      1.42,
      1.72 + noise(i - 1),
      1.46,
    );
  }
  matrix.end();
  const tilt = vestibularBundle(d);
  const base = tissue(0x994634, "fluid", 0.35, 6, 0.013);
  ell("ribbon", base, 0.03, -6.83, 0.61, 0.31, 0.53, 0.33);
  const vesicles = scatter(d, "ribbon", smallBall(), spot(0xf9b55f, 0.21), 55);
  for (let i = 0; i < 47; i++) {
    const a = (2 * pi * i) / 12.1,
      y = -6.73 - 0.425 * sin(a) + 0.17 * cos(i * 5.205);
    vesicles.put(0.45 * cos(a), y, 0.73 + 0.26 * sin(i * 5.205), 0.077);
  }
  vesicles.end();
  const release = spot(0xffcb73, 0.4);
  const packets = scatter(d, "ribbon", smallBall(), release, 44);
  const ending = tissue(0x3b9b8e, "vessel", 0.38, 8, 0.022);
  ell("nerve", ending, 0, -8.51, 0.29, 1.5, 0.75, 1.18);
  const ridges = scatter(d, "nerve", smallBall(), tissue(0x65a790, "fluid", 0.39, 5, 0.01), 85);
  for (let i = 0; i < 65; i++) {
    const a = noise(i * 41) * pi * 2,
      b = noise(i * 1.1) * pi;
    ridges.put(
      1.44 * sin(a) * cos(b),
      -8.51 + 0.73 * cos(a),
      0.29 + 1.17 * sin(a) * sin(b),
      0.102,
      0.055,
      0.064,
      a,
    );
  }
  ridges.end();
  const axonPath = new T.CatmullRomCurve3([
    v3(0.08, -8.52, 0.27),
    v3(-0.16, -9.39, 0.1),
    v3(0.25, -10.5, -0.26),
    v3(1.98, -11.26, -0.69),
    v3(5.11, -11.44, -1.35),
    v3(11.34, -12.35, -3.2),
  ]);
  const axon = new T.TubeGeometry(axonPath, 128, 0.47, 24);
  const wave = new T.BufferAttribute(
    new Float32Array(axon.getAttribute("position").count * 3).fill(1),
    3,
  ).setUsage(T.DynamicDrawUsage);
  axon.setAttribute("color", wave);
  d.add("nerve", new T.Mesh(axon, tissue(0x56bdb0, "edge", 0.45, 3, 0.052)));
  const packetSites = spot(0xe1eb98, 0.12);
  const sites = scatter(d, "nerve", smallBall(), packetSites, 28);
  for (let j = -6; j <= 6; j++) {
    const x = j * 0.147;
    sites.put(x, -7.774 - 0.163 * x * x, 0.51, 0.059, 0.093, 0.075);
  }
  sites.end();
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray.intersectObject(d.group, true).filter((h) => h.object.visible && h.object.name);
      return (hits.find((h) => h.object.name !== "cupula") ?? hits[0])?.object.name;
    },
    update(_f, _dt, _b, target, _o, t = 0.35, _lag, s) {
      const { bend, activity, phase } = vestibularAt(t, s?.turn ?? readTurn(), s?.earLeft !== false);
      tilt(bend, activity);
      surface.emissive.setRGB(0.28, 0.116, 0.02).multiplyScalar(activity);
      ending.emissive.setRGB(0.012, 0.3, 0.15).multiplyScalar(activity);
      packetSites.emissiveIntensity = 0.12 + 0.78 * activity;
      release.emissiveIntensity = 0.14 + 0.78 * activity;
      for (let i = 0; i < Math.round(36 * activity); i++) {
        const at = (phase * 1.66 + noise(i + 27)) % 1;
        packets.put(
          0.5 * (i % 2 === 0 ? 1 : -1) + (noise(i * 0.85 + 11) - 0.5) * 0.74 * at,
          -7.23 - 0.54 * at,
          0.64 + 0.14 * noise(i + 32),
          0.041 + 0.021 * sin(pi * at),
        );
      }
      packets.end();
      for (let i = 0; i < wave.count; i++) {
        const cycle = phase - axon.getAttribute("uv").getX(i) * 0.81;
        const pulse = bump((cycle - Math.floor(cycle) - 0.5) * 12);
        wave.setXYZ(i, 0.59 + 3.18 * pulse, 0.52 + 0.95 * pulse, 0.64 + 0.6 * pulse);
      }
      wave.needsUpdate = true;
      d.focus(target);
    },
  };
}
