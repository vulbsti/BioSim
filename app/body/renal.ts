import * as T from "three";
import { diorama, tissue, sheet, smooth, bump, sin, cos, pi, noise, type InteriorScene } from "./tissue";
import { type Point, conduit, current } from "./ducts";
import { renalReady, renalIllustration, referenceKidney } from "./kidneyAtlas";
import { waterState } from "./water";
import { scatter, smallBall } from "./cells";

// Seventeen transverse sections per kidney in local mm. Each row is
// [medial edge, lateral edge, anterior/posterior radius]. Coordinates
// run from inferior to superior, with the hilum to the left before
// orientation. Round the section edges and open the notch at the hilum.
// Both interiors use representative collecting systems.
const leftProfiles = [
  // BodyParts3D FJ3145
  [0, 0, 0],
  [-14, 14, 9.7],
  [-20, 21, 13.3],
  [-23, 24, 15.4],
  [-23.6, 25.8, 16.6],
  [-21.9, 27.5, 17],
  [-17.8, 28.7, 17.5],
  [-15.6, 28.7, 18],
  [-14.6, 28.5, 18],
  [-17, 27.9, 18.3],
  [-23.5, 26, 17.5],
  [-28.1, 24.7, 16.7],
  [-28.6, 22.8, 16],
  [-28.7, 19.9, 14.6],
  [-26.9, 16.3, 12.8],
  [-22, 11.9, 9.2],
  [-5.5, -5.5, 0],
];
const rightProfiles = [
  // FJ3147
  [-8.8, -8.8, 0],
  [-20.2, 9.9, 11.8],
  [-24.3, 18.2, 15.4],
  [-26.8, 21.5, 17.5],
  [-28.4, 23.5, 18.9],
  [-27.9, 25.1, 20.1],
  [-24, 26.4, 19.7],
  [-19.2, 27.1, 20.5],
  [-15.2, 27.8, 19.9],
  [-14.3, 28.5, 20.1],
  [-18.7, 27.2, 18.9],
  [-24, 24.5, 18.5],
  [-26.5, 22.3, 18.4],
  [-26.9, 18.9, 17.1],
  [-25.4, 14.3, 15],
  [-21.2, 7.2, 12],
  [-8.8, -8.8, 0],
];
function outline(t: number, right: boolean) {
  const profiles = right ? rightProfiles : leftProfiles;
  const row = t * 16,
    i = Math.min(Math.floor(row), 15),
    f = row - i;
  const sample = (axis: number) => {
    const a = profiles[i][axis],
      b = profiles[i + 1][axis];
    if (!i) return a + (b - a) * Math.sqrt(f);
    if (i === 15) return b + (a - b) * Math.sqrt(1 - f);
    const prev = profiles[i - 1][axis],
      next = profiles[i + 2][axis];
    return a + 0.5 * f * (b - prev + f * (2 * prev - 5 * a + 4 * b - next + f * (3 * (a - b) + next - prev)));
  };
  const l = sample(0),
    r = sample(1);
  return { x: (l + r) / 2, w: (r - l) / 2, h: sample(2), y: (t - 0.5) * 106 };
}
function envelope(scene: ReturnType<typeof diorama>, right: boolean) {
  const shell = sheet(94, 100),
    side = sheet(94, 10),
    plane = sheet(144, 102);
  scene.add("cortex", new T.Mesh(shell.g, tissue(0x923739, "muscle", 0.38, 0.74)));
  const rim = scene.add("cortex", new T.Mesh(side.g, tissue(0xb46651, "edge", 0.48, 2)));
  scene.add("cortex", new T.Mesh(plane.g, tissue(0xb95543, "edge", 0.48, 0.69)));
  for (let i = 0; i <= plane.rows; i++) {
    const t = i / plane.rows,
      p = outline(t, right);
    for (let j = 0; j <= plane.columns; j++) {
      const k = i * (plane.columns + 1) + j,
        u = j / plane.columns,
        s = 2 * u - 1,
        x = p.x + p.w * s;
      const basin = 1 - smooth(0.87, 1.1, Math.hypot((x + 8) / 15, p.y / 32) + sin(1.7 * x + p.y) * 0.042);
      const edge = smooth(0.91, 0.99, Math.hypot(s * 0.95, (2 * t - 1) * (0.95 - 0.68 * Math.abs(s))));
      const f = 0.92 + 0.18 * noise(k) + 0.044 * sin(3 * x + sin(2 * p.y));
      plane.points.setXYZ(k, x, p.y, (noise(615 + k) - 0.5) * 0.093 - 0.34 * basin);
      plane.color.setXYZ(
        k,
        f * (1 + 0.5 * basin + 0.35 * edge),
        f * (1 + 1.7 * basin + 0.02 * edge),
        f * (1 + 1.22 * basin),
      );
    }
  }
  plane.finish();
  let previous = -1;
  return (opening: number) => {
    if (previous === opening) return;
    previous = opening;
    const a = opening * pi;
    rim.visible = opening > 0.001 && opening < 0.999;
    for (let i = 0; i <= shell.rows; i++) {
      const p = outline(i / shell.rows, right);
      const edge = p.x + p.w * cos(a);
      for (let j = 0; j <= shell.columns; j++) {
        const angle = a + ((2 * pi - a) * j) / shell.columns,
          k = i * (shell.columns + 1) + j;
        const relief = 1 + 0.009 * sin(0.39 * p.y + 4 * angle) + 0.007 * sin(0.74 * p.y + 11 * angle);
        const tint = 0.89 + 0.18 * sin(0.12 * p.y + cos(4 * angle)) + 0.065 * sin(3.5 * angle - 0.53 * p.y);
        shell.points.setXYZ(k, p.x + p.w * cos(angle) * relief, p.y, p.h * sin(angle) * relief);
        shell.color.setXYZ(k, tint, 0.83 * tint + 0.14, tint);
      }
      for (let j = 0; j <= side.columns; j++) {
        const s = j / side.columns,
          k = i * (side.columns + 1) + j;
        side.points.setXYZ(k, edge + 0.14 * sin(s * pi), p.y, p.h * sin(a) * s);
        side.color.setXYZ(k, 0.96, 0.94 - 0.23 * s, 0.81 - 0.19 * s);
      }
    }
    shell.finish();
    side.finish();
  };
}

