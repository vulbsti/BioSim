import { muscleFuelScene } from "./muscleFuel";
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
  sqrt,
  max,
  min,
  type InteriorScene,
} from "./tissue";
import { scatter, cell, fringe, spot, smallBall, channel, type Section } from "./cells";
import type { Frame } from "./model";

export function storageState(f: Frame, muscle: boolean) {
  const total = muscle ? f.muscleStore : f.stored;
  const traced = muscle ? f.mealMuscle : f.mealLiver;
  return {
    traced,
    total,
    other: max(0, total - traced),
    change: muscle ? f.muscleChange : f.liverChange,
    source: muscle ? f.taggedArterial : f.taggedPortal,
  };
}

function liverSection(scene: Section, axis: (u: number) => T.Vector3) {
  // A plate on each side of one sinusoid in a lobule. A second, quieter
  // row of cells behind it is visible as the section is rotated.
  const paint = tissue(0xbc5850, "mucosa", 0.47, 19);
  const nuclei = scatter(
    scene,
    "tissue",
    new T.SphereGeometry(1, 23, 13),
    tissue(0x903c58, "vessel", 0.43, 7),
    22,
  );
  const spots = scatter(scene, "tissue", smallBall(), tissue(0x713055, "vessel", 0.45), 90);
  const structures = scatter(
    scene,
    "tissue",
    new T.SphereGeometry(1, 10, 7),
    tissue(0xb9523a, "vessel", 0.44, 16),
    520,
  );
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const seed = 147 + i * 32 + side;
      const p = axis((i + 0.5) / 7);
      const x = p.x,
        y = p.y + side * (28.7 + 1.9 * sin(seed * 471)),
        z = p.z - 5;
      const liver = scene.add("tissue", new T.Mesh(cell(seed), paint));
      liver.scale.set(16.6 + 1.42 * noise(seed), 19.1 + noise(seed + 2), 17.2);
      liver.position.set(x, y, z);
      liver.rotation.z = 0.12 * sin(12 * i + side);
      const nx = x + 2.6 * cos(i + side * 71),
        ny = y + side * 1.3;
      nuclei.put(nx, ny, z + 5.1, 5.7, 6.2, 4.2, 0.34);
      for (let j = 0; j < 3; j++) {
        const a = j * 1.33 + seed;
        spots.put(nx + 3.56 * cos(a), ny + 3.33 * sin(a), z + 8.4, 0.72 + 0.56 * noise(seed * 13 + j));
      }
      for (let j = 0; j < 35; j++) {
        const angle = j * 2.39996 + seed,
          d = 7.6 + 8.11 * noise(seed * 45 + j);
        const x = nx + d * 0.86 * cos(angle),
          y = ny + d * sin(angle);
        structures.put(
          x,
          y,
          z + 4.32,
          0.57 + noise(i + j) * 0.34,
          1.22 + 1.38 * noise(j * 3),
          0.74,
          angle + 0.48 * sin(j),
        );
      }
    }
  }
  for (const g of [nuclei, spots, structures]) g.end();
}

