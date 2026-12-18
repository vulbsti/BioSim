import * as T from "three";
import {
  diorama,
  tissue,
  noise,
  v3,
  smooth,
  sin,
  cos,
  pi,
  sat,
  max,
  min,
  type InteriorScene,
} from "./tissue";
import { scatter, cell, fringe, spot, smallBall, channel } from "./cells";
import type { Frame } from "./model";

// A small cluster in a human islet. This represents secreting beta cells
// bordering a capillary. Granule and cell counts are illustrations.
export function isletScene(): InteriorScene {
  const scene = diorama(),
    { group, add, focus, pick, dispose } = scene;
  group.rotation.set(0.13, -0.17, 0.11);
  const vessel = (u: number) =>
    v3((u - 0.5) * 224, 9.5 * sin(8.8 * u) + 1.53 * sin(19 * u + 1), 4 + 1.45 * sin(11 * u));
  const flow = channel(scene, "blood", vessel, 9.4, 18);
  fringe(scene, "islet", 0x7e393c);
  const ball = smallBall(),
    round = new T.SphereGeometry(1, 24, 15);
  const neighbors = scatter(scene, "islet", cell(6), tissue(0xc67259, "mucosa", 0.5, 15), 26);
  const otherNuclei = scatter(scene, "islet", round, tissue(0x753954, "vessel", 0.5, 8), 26);
  const beta = tissue(0xf6a061, "mucosa", 0.43, 19);
  const nuclei = scatter(scene, "beta", round, tissue(0x97455f, "vessel", 0.41, 7.8), 18);
  const nucleoli = scatter(scene, "beta", ball, spot(0x5a2b58, 0.07), 54);
  const corridors = scatter(scene, "beta", ball, tissue(0xd26f44, "vessel", 0.46), 450);
  const vesicles = scatter(scene, "granules", ball, tissue(0x7fc6bd, "fluid", 0.21), 860);
  const cores = scatter(scene, "granules", ball, spot(0x307675, 0.19), 860);
  const ring = scatter(scene, "insulin", new T.TorusGeometry(1, 0.15, 7, 20), spot(0x55dec7, 0.31), 55);
  const granule = scatter(scene, "granules", round, spot(0x32ac98, 0.15), 55);
  const secreted = scatter(scene, "insulin", ball, spot(0x79fff0, 0.6), 420);
  const glow = new T.MeshBasicMaterial({
    color: 0x67ffea,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const halo = scatter(scene, "insulin", round, glow, 60);
  const sugars = scatter(scene, "glucose", ball, spot(0xffc648, 0.4), 120);
  const cells: { x: number; y: number; z: number; side: number; u: number }[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 17 + 6 * sin(13 * i),
        y = side * (48 + 5 * cos(i * 72.1)) + 3.2 * sin(i);
      const z = -4 + 2 * sin(i + side);
      neighbors.put(x, y, z, 12, 10 + 3 * noise(i), 11, 0.36 * sin(i * 3));
      otherNuclei.put(x + 2 * cos(i * 3), y, z + 3.8, 3.9, 3.2, 2.2);
    }
    for (let i = 0; i < 8; i++) {
      const seed = i + 36 + 8 * side;
      const u = 0.083 + 0.119 * i + 0.014 * sin(seed * 71);
      const p = vessel(u),
        x = p.x,
        y = p.y + side * (23 + 2.18 * sin(seed)),
        z = p.z - 4;
      const section = add("beta", new T.Mesh(cell(seed), beta));
      section.position.set(x, y, z);
      section.rotation.z = 0.17 * sin(13 * i + side);
      section.scale.set(13.1 + 3.25 * noise(seed), 14.95 + 1.12 * sin(seed), 13.9);
      const nx = x + 3.18 * sin(29 * i + side),
        ny = y + side * (1.6 + 2.32 * cos(seed * 11));
      cells.push({ x, y, z, side, u });
      nuclei.put(nx, ny, z + 4, 5.25, 5.46, 3.7, 0.8 * sin(seed));
      for (let j = 0; j < 3; j++) {
        const a = j * 2.2 + i;
        nucleoli.put(nx + 2.3 * cos(a), ny + 2.4 * sin(a), z + 7.1, 0.91, 0.83, 0.61);
      }
      for (let j = 0; j < 25; j++) {
        const a = j * 0.31 + seed,
          r = 6.1 + 1.4 * noise(j * 3 + seed);
        corridors.put(nx + r * cos(a), ny + r * sin(a), z + 4.1, 0.31, 1.25, 0.37, a);
      }
      // Dense-core granules at the periphery of each cell.
      for (let j = 0; j < 47; j++) {
        const a = j * 2.4 + seed,
          dist = 7 + 5.9 * noise(j + seed * 531);
        const cx = x + dist * cos(a) * 0.93,
          cy = y + dist * sin(a);
        if ((cx - nx) ** 2 + (cy - ny) ** 2 < 33) continue;
        const size = 0.35 + 0.45 * noise(j * 3 + i + 391);
        const depth = z + 4.11 + 0.43 * noise(i + j * 91);
        vesicles.put(cx, cy, depth, size);
        cores.put(cx, cy, depth + 0.82 * size, size * 0.65, size * 0.65, size * 0.38);
      }
    }
  }
  for (const s of [neighbors, otherNuclei, nuclei, nucleoli, corridors, vesicles, cores]) s.end();
  let time = 0,
    bloodTime = 0,
    prev: Frame | undefined;
  function update(f: Frame, dt: number, _breath: number, target: string) {
    focus(target);
    if (!dt && prev === f) return;
    time += dt;
    bloodTime += dt * 0.095;
    prev = f;
    flow(bloodTime);
    // Blood glucose supplies the stimulus. Use actual modeled secretion
    // for exocytosis, rather than reinterpreting downstream concentration.
    const strength = sat((f.release - 0.08) / 4.4);
    // The brighter release sites represent active secretion, not a change in cell count.
    beta.emissive.setHex(0xfa6140);
    beta.emissiveIntensity = 0.19 * strength ** 1.4;
    const n = Math.round(20 + 95 * sat((f.glucose - 69) / 117));
    for (let i = 0; i < n; i++) {
      const u = (noise(i + 4.4) + bloodTime) % 1,
        p = vessel(u);
      const r = (0.57 + 0.31 * noise(i + 4)) * sat(90 * min(u, 1 - u));
      sugars.put(p.x, p.y + 7 * sin(24 * u + 61 * i), p.z + 2.7 + 0.65 * sin(78 * i), r);
    }
    const count = Math.max(1, Math.round(strength * 47));
    for (let j = 0; j < count; j++) {
      const i = (j * 7) % cells.length;
      const c = cells[i];
      const t = (noise(j * 2 + 129) + time * 0.46) % 1;
      const x = c.x + 6.2 * sin(19.4 * j),
        u = x / 224 + 0.5;
      const p = vessel(u),
        y = p.y + c.side * 9.85;
      const fusion = smooth(0.05, 0.49, t);
      const r = (1.08 + 0.95 * strength) * (1 - smooth(0.49, 0.62, t)) * smooth(0, 0.12, t);
      if (r > 0.02)
        granule.put(
          x + 0.92 * sin(t * 15 + j) * (1 - fusion),
          c.y + (y - c.y) * (0.53 + 0.47 * fusion),
          c.z + 5.2,
          r,
          r * 1.19,
          r,
        );
      const open = smooth(0.3, 0.48, t) * (1 - smooth(0.5, 0.78, t));
      if (open > 0.001) {
        ring.put(x, y, p.z + 2, open * 2.65, open * 1.25, open * 1.6, 0, 0.4 * c.side);
        halo.put(x, y, p.z + 2.04, open * (3.65 + 5.4 * strength), open * 5.22, open * 3.41);
      }
      if (t < 0.46) continue;
      const phase = (t - 0.46) / 0.54;
      // A short plume spreads from the fusion site into moving blood.
      for (let k = 0; k < 8; k++) {
        const step = phase * (0.35 + noise(89 * k + j) * 0.79);
        const a = u + 0.095 * step * step + 0.026 * step * sin(j + k * 39);
        if (a > 1) continue;
        const w = vessel(a),
          size = 0.39 + 0.58 * noise(k + j * 27);
        const scale = size * (1 - smooth(0.64, 1, phase)) * (0.73 + 0.85 * strength);
        secreted.put(
          w.x,
          w.y + c.side * (9.2 - 12 * step),
          w.z + 1.68 + 1.77 * sin(k + j * 33) * step,
          scale,
          scale * 1.45,
          scale,
        );
      }
    }
    for (const s of [sugars, ring, granule, secreted, halo]) s.end();
  }
  return { group, update, pick, dispose };
}
