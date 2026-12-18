import * as T from "three";
import { cellGeometry, bloodLoad } from "./micro";
import { scatter, smallBall, type Section } from "./cells";
import { v3, sin, cos, pi, sat, smooth, tissue, noise } from "./tissue";
import { axis } from "./myofibrils";
import type { Frame } from "./model";

const at = (x: number) => v3(x, axis(x) + 2.15 + 0.066 * sin(x * 2.4), 0.41 + 0.23 * cos(x * 1.13));
const track = (path: (x: number) => T.Vector3) =>
  new T.CatmullRomCurve3(Array.from({ length: 55 }, (_, i) => path(-5.48 + (10.96 * i) / 54)));
const amt = (x: number) => sat(x / 10.96 + 0.5);
function channels(scene: Section, profile: T.CatmullRomCurve3) {
  const inner = tissue(0x8f3040, "vessel", 0.39, 6, 0.036);
  const wall = new T.TubeGeometry(profile, 96, 0.43, 43);
  // Retain the wall behind the red cells and a small part of its rim.
  const opened = wall.toNonIndexed();
  wall.dispose();
  const idx: number[] = [];
  const n = opened.getAttribute("normal");
  for (let i = 0; i < n.count; i += 3) if (n.getZ(i) < 0.19) idx.push(i, i + 1, i + 2);
  opened.setIndex(idx);
  scene.add("vessel", new T.Mesh(opened, inner));
  const lip = tissue(0xf59c86, "vessel", 0.45, 6, 0.036);
  const nucleus = tissue(0x693a5e, "vessel", 0.45, 6, 0.036);
  const form = new T.SphereGeometry(1, 18, 12);
  for (const sign of [-1, 1]) {
    const seam = track((x) => at(x).add(v3(0, 0.41 * sign, 0.071)));
    scene.add("vessel", new T.Mesh(new T.TubeGeometry(seam, 95, 0.035, 9), lip));
    for (let k = 0; k < 5; k++) {
      const p = scene.add("vessel", new T.Mesh(form, nucleus));
      p.scale.set(0.244, 0.043, 0.053);
      p.position.copy(seam.getPointAt(0.11 + k * 0.18 + 0.036 * sign));
      p.position.z += 0.026;
      p.rotation.z = 0.1 * cos(k * 27);
    }
  }
  const gauze = new T.MeshPhongMaterial({
    color: 0xe89e8b,
    transparent: true,
    depthWrite: false,
    opacity: 0.106,
    shininess: 30,
  });
  scene.add("", new T.Mesh(new T.TubeGeometry(profile, 82, 0.432, 20), gauze));
  const border = tissue(0xa33746, "vessel", 0.4, 6, 0.036);
  for (const side of [-1, 1]) {
    const extra = track((x) =>
      v3(x, axis(x) + side * (1.89 + 0.17 * sin(x * 2.3)), -0.77 - 0.33 * cos(1.7 * x)),
    );
    scene.add("vessel", new T.Mesh(new T.TubeGeometry(extra, 95, 0.143, 12), border));
  }
  const lower = track((x) => v3(x, axis(x) - 1.85 + 0.094 * sin(x * 3.37), 0.39 + 0.29 * cos(1.3 * x)));
  scene.add("vessel", new T.Mesh(new T.TubeGeometry(lower, 142, 0.143, 14), border));
}
export function capillary(scene: Section, sites: T.Vector3[]) {
  const channel = track(at);
  channels(scene, channel);
  const form = cellGeometry();
  const warm = new T.Color(0xe52e22),
    dark = new T.Color(0x780d26);
  const count = 14;
  const cells = Array.from({ length: count }, () =>
    scene.add("cells", new T.Mesh(form, new T.MeshStandardMaterial({ roughness: 0.32, side: T.DoubleSide }))),
  );
  const gas = scatter(scene, "oxygen", smallBall(), new T.MeshBasicMaterial({ color: 0x87f8ff }), count * 10);
  const blur = scatter(
    scene,
    "oxygen",
    smallBall(),
    new T.MeshBasicMaterial({
      color: 0x68e3ff,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    count * 5,
  );
  let travel = 0,
    clock = 0;
  function pair(p: T.Vector3, r: number, i: number, spread: number) {
    const a = i * 6.81 + clock * 5;
    const x = 0.032 * r * cos(a),
      y = 0.032 * r * sin(a);
    gas.put(p.x + x, p.y + y, p.z, 0.037 * r);
    gas.put(p.x - x, p.y - y, p.z, 0.037 * r);
    blur.put(p.x, p.y, p.z, 0.123 * r * spread);
  }
  const p = v3();
  return (f: Frame, dt: number, target: string) => {
    clock += dt;
    travel = (travel + dt * (0.069 + 0.043 * Math.sqrt(f.muscleFlow))) % 1;
    const focus = target === "oxygen" ? 1.3 : 1;
    const incoming = bloodLoad(f, true, 0).pairs,
      leaving = bloodLoad(f, true, 1).pairs;
    // Each released pair starts at the moving cell, passes through the
    // wall and ends beside a mitochondrion. A displayed pair stands for
    // a fraction of a load, never for a particular oxygen molecule.
    for (const [i, m] of cells.entries()) {
      const t = (i / count + travel) % 1;
      m.position.copy(channel.getPointAt(t));
      const edge = smooth(0, 0.035, Math.min(t, 1 - t));
      const r = 0.662 * edge;
      m.scale.set(r, r * 0.88, r);
      m.rotation.set(
        0.54 + 0.22 * sin(clock * 1.6 + i * 2),
        0.36 * sin(clock + i),
        -0.34 + 0.36 * sin(i * 5.7 + clock * 2),
      );
      m.material.color.copy(dark).lerp(warm, bloodLoad(f, true, t).tint ** 1.7);
      for (let j = 0; j < incoming; j++) {
        const turn = i * 1.45 + (j * 2 * pi) / incoming;
        const offset = v3(0.144 * cos(turn), 0.104 * sin(turn), 0.253);
        if (j < leaving) {
          pair(p.copy(m.position).add(offset), 0.76 * edge * focus, i + j, 0.91);
          continue;
        }
        const k = 2 + ((i * 7 + j * 11) % 4);
        const goal = sites[k];
        const release = amt(goal.x) - 0.058 + 0.077 * noise(2 * i + 7 * j);
        const q = (t - release) / 0.185;
        if (q >= 1) continue;
        if (q <= 0) {
          pair(p.copy(m.position).add(offset), 0.76 * edge * focus, i + j, 0.95);
          continue;
        }
        p.copy(channel.getPointAt(release))
          .add(offset)
          .lerp(goal, smooth(0, 1, q));
        const d = sin(pi * q);
        p.x += d * (0.097 * sin(q * 13 + i) + 0.17);
        p.y += d * 0.066 * cos(q * 18 + 5 * i);
        p.z += d * (0.22 + 0.14 * cos(q * 12 + i));
        pair(p, focus * (0.76 + 0.44 * d) * (1 - smooth(0.85, 1, q)), i + j, 1.15);
      }
    }
    gas.end();
    blur.end();
  };
}