function tributaries(scene: Section, axis: (u: number) => T.Vector3) {
  // Branches in the spaces between the plates in this section.
  return [
    [2, 1],
    [4, -1],
    [5, 1],
  ].map(([i, side]) => {
    const p = axis(i / 7),
      branch = new T.Group();
    const start = scene.group.children.length;
    const flow = channel(
      scene,
      "blood",
      (u) => v3((u - 1) * 56, 1.9 * sin(u * 6.28), 1.2 * cos(2 * pi * u)),
      3.25,
      10,
    );
    branch.add(...scene.group.children.slice(start));
    branch.position.set(p.x, p.y + side * 8, p.z + 3.1);
    branch.rotation.z = -side * pi * 0.5;
    scene.group.add(branch);
    return flow;
  });
}
// The gold overlay magnifies newly stored carbohydrate independently of
// older reserves so a small meal remains visible. Read grams from the model.
export function storageScene(muscle = false): InteriorScene {
  if (muscle) return muscleFuelScene();
  const scene = diorama(),
    { group, focus, pick, dispose } = scene;
  group.rotation.set(0.18, -0.15, -0.21);
  const axis = (u: number) =>
    v3((u - 0.5) * 224, 4.1 * sin(8 * u) + 0.96 * sin(18 * u), 4 + 0.81 * sin(9 * u));
  const flow = channel(scene, "blood", axis, 9.35, 24);
  fringe(scene, "tissue", 0x73323a);
  const branches = tributaries(scene, axis);
  liverSection(scene, axis);
  const ball = smallBall();
  const older = scatter(scene, "reserve", ball, tissue(0x886878, "fluid", 0.36), 1200);
  const deposits = scatter(scene, "glycogen", ball, spot(0xffc552, 0.36), 1600);
  const nuclei = scatter(scene, "glycogen", ball, spot(0xf48b24, 0.1), 190);
  const supply = scatter(scene, "glucose", ball, spot(0xffda77, 0.44), 190);
  const entering = scatter(scene, "glucose", ball, spot(0xffce4b, 0.7), 160);
  const proteins = scatter(scene, "action", new T.TorusGeometry(1, 0.24, 6, 16), spot(0x329f9c, 0.28), 126);
  const sites = Array.from({ length: 154 }, (_, i) => {
    const seed = i * 33.74;
    const side = i % 2 ? -1 : 1;
    const center = (((i * 5) % 7) + 0.5) / 7,
      near = axis(center);
    const a = noise(seed + 22) * 2 * pi;
    const x = near.x + cos(a) * (9 + 5.52 * noise(i));
    const p = axis(x / 224 + 0.5);
    const y = near.y + side * 29 + sin(a) * (9.1 + 6 * noise(17 + i));
    return { x, y, z: p.z + 2.72 + 0.89 * cos(seed), side, p };
  });
  // A granule cluster at a fixed site grows from a core as the timeline
  // advances. Replaying the same frame always gives the same distribution.
  function storeAt(amount: number, tagged: boolean) {
    const n = sites.length * sqrt(sat(amount));

    for (let j = 0; j < Math.ceil(n); j++) {
      const i = tagged ? j : sites.length - 1 - j;
      const { x, y, z } = sites[i];
      const r = (1.04 + 0.76 * noise(i + 5)) * Math.min(1, n - j) ** 0.33;
      const size = r * (tagged ? 1.08 : 0.83);
      const offset = tagged ? 0 : 1.76;
      if (tagged) nuclei.put(x, y, z, size, size, size * 0.89);
      for (let k = 0; k < (tagged ? 10 : 7); k++) {
        const a = k * 2.39996 + 13 * i;
        const dx = 0.43 + 0.7 * sqrt(k / 9);
        const s = size * (0.32 + 0.27 * noise(i + k * 33));
        const h = z + size * sqrt(max(0, 1 - dx * dx));
        (tagged ? deposits : older).put(
          x + offset + size * dx * cos(a),
          y + size * dx * sin(a),
          h - offset * 0.4,
          s,
          s,
          s,
        );
      }
    }
  }
  let time = 0,
    bloodTime = 0,
    prev: Frame | undefined;
  function update(f: Frame, dt: number, _breath: number, target: string) {
    focus(target);
    if (!dt && prev === f) return;
    time += dt;
    bloodTime += dt * 0.089;
    flow(bloodTime);
    for (const branch of branches) branch(bloodTime * 2.6);
    const { traced, other, change, source } = storageState(f, muscle);
    if (f !== prev) {
      storeAt(other / 285, false);
      storeAt(traced / 36, true);
      for (const s of [older, deposits, nuclei]) s.end();
    }
    prev = f;
    const n = Math.round(154 * sqrt(sat(source / 180)));
    for (let i = 0; i < n; i++) {
      const u = (noise(i + 3) + bloodTime) % 1;
      const p = axis(u);
      const r = (0.41 + 0.62 * noise(131 + i)) * sat(48 * min(u, 1 - u));
      supply.put(p.x, p.y + 6.71 * cos(i * 64 + 8 * u), p.z + 2.81 + 0.76 * cos(i * 24), r);
    }
    // Teal rings mark the strength of the liver's response.
    const active = sat((f.action - 1) / 2.34);
    const gates = Math.round(9 + 102 * active);
    for (let j = 0; j < gates; j++) {
      const site = sites[(j * 29) % sites.length],
        { p, x, side } = site;
      const scale = 0.72 + 0.24 * sin(3 * time + 43 * j) + 0.14 * active;
      const y = p.y + side * (10.6 + 0.29 * cos(time * 2.2 + 33 * j));
      const t = (time * 0.44 + noise(21 * j)) % 1;
      proteins.put(x, y + side * (1.2 + t * 6), p.z + 2.44, scale, scale, scale);
    }
    const count = Math.round(118 * sat(max(0, change) / 0.38));
    for (let i = 0; i < count; i++) {
      const site =
        sites[
          (i * 29) % Math.min(sites.length, Math.max(1, Math.ceil(sites.length * sqrt(sat(traced / 36)))))
        ];
      const { x, y, z, side, p } = site;
      const q = (noise(i + 413) + time * 0.58) % 1;
      const r = (0.65 + 0.43 * noise(i * 21)) * sin(pi * q) ** 0.45;
      entering.put(
        x - 0.72 * sin(6 * pi * q + i),
        p.y + side * 4 + (y - p.y - side * 4) * smooth(0, 1, q),
        z + 1 + 0.73 * sin(q * pi),
        r * 0.84,
        r * 1.7,
        r,
      );
    }
    for (const g of [supply, entering, proteins]) g.end();
  }
  return { group, update, pick, dispose };
}
