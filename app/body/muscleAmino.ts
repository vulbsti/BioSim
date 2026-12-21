import * as T from "three";
import { channel, scatter, smallBall, spot, type Section } from "./cells";
import { ribosomeEnvelope } from "./ribosome";
import { v3, diorama, pi, sin, cos, sat, smooth, tissue, sheet, noise, type InteriorScene } from "./tissue";
import type { Frame } from "./model";

type Supply = Pick<Frame, "muscleAminoBlood" | "muscleAmino" | "proteinStored" | "proteinGain">;
// Smooth response curves keep tiny early contributions legible without
// assigning any mass to an individual cell or strand.
export function muscleAminoState(f: Supply) {
  const load = (amount: number, scale: number) => 1 - Math.exp(-Math.max(0, amount) / scale);
  return {
    plasma: load(f.muscleAminoBlood, 123),
    free: load(f.muscleAmino, 2110),
    deposit: load(f.proteinStored, 0.218),
    flux: load(f.proteinGain, 9.6),
  };
}
type SupplyVisual = ReturnType<typeof muscleAminoState>;
const bed = (x: number) => v3(x, 30.1 + 1.2 * sin(0.093 * x) + 1.1 * cos(0.21 * x), 1.6 * sin(0.116 * x));
const fibre = (x: number) => 12 + 1.48 * sin(0.127 * x) + 0.46 * cos(0.301 * x);
const length = 140;
const lane = (i: number) => [-54.4, -30.5, -2.1, 25.8, 52.9][i + 2];
function backdrop(scene: Section) {
  // Striated myofibrils lie under the subsarcolemmal space. Offset
  // adjacent strips while keeping their dark Z lines aligned.
  for (let i = 0; i < 6; i++) {
    const strip = sheet(162, 22);
    for (let a = 0; a <= strip.rows; a++) {
      const x = length * (a / strip.rows - 0.5);
      for (let b = 0; b <= strip.columns; b++) {
        const theta = (pi * b) / strip.columns;
        const n = a * (strip.columns + 1) + b;
        const r = 6.6 + 0.27 * sin(0.046 * x + i) + 0.18 * cos(17 * theta + i);
        const y = fibre(0.72 * x) - 6 - 10.1 * i + r * cos(theta);
        const p = (x + 5 * sin(0.026 * y) + 0.29 * i) / 28.6;
        const band = Math.abs(p - Math.round(p)),
          z = 1 - 0.75 * Math.exp(-1650 * band * band);
        const c =
          z * (0.08 + 0.075 * (1 - smooth(0.14, 0.23, band)) + 0.025 * noise(b)) * (0.24 + 0.76 * sin(theta));
        strip.points.setXYZ(n, x, y, -17 + r * sin(theta) + 1.4 * cos(i + 3.1));
        strip.color.setXYZ(n, c, c * 0.86, c * 1.34);
      }
    }
    strip.finish();
    scene.add("bundle", new T.Mesh(strip.g, tissue(0xb7617c, "muscle", 0.53, 0.84, 0.072)));
  }
  const collagen = tissue(0xc58287, "vessel", 0.46, 0.61, 0.055);
  for (let j = 0; j < 13; j++) {
    const thread = Array.from({ length: 49 }, (_, i) => {
      const x = length * (i / 48 - 0.5);
      return v3(
        x,
        fibre(x) + 5 + 3.26 * sin(x * 0.056 + j * 2.2) + 0.47 * cos(x * 0.42 + j),
        -14 + 3.82 * sin(j + x * 0.08),
      );
    });
    scene.add(
      "membrane",
      new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(thread), 93, 0.12 + 0.26 * noise(j), 6), collagen),
    );
  }
}
const positions = [-59, -45, -21, 0, 14, 33, 58];
function membrane(scene: Section) {
  // A sloping section through the bilayer, continuous behind the
  // carriers. The lipids and carriers are enlarged relative to blood.
  const heads = scatter(
    scene,
    "membrane",
    new T.SphereGeometry(1, 12, 8),
    tissue(0xe8a27b, "fluid", 0.39, 0.62, 0.062),
    1300,
  );
  const tails = scatter(scene, "membrane", smallBall(), tissue(0x9e5562, "vessel", 0.47), 1300);
  for (let i = 0; i < 108; i++)
    for (let j = 0; j < 6; j++) {
      const x = (i / 107 - 0.5) * length + (j % 2) * 0.42,
        y = fibre(x) - 0.095 * j,
        z = 3 - j * 2.33;
      if (j < 3 && positions.some((g) => Math.abs(g - x) < 4.06)) continue;
      for (const sign of [-1, 1]) {
        const q = 0.94 + 0.2 * noise(i + j * 99 + sign);
        heads.put(x, y + sign * 1.43, z, 0.59 * q, 0.55 * q, 0.92 * q, 0.08 * sin(x));
        tails.put(x, y + sign * 0.61, z, 0.33, 0.93, 0.57, 0.18 * sin(0.42 * i + 2 * j));
      }
    }
  heads.end();
  tails.end();
}
// A pair of rocking domains, open on only one side at a time.
// This is an alternating-access illustration. It does not identify a
// specific transporter or allocate movement to an amino acid species.
function carriers(scene: Section) {
  const gate = scatter(
    scene,
    "gate",
    new T.SphereGeometry(1, 16, 11),
    tissue(0x429486, "vessel", 0.38, 0.68, 0.08),
    200,
  );
  const rim = scatter(
    scene,
    "gate",
    new T.SphereGeometry(1, 15, 10),
    tissue(0x6deac0, "fluid", 0.45, 0.71, 0.09),
    200,
  );
  const place = (x: number, t: number) => {
    const s = 1 - 2 * smooth(0.465, 0.578, t) + 2 * smooth(0.8, 0.944, t);
    for (const side of [-1, 1])
      for (let j = 0; j < 7; j++) {
        const a = (pi * j) / 6;
        const y = fibre(x);
        const lean = 0.13 * cos(0.47 * x) + 0.04 * sin(j + side * x);
        const z = 1.6 + 3 * cos(a) + 0.38 * sin(0.94 * x + j);
        const rot = lean - side * (0.33 * s + 0.18 * cos(j + x));
        const X = x + side * (1.4 + 1.54 * sin(a));
        gate.put(
          X,
          y + 0.44 * sin(3 * j),
          z,
          1.26,
          3.1 + 1.19 * sin(2.5 * j + 0.4 * x),
          1.14,
          rot,
          0.19 * sin(j),
        );
        for (const edge of [-1, 1])
          rim.put(
            X - edge * 3 * rot,
            y + edge * (2.74 + 0.54 * sin(j + x)),
            z,
            1.13,
            1.37 + 0.41 * sin(4 * j + x),
            1.12,
            rot,
            0.21 * sin(j),
          );
      }
  };
  return {
    place,
    end() {
      gate.end();
      rim.end();
    },
  };
}
function amino(scene: Section, id: string) {
  const core = scatter(scene, id, new T.SphereGeometry(1, 13, 9), spot(0xffad36, 0.36), 112);
  const acid = scatter(scene, id, new T.SphereGeometry(1, 11, 8), spot(0xff764d, 0.35), 112);
  const head = scatter(scene, id, smallBall(), spot(0xffe498, 0.4), 112);
  function put(p: T.Vector3, r: number, a: number) {
    if (r < 0.023) return;
    const { x, y, z } = p;
    core.put(x, y, z, r);
    acid.put(x + 1.03 * r * cos(a), y + 1.03 * r * sin(a), z + 0.29 * r, 0.72 * r);
    head.put(x + 0.94 * r * cos(a + 2.1), y + 0.94 * r * sin(a + 2.1), z + 0.65 * r, 0.6 * r);
  }
  return {
    put,
    colors: new Set([core.mesh, acid.mesh, head.mesh].flatMap((m) => m.material)),
    end() {
      core.end();
      acid.end();
      head.end();
    },
  };
}
function supply(scene: Section) {
  const blood = channel(scene, "blood", (t) => bed(length * (t - 0.5)), 7.53, 13, true);
  const plasma = amino(scene, "blood"),
    free = amino(scene, "free");
  const gate = carriers(scene);
  const point = v3();
  const run = (state: SupplyVisual, clock: number) => {
    blood(clock * 0.51);
    for (let j = 0; j < 34; j++) {
      const x = length * (((clock * 0.51 + (j + noise(j) * 0.9) / 34) % 1) - 0.5);
      const p = bed(x);
      p.y += 4.38 * sin(62 * j + clock * 6);
      p.z += 3.27 + 1.21 * cos(j * 14.7 + clock * 5);
      plasma.put(p, 0.99 * sat(34 * state.plasma - ((j * 13) % 34)), 1.64 * j + clock * 6);
    }
    for (let i = 0; i < positions.length; i++) {
      const x = positions[i],
        y = fibre(x);
      const t = (clock + noise(42 + i)) % 1;
      gate.place(x, t);
      const u = smooth(0.045, 0.454, t),
        v = smooth(0.55, 0.87, t);
      point.copy(bed(x));
      point.x -= 5.48 * (1 - u);
      point.y += (y - point.y) * u - 7.4 * v;
      point.x += 2.21 * v * sin(i * 31 + 6.7 * t);
      point.z = 3.56 - 0.74 * sin(pi * t) + 2.46 * v;
      const amount = sat(positions.length * state.free - ((i + 4) % 7));
      free.put(point, 1.32 * amount * smooth(0.002, 0.127, t) * (1 - smooth(0.88, 0.993, t)), (t + i) * 5);
    }
    gate.end();
    for (let i = 0; i < 34; i++) {
      const x = length * ((i + noise(57.4 - i)) / 34 - 0.5);
      const y = fibre(x) - 6 - 9.8 * noise(83 + i);
      point.set(
        x + 1.5 * cos(19 * i + clock * 2 * pi),
        y + 0.86 * sin(clock * 4 * pi + i),
        3.6 + 2.57 * sin(i * 4),
      );
      free.put(point, 0.93 * sat(34 * state.free - ((i * 23) % 34)), clock * 5 + 2 * i);
    }
    plasma.end();
    free.end();
  };
  return { run, free: free.colors };
}

