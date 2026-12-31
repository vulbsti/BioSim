import * as T from "three";
import model from "./oxidase.json" with { type: "json" };
import { backbone, motor } from "./atp";
import { tempo } from "./mitochondrion";
import { scatter, smallBall, spot, type Section } from "./cells";
import { v3, diorama, noise, sin, cos, pi, smooth, type InteriorScene } from "./tissue";

const drive = v3(6.4, 1.27, 0),
  accept = v3(-9, -0.35, 0.42);
function surface(scene: Section) {
  const caps = scatter(scene, "fold", new T.SphereGeometry(1, 8, 5), spot(0xa75b50, 0.06), 4800);
  const chains = scatter(scene, "fold", new T.CylinderGeometry(0.8, 1, 1, 4), spot(0x59334b, 0.04), 9600);
  // A cut across a patch of the crista. Its matrix face is uppermost.
  for (let i = 0; i < 60; i++)
    for (let j = 0; j < 29; j++) {
      const x = (i - 29.5) * 0.69 + 0.05 * cos(i + j),
        z = (j - 16) * 0.68 + 0.05 * sin(j * 3 + i);
      if (Math.hypot(x / 21, z / 11) > 1 || Math.hypot(x - 7.6, z) < 4.6 || Math.hypot(x + 9, z) < 4.6)
        continue;
      if ((z > 0 && x > -13.2 && x < -4.9) || (z > 0 && x > 4 && x < 13.7)) continue;
      const y =
        0.53 +
        1.05 * sin(0.144 * x) +
        0.22 * sin(z * 0.71 + 0.23 * x) -
        0.25 * cos(x * 0.54 + z * 0.66) +
        0.06 * noise(i + j * 7);
      const tilt = -0.16 * cos(x * 0.144) + 0.058 * cos(x * 2 + z);
      for (const sign of [-1, 1]) {
        const q = sign * 1.7;
        caps.put(x - q * sin(tilt), y + q, z, 0.344, 0.331, 0.34);
        for (const k of [-1, 1])
          chains.put(x - 0.5 * q * sin(tilt) + 0.14 * k, y + 0.5 * q, z, 0.118, 1.67, 0.11, tilt);
      }
    }
  caps.end();
  chains.end();
}
function complexIV(scene: Section) {
  for (const [keys, color] of [
    ["A", 0x824fc0],
    ["B", 0xc6b7ff],
    ["CDEF", 0x7657a8],
    ["GHIJKLMN", 0x926cd1],
  ] as const) {
    const g = backbone(keys.split("").flatMap((k) => model[k as keyof typeof model]));
    const m = spot(color, 0.098);
    m.side = T.DoubleSide;
    const mesh = scene.add("chain", new T.Mesh(g, m));
    mesh.position.copy(accept);
  }
}
function transport(scene: Section) {
  const proton = scatter(scene, "ions", smallBall(), spot(0xffa652, 0.71), 26);
  const water = scatter(scene, "water", smallBall(), spot(0x4abdfc, 0.81), 8);
  const white = scatter(scene, "water", smallBall(), spot(0xeafaff, 0.37), 14);
  // Show the terminal reduction and the distinct pumped protons. The path
  // through complex IV is enlarged to the front of the ribbon for visibility.
  const pump = new T.CatmullRomCurve3([
    v3(-7, 8, 4.9),
    v3(-6.8, 4, 3.7),
    v3(-6.94, 0.8, 3.42),
    v3(-7, -4.6, 3.1),
    v3(-8, -7.4, 1.02),
  ]);
  return (turns: number, single = false) => {
    for (let j = 0; j < (single ? 1 : 2); j++) {
      const u = single ? Math.min(1, turns * 2) : (turns * 2 + j / 2) % 1;
      const a = smooth(0, 0.47, u),
        b = smooth(0.52, 1, u);
      const x = -9.23 - 4 * (1 - a) - 4.6 * b,
        y = 0.34 + 8.3 * (1 - a) - 2.2 * b,
        z = 4.51 + 2 * (1 - a) + 2.1 * b;
      const f = single ? 1 : smooth(0, 0.08, u) * (1 - smooth(0.9, 1, u));
      for (const k of [-1, 1]) {
        const d = (0.43 + 1.1 * b) * k;
        const xx = x + d * cos(5 * u),
          yy = y + d * sin(5 * u);
        water.put(xx, yy, z, 0.574 * f);
        const r = 0.314 * f * (single ? smooth(0.4, 0.5, u) : smooth(0.435, 0.555, u));
        for (const s of [-1, 1]) white.put(xx + 0.55 * s, yy + 0.39 * k, z + 0.13, r);
      }
    }
    for (let i = 0; i < 8; i++) {
      const t = (turns + i / 8) % 1;
      const p = pump.getPoint(t);
      proton.put(p.x, p.y, p.z, 0.32 * smooth(0, 0.11, t) * (1 - smooth(0.88, 1, t)));
    }
    // The lumen contains a shared pool. No individual proton is tagged
    // as travelling directly from one of the proteins to the other one.
    for (let j = 0; j < 13; j++) {
      const t = turns * 2 * pi + 4 * j;
      proton.put(
        -11.8 + 1.98 * j + 1.28 * sin(t),
        -5.92 + 1.35 * cos(t) + 1.17 * sin(j * 14),
        1.94 * sin(j * 4.2 + t),
        0.261,
      );
    }
    proton.end();
    water.end();
    white.end();
  };
}
export function cristaScene(): InteriorScene {
  const scene = diorama(),
    { group, pick, dispose } = scene;
  surface(scene);
  complexIV(scene);
  const turn = motor(scene, drive),
    couple = transport(scene);
  let clock = 0;
  return {
    group,
    pick,
    dispose,
    update(f, dt, _breath, target, _open, phase = 0, _late, study) {
      const single = study?.musclePower !== undefined;
      clock = single || study?.cellFuel ? phase : (clock + dt * tempo(f.muscleUse) * 0.32) % 1;
      scene.focus(target);
      couple(clock, single);
      turn(clock);
    },
  };
}
