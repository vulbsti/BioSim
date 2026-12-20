import * as T from "three";
import { glucoseShapes } from "./starch";
import { scatter, smallBall, spot, type Section } from "./cells";
import { sin, pi, v3, smooth, noise, tissue } from "./tissue";

// Two schematic alternating-access carriers in the cut face. Their sizes and
// the ring have been enlarged independently of the surrounding cell.
function carrier(scene: Section, inlet: boolean) {
  const x = inlet ? -1.65 : 2.55,
    y = inlet ? 0.48 : -11.98;
  const key = inlet ? "entry" : "export";
  const wall = tissue(inlet ? 0x289d90 : 0x8b539f, "vessel", 0.29, 2);
  wall.emissive.set(inlet ? 0x06352f : 0x3d193d);
  const tips = spot(inlet ? 0x7efbe2 : 0xf4bef5, 0.26);
  const petals = scatter(scene, key, new T.CapsuleGeometry(1, 2.2, 5, 12), wall, 20);
  const binding = scatter(scene, key, smallBall(), tips, 20);
  return (t: number) => {
    const mid = inlet ? 0.3 : 0.66,
      u = smooth(mid - 0.135, mid + 0.14, t);
    for (const s of [-1, 1])
      for (const edge of [-1, 1]) {
        const gate = edge > 0 ? 1 - u : u;
        const angle = s * edge * (0.48 - 0.84 * gate);
        for (let i = 0; i < 4; i++) {
          const a = x + s * (1.38 + 0.39 * gate + 0.47 * sin(i * 1.04));
          const b = y + edge * (1.09 + 0.31 * sin(i));
          const z = 1.87 - i * 0.87;
          petals.put(a, b, z, 0.64, 0.78, 0.58, angle, 0.12 * sin(i));
          binding.put(a - edge * 1.23 * sin(angle), b + 1.29 * edge, z, 0.39, 0.48, 0.44, angle);
        }
      }
    petals.end();
    binding.end();
  };
}

const keys = [
  [0, -32, 12, -1],
  [0.17, -6, 7, 0.55],
  [0.23, -1.7, 3.57, 1.35],
  [0.3, -1.65, 0.28, 1.5],
  [0.395, -1.65, -3.35, 1.42],
  [0.495, 0.7, -5.2, 2.04],
  [0.57, 2.53, -8.53, 1.3],
  [0.66, 2.55, -11.98, 1.78],
  [0.76, 3.1, -15.7, 1.44],
  [0.835, 4.65, -20, 1.7],
  [0.91, 13.4, -20.65, 1.68],
  [1, 33, -20.7, 1.64],
];
const path = new T.CatmullRomCurve3(keys.map(([, x, y, z]) => v3(x, y, z)));
export function renalSugar(t: number) {
  const k = keys.findIndex((p) => p[0] > t);
  if (k < 1) return path.getPoint(t < 0 ? 0 : 1);
  return path.getPoint((k - 1 + (t - keys[k - 1][0]) / (keys[k][0] - keys[k - 1][0])) / (keys.length - 1));
}

// Sodium leaves the entry carrier on the same side as glucose. Skirt the
// nucleus toward the sodium pump instead of following glucose to GLUT2.
const toPump = new T.CatmullRomCurve3([
  renalSugar(0.34).add(v3(0.13, 0.9, 0.89)),
  v3(-0.22, -3.14, 2.25),
  v3(-0.21, -7.7, 1.98),
  v3(-2.99, -9.57, 1.71),
  v3(-4.47, -11.66, 1.42),
  v3(-4.52, -14.65, 0.89),
]);
export function renalSodium(t: number) {
  return t <= 0.34 ? renalSugar(t).add(v3(0.13, 0.9, 0.89)) : toPump.getPoint(Math.min(1, (t - 0.34) / 0.31));
}
export const filteredRings = (load: number) => Math.min(44, Math.max(0, Math.round(load / 7.5)));

export function transportSugar(scene: Section) {
  const entry = carrier(scene, true),
    exit = carrier(scene, false);
  const gold = spot(0xffcf40, 0.52),
    oxygen = spot(0xf45f25, 0.39);
  const shape = glucoseShapes(5.65);
  const primary = scene.add("glucose", new T.Mesh(shape.skeleton, gold));
  const other = scene.add("glucose", new T.Mesh(shape.oxygen, oxygen));
  const key = new T.PointLight(0xffbe54, 17, 7.7, 1.7);
  scene.group.add(key);
  const sm = glucoseShapes(2.02);
  const rings = scatter(scene, "glucose", sm.skeleton, gold, 44);
  const tips = scatter(scene, "glucose", sm.oxygen, oxygen, 44);
  const blue = scene.add("sodium", new T.Mesh(new T.SphereGeometry(0.61, 20, 16), spot(0x88edff, 0.45)));
  const pump = scene.add(
    "sodium",
    new T.Mesh(new T.TorusGeometry(0.83, 0.37, 11, 19), tissue(0xc55729, "vessel")),
  );
  pump.position.set(-4.47, -12.25, 0.97);
  return (t: number, load: number) => {
    entry(t);
    exit(t);
    const p = renalSugar(t);
    key.position.copy(p);
    key.position.z += 1;
    for (const m of [primary, other]) {
      m.position.copy(p);
      m.scale.setScalar(1.06 + 0.18 * sin(t * pi));
      m.rotation.set(0.32 * sin(17 * t), 0.25 * sin(t * 33), t * 13);
    }
    blue.position.copy(renalSodium(t));
    blue.visible = t < 0.79;
    blue.scale.setScalar(1 - smooth(0.65, 0.76, t));
    pump.scale.setScalar(1 + 0.28 * sin(pi * smooth(0.5, 0.64, t)));
    const n = filteredRings(load);
    for (let i = 0; i < n; i++) {
      const u = (noise(i * 31 + 43) + 1.83 * t) % 1;
      const y = 6.4 + 12 * noise(95 + i * 21);
      const z = -2 - 5.1 * noise(120 + i * 14);
      const size = (0.87 + 0.14 * sin(i)) * Math.min(1, u * 28, (1 - u) * 28);
      for (const m of [rings, tips])
        m.put(
          68 * (u - 0.5),
          y + 0.48 * sin(i + 13 * t),
          z,
          size,
          size,
          size,
          i + 7 * t,
          0.47 * sin(i + 8 * t),
          0.13,
        );
    }
    rings.end();
    tips.end();
  };
}