// The base of each medullary pyramid faces the cortex. The papilla
// converges on a cup of the collecting system, toward the renal hilum.
type Pyramid = [number, number, number, number, number];
const leftPyramids: Pyramid[] = [
  [-20, 30, -12, 20, 6.5],
  [-14, 41, -7, 26, 6.4],
  [1, 42, -3, 27, 7],
  [13, 33, 1, 21, 6.6],
  [18, 21, 4, 14, 6.6],
  [21, 8, 6, 6, 6.1],
  [21, -6, 6, -4, 6],
  [19, -19, 5, -13, 6.6],
  [13, -32, 2, -22, 7],
  [2, -43, -3, -27, 6.5],
  [-12, -37, -7, -23, 7],
  [-16, -23, -8, -14, 6],
];
function pyramid([x, y, cx, cy, w]: Pyramid, index: number) {
  const g = sheet(39, 32),
    length = Math.hypot(cx - x, cy - y),
    sx = (cy - y) / length,
    sy = (x - cx) / length;
  for (let i = 0; i <= g.rows; i++) {
    const u = i / g.rows;
    for (let j = 0; j <= g.columns; j++) {
      const k = i * (g.columns + 1) + j,
        v = j / g.columns,
        s = v * 2 - 1;
      const a = s * (w * (1 - u) ** 0.79 + 1.14) * (0.78 + 0.22 * smooth(0, 0.19, u));
      const depth = 1.15 * sin(pi * v) ** 0.42;
      const t = u + (1 - u) * 0.19 * s * s;
      const ridge = sin(v * 67 + index + 0.5 * sin(4 * u)) * 0.19 + noise(j + 41 * index) * 0.23;
      const z = 0.27 + depth + 0.1 * ridge + 0.14 * u + 0.065 * noise(k);
      g.points.setXYZ(k, x + (cx - x) * t + sx * a, y + (cy - y) * t + sy * a, z);
      const tint = 0.69 + ridge + 0.07 * noise(k + 5);
      const tip = smooth(0.65, 1, u);
      g.color.setXYZ(k, tint * (0.85 + tip), tint * (0.86 + 1.6 * tip), tint * (0.8 + 1.1 * tip));
    }
  }
  g.finish();
  return g.g;
}

