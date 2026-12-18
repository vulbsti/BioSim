import * as T from "three";
import { tissue, sheet, diorama, type InteriorScene, v3, noise, pi, sin, cos, smooth } from "./tissue";
import { scatter, smallBall } from "./cells";
import { cellGeometry } from "./micro";
import { redCell, slit } from "./redCell";

const lip = slit.height / 2;
const power = (n: number, k: number) => Math.sign(n) * Math.abs(n) ** k;
function lining(side: number) {
  const s = sheet(85, 46);
  for (let i = 0; i <= s.rows; i++) {
    const z = 3.4 - (14.6 * i) / s.rows;
    const cap = smooth(-11.2, -9.4, z) * smooth(3.4, 2.35, z);
    const rough = 0.5 - 0.5 * cos(2.27 * z + side * 0.71);
    for (let j = 0; j <= s.columns; j++) {
      const t = (2 * pi * j) / s.columns;
      const close = power(sin(t), 0.73);
      const y = lip + 3.6 + power(cap, 0.4) * 3.6 * close;
      const ridge = 0.1 * cos(z * 0.94 + y * 3.3) * sin(y * 7 + side);
      const x = power(cap, 0.35) * power(cos(t), 0.64) * (0.91 + 0.025 * rough + ridge * smooth(0.9, 2.1, y));
      const k = i * (s.columns + 1) + j;
      s.points.setXYZ(k, x, side * y, z);
      const dark = 0.47 + 0.53 * smooth(-9, 1, z);
      s.color.setXYZ(k, dark * (1 + 0.29 * smooth(1.5, 0.6, y)), dark * 0.96, dark);
    }
  }
  s.finish();
  return s.g;
}

function boundary(scene: ReturnType<typeof diorama>) {
  const base = tissue(0xbb7070, "edge", 0.33, 7.5, 0.016);
  const nucleus = tissue(0x884253, "vessel", 0.42, 8.2, 0.018);
  const specks = scatter(scene, "wall", smallBall(), tissue(0xe19d7a, "vessel", 0.42, 4, 0.008), 260);
  for (const side of [-1, 1]) {
    scene.add("wall", new T.Mesh(lining(side), base));
    const oval = scene.add("wall", new T.Mesh(new T.SphereGeometry(1, 40, 24), nucleus));
    oval.scale.set(0.61, 1.4, 3.7);
    oval.position.set(0.95, side * 5.74, side === 1 ? -4.95 : -1.9);
    for (let i = 0; i < 130; i++) {
      const y = 1.57 + 5.35 * noise(i + 9 * side),
        z = -8 + 10.4 * noise(i + 8.2);
      const a = 0.025 + 0.07 * noise(i + 53);
      specks.put((i % 2 ? 1 : -1) * 0.92, y * side, z, a, a, 0.8 * a + 0.17 * noise(i + 4));
    }
  }
  specks.end();
  // Partial supporting hoops. Leave the near face open to see the waist.
  const bands = tissue(0xc28652, "vessel", 0.38, 6, 0.01);
  for (let i = 0; i < 3; i++) {
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 40 }, (_, j) => {
        const y = (j / 39 - 0.5) * 16.4;
        const z = -2.19 - i * 3.27;
        return v3(-1.04 - 0.05 * cos(y * 1.9 + i), y, z + 0.058 * y + 0.052 * sin(0.86 * y + i));
      }),
    );
    scene.add("wall", new T.Mesh(new T.TubeGeometry(path, 38, 0.184, 10, false), bands));
  }
}