function polysome(scene: Section) {
  const large = scatter(
    scene,
    "factory",
    ribosomeEnvelope("L", true),
    tissue(0xfff8ee, "edge", 0.43, 0.19, 0.06),
    5,
  );
  const small = scatter(
    scene,
    "factory",
    ribosomeEnvelope("S", true),
    tissue(0xe1ffff, "edge", 0.43, 0.19, 0.06),
    5,
  );
  const protein = scatter(scene, "chain", new T.SphereGeometry(1, 13, 9), spot(0xe9826e, 0.05), 525);
  const added = scatter(scene, "chain", new T.SphereGeometry(1, 13, 9), spot(0xffb734, 0.37), 525);
  const message = (x: number) =>
    v3(x, -3.05 + 2.92 * sin(0.105 * x) + 0.96 * cos(0.26 * x), 1 + 2.9 * cos(0.162 * x));
  const backbone = new T.CatmullRomCurve3(
    Array.from({ length: 97 }, (_, j) => message(length * (j / 96 - 0.5))),
  );
  scene.add(
    "factory",
    new T.Mesh(new T.TubeGeometry(backbone, 132, 0.46, 8), tissue(0xea766d, "vessel", 0.35)),
  );
  const bases = scatter(scene, "factory", new T.SphereGeometry(1, 12, 10), spot(0xe69c96, 0.08), 79);
  for (let i = 0; i < 78; i++) {
    const { x, y, z } = message(length * (i / 77 - 0.5));
    bases.put(x, y + 0.49, z, 0.53, 1.15, 0.56, 0.2 * sin(x), 0.47 * cos(i));
  }
  bases.end();
  return (state: SupplyVisual, clock: number) => {
    for (let i = -2; i <= 2; i++) {
      const t = clock * 2 * pi + 7 * i;
      const { x, y, z } = message(lane(i));
      const tilt = 0.15 * cos(i * 3.71) + 0.14,
        turn = 0.61 * sin(8 * i);
      const r = 0.073;
      const swing = 0.23 * cos(x * 0.105) - 0.19 * sin(x * 0.26),
        roll = pi + swing,
        shift = 0.085 * sin(t) * state.flux;
      large.put(x, y - 3.65, z, r, r, r, roll, tilt, turn);
      small.put(x, y - 3.65, z, r, r, r, roll + shift, tilt, turn);
      // The additional section appears nearest the exit, pushing the
      // older chain away as residue after residue joins. No accumulated
      // geometry or per-frame growth survives a backward seek.
      const original = 8 + Math.floor(15 * noise(106.1 + i));
      const length = original + 15 * state.deposit;
      for (let j = 0; j < Math.ceil(length); j++) {
        const n = length - j,
          reach = 1 - Math.exp(-n / 6);
        const a = n * (0.53 + 0.077 * sin(i * 5.7)) + 0.26 * sin(t + n * 0.23) * state.flux + 2 * i;
        const X =
          x +
          swing * 9 +
          reach * (2.07 * sin(a) + 2.94 * sin(n * 0.26 + 2.05 * i) + 0.91 * cos(i * 8)) +
          n * 0.175 * sin(3.9 * i);
        const Y = y - 10.87 - 0.6 * n + 0.8 * reach * cos(a);
        const Z = z + 2.1 + reach * (1.67 * cos(a) + 0.44 * cos(n * 0.73));
        const sample = j >= original ? added : protein;
        const size = 1.085 * (0.87 + 0.3 * noise(j + 3.19 * i)) * sat(n);
        sample.put(X, Y, Z, size);
        sample.put(X + 1.06 * sin(j * 19), Y - 0.5, Z + 0.78, 0.69 * size);
      }
    }
    large.end();
    small.end();
    protein.end();
    added.end();
  };
}
export function muscleAminoScene(): InteriorScene {
  const scene = diorama();
  backdrop(scene);
  membrane(scene);
  const flow = supply(scene),
    build = polysome(scene);
  let clock = 0.4;
  return {
    group: scene.group,
    pick: scene.pick,
    dispose: scene.dispose,
    update(f, dt, _breath, target) {
      clock += dt / 5.4;
      const state = muscleAminoState(f);
      flow.run(state, clock);
      build(state, clock);
      scene.focus(target, target === "gate" ? flow.free : undefined);
    },
  };
}