// Fit the bases of the pyramids between the cortex and sinus in the
// wider inferior pole and narrower superior pole of the right kidney.
const rightPyramids: Pyramid[] = [
  [-18, 30, -11, 20, 6.2],
  [-14, 41, -7, 26, 6.6],
  [-1, 42, -4, 27, 6.2],
  [11, 33, 1, 21, 6.3],
  [18, 21, 4, 14, 6.6],
  [21, 8, 6, 6, 6.1],
  [19, -6, 5, -4, 6],
  [17, -19, 4, -13, 6.6],
  [10, -32, 2, -22, 7],
  [-2, -43, -4, -27, 6.6],
  [-16, -37, -9, -23, 7],
  [-20, -23, -10, -14, 6.1],
];
function kidneySection(right: boolean): InteriorScene {
  const scene = diorama(),
    open = envelope(scene, right),
    pyramids = right ? rightPyramids : leftPyramids;
  scene.group.name = right ? "Right kidney" : "Left kidney";
  scene.group.position.set(right ? -9 : 9, 1, 0);
  if (right) scene.group.scale.set(-1, 104.3 / 106, 1);
  const medulla = current(0x8e3c33, 0xffb45b, 1.75, 0.43, true);
  const cup = current(0xd59356, 0xffd365, 2.4);
  const pipe = current(0xd49250, 0xfcc952, 3.3);
  const arterial = current(0x9d1d22, 0xef4234, 1.7);
  const vein = tissue(0x534366, "vessel", 0.32, 0.89);
  const fat = scatter(scene, "cups", smallBall(), tissue(0xdc9a5f, "vessel", 0.45, 0.91), 165);
  function add(id: string, pts: Point[], radius: number | ((t: number) => number), mat: T.Material, n = 36) {
    return scene.add(id, new T.Mesh(conduit(pts, radius, n, 12), mat));
  }
  // The branches connect to three larger cups, then converge on the pelvis.
  const hub: Point = [-14, -3, 2.6],
    upper: Point = [-6, 16, 2],
    mid: Point = [-3, 1, 2],
    lower: Point = [-5, -16, 2];
  pyramids.forEach((data, i) => {
    const [, , cx, cy] = data,
      node = cy > 9 ? upper : cy < -9 ? lower : mid;
    scene.add("medulla", new T.Mesh(pyramid(data, i), medulla.paint));
    add(
      "cups",
      [[cx, cy, 1.8], [(cx + node[0]) / 2 + 0.8 * sin(i * 7), (cy + node[1]) / 2, 2.5], node],
      (t) => 1.05 + 1.54 * bump(t * 5) + 0.63 * t,
      cup.paint,
    );
    const prev = pyramids[i - 1];
    if (!prev || i === 1 || i === 11) return;
    const [a, b] = data,
      x = (a + prev[0]) / 2,
      y = (b + prev[1]) / 2;
    const fork: Point = [(cx + prev[2]) * 0.5, (cy + prev[3]) * 0.5, 2.1];
    const end: Point = [x, y, 1.65];
    add(
      "blood",
      [node, fork, [(x + fork[0]) / 2, (y + fork[1]) / 2, 1.64], end],
      (t) => 0.62 - 0.35 * t,
      arterial.paint,
      22,
    );
    for (const [xb, yb] of [data, prev]) {
      add(
        "blood",
        [end, [(x + xb) / 2, (y + yb) / 2, 1.65], [xb, yb, 1.5]],
        (t) => 0.33 - 0.24 * t,
        arterial.paint,
        14,
      );
    }
  });
  for (let i = 0; i < 164; i++) {
    const t = noise(230 + i) * 2 - 1;
    fat.put(
      -8 + (noise(820 + i) - 0.5) * (20 - 12 * t * t),
      t * 27,
      noise(i + 13) * 0.85,
      1.2 + noise(999 + i),
      1.7 + 2 * noise(827 + i),
      0.66,
    );
  }
  fat.end();
  add("cups", [upper, [-8, 8, 2.4], hub], (t) => 2.2 + t * 1.7, cup.paint);
  add("cups", [lower, [-9, -9, 3.1], hub], (t) => 2.3 + 2.1 * t, cup.paint);
  add("cups", [mid, [-8, 0, 2.9], hub], (t) => 2.2 + 2.6 * t, cup.paint);
  const ureter = add(
    "ureter",
    [hub, [-19, -7, 2.85], [-25, -17, 3], [-27, -31, 2.8], [-33, -46, 3.3], [-32, -58, 3]],
    (t) => 2.1 + 2.5 * bump(t * 5.4),
    pipe.paint,
    72,
  );
  const trunk: Point = [-18, 3, 5];
  add("blood", [[-50, 10, 4], [-38, 7, 4.1], [-29, 5.5, 3.2], trunk], (t) => 3 - 0.9 * t, arterial.paint);
  add(
    "blood",
    [
      [-14, 4, 3.5],
      [-22, 3, 8],
      [-34, 0, 7.3],
      [-50, 0.5, 8],
    ],
    (t) => 1.8 + 1.85 * t,
    vein,
  );
  for (const point of [upper, mid, lower]) {
    add("blood", [trunk, [-11, point[1] * 0.5 + 2, 5.7], point], (t) => 1.56 - 0.94 * t, arterial.paint);
    add("blood", [point, [-10, point[1] * 0.62 + 1.7, 6.1], [-18, 3, 8]], (t) => 0.44 + 0.68 * t, vein);
  }
  const base = ureter.geometry.attributes.position.array.slice(),
    positions = ureter.geometry.attributes.position;
  let travel = 0;
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick: scene.pick,
    update(f, dt, _, target, opening) {
      const state = waterState(f);
      scene.focus(target.startsWith("pyramid-") ? "medulla" : target);
      open(opening);
      const strength = state.outflow;
      medulla.update(dt, 0.13 + strength * 0.56, 1.43 * strength);
      cup.update(dt, 0.12 + strength * 0.86, 1.9 * strength);
      pipe.update(dt, 0.15 + strength * 0.8, 2 * strength);
      arterial.update(dt, 0.35, (1.21 * f.heartRate) / 60);
      travel = (travel + dt * strength * 0.79) % 1;
      for (let i = 0; i <= 72; i++) {
        const center = ureter.geometry.parameters.path.getPointAt(i / 72);
        const r =
          1 + 0.36 * strength * bump((i / 72 - travel) * 10) - 0.2 * bump((i / 72 - travel + 0.09) * 18);
        for (let j = 0; j <= 12; j++) {
          const k = i * 13 + j;
          positions.setXYZ(
            k,
            center.x + (base[3 * k] - center.x) * r,
            center.y + (base[3 * k + 1] - center.y) * r,
            center.z + (base[3 * k + 2] - center.z) * r,
          );
        }
      }
      positions.needsUpdate = true;
    },
  };
}

export function kidneyScene(reference = false): InteriorScene {
  const group = new T.Group();
  const built = new Map<boolean, InteriorScene>();
  let active: InteriorScene | undefined;
  return {
    group,
    update(f, dt, breath, target, opening, _elapsed, _delay, study) {
      const right = study?.kidneySide === "right";
      let section = built.get(right);
      if (!section) {
        section =
          reference && renalReady() && !renalIllustration() ? referenceKidney(right) : kidneySection(right);
        built.set(right, section);
        group.add(section.group);
      }
      if (active !== section) {
        if (active) active.group.visible = false;
        active = section;
        active.group.visible = true;
      }
      active.update(f, dt, breath, target, opening, _elapsed, _delay, study);
    },
    pick: (ray) => active?.pick(ray),
    dispose() {
      for (const scene of built.values()) scene.dispose();
    },
  };
}