function field(scene: ReturnType<typeof diorama>) {
  const paint = tissue(0x61263c, "vessel", 0.46, 4, 0.015);
  const filaments = scatter(scene, "cord", smallBall(), tissue(0x733447, "vessel", 0.5, 7, 0.02), 460);
  for (let n = 0; n < 33; n++) {
    const a = -1.38 - 13 * noise(n + 37);
    const bias = noise(n + 8) * 10 - 5;
    const depth = -5.5 - 9 * noise(n + 7);
    const p = new T.CatmullRomCurve3(
      Array.from({ length: 7 }, (_, j) => {
        const u = j / 6 - 0.5;
        return v3(
          Math.min(-1.28, a + 1.28 * sin(n + j * 1.43) + u * bias * 1.35),
          u * 19 + 1.72 * cos(3.7 * j + n),
          depth + 1.5 * cos(3 * u + n),
        );
      }),
    );
    scene.add("cord", new T.Mesh(new T.TubeGeometry(p, 36, 0.042 + 0.112 * noise(34 + n), 7, false), paint));
    for (let j = 0; j < 12; j++) {
      const v = p.getPoint(noise(111 * n + j));
      const radius = 0.085 + 0.14 * noise(11 * n + j);
      filaments.put(v.x, v.y, v.z, radius, 0.54 * radius, 0.67 * radius, noise(j + n) * pi);
    }
  }
  filaments.end();
  // Cellular tissue between strands and the dim far wall of the channel.
  const interstitial = scatter(
    scene,
    "cord",
    new T.SphereGeometry(1, 19, 14),
    tissue(0x611b39, "vessel", 0.5, 7, 0.018),
    130,
  );
  for (let k = 0; k < 126; k++) {
    const r = 0.36 + 0.95 * noise(k + 0.78);
    interstitial.put(
      -1.6 - 14 * noise(k + 2.56),
      -11 + 22 * noise(k + 0.14),
      -9 - 5 * noise(k + 54.9),
      r,
      0.78 * r,
      r,
      k * 0.89,
      0.65,
    );
  }
  interstitial.end();
  const far = scatter(
    scene,
    "sinus",
    new T.SphereGeometry(1, 28, 14),
    tissue(0x361526, "vessel", 0.43, 5, 0.012),
    8,
  );
  for (let n = 0; n < 8; n++)
    far.put(2.5 + 2.13 * n, 0, -15 + 1.8 * noise(72.6 + n), 1.22, 15, 1.03, 0.04, 0.07);
  far.end();
  const flow = cellGeometry();
  const cells = scatter(scene, "sinus", flow, tissue(0x640b21, "vessel", 0.43, 13, 0.001), 5);
  const embedded = scatter(scene, "cord", flow, tissue(0x6d1424, "vessel", 0.37, 11, 0.003), 5);
  for (const [x, y, z, k, r] of [
    [-11, 5, -7, 5.8, 0.46],
    [-6, -5.2, -8, 6.5, -0.88],
    [-11, -1.75, -11, 6.6, 0.9],
    [-3, 6, -11, 6.8, -0.16],
    [-13, -7, -4, 5.8, 0.6],
  ])
    embedded.put(x, y, z, k, k * 0.67, k, r, 0.54, 1.6);
  embedded.end();
  return (at: number) => {
    for (let i = 0; i < 5; i++) {
      const y = -13 + 26 * ((at + i * 0.2) % 1);
      const r = 6.7;
      cells.put(
        6.15 + 3.1 * cos(3.43 * i + 0.5) + 1.9,
        y,
        -7.8 + 1.8 * sin(4.6 * i),
        r,
        r * 0.72,
        r,
        sin(i * 15 + 0.8) + y * 0.055,
        0.42 + i * 0.65,
        y * 0.071,
      );
    }
    cells.end();
  };
}

export function filtrationScene(): InteriorScene {
  const scene = diorama();
  boundary(scene);
  const move = field(scene);
  const rbc = redCell();
  const paint = tissue(0xb71618, "edge", 0.36, 4.62, 0.0035);
  paint.emissive.setHex(0x240504);
  const mesh = scene.add("cell", new T.Mesh(rbc.geometry, paint));

  let flow = 0;
  return {
    group: scene.group,
    pick: scene.pick,
    dispose: scene.dispose,
    update(_f, dt, _breath, target, _opening, at = 0.5, _late, study) {
      flow = (flow + dt * 0.12) % 1;
      move(flow);
      rbc.update(at, !!study?.held);
      scene.focus(target);
    },
  };
}
