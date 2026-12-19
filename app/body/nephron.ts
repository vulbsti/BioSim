import * as T from "three";
import { diorama, tissue, sheet, v3, sin, cos, pi, noise, type InteriorScene } from "./tissue";
import { type Point, conduit, current } from "./ducts";
import { scatter, type Section } from "./cells";
import { waterState } from "./water";
import { transport } from "./renalTubule";
import { nephronRecovery } from "./nephronReturn";

// The vascular and urinary poles stay opposite one another. The rim
// retreats with the front of the capsule as the specimen opens.
function capsule(scene: Section) {
  const shell = sheet(42, 92),
    rim = sheet(92, 8);
  scene.add("filter", new T.Mesh(shell.g, tissue(0xbf6851, "mucosa", 0.41, 0.59)));
  scene.add("filter", new T.Mesh(rim.g, tissue(0xe7936a, "edge", 0.38, 0.47)));
  let prev = -1;
  return (opening: number) => {
    if (opening === prev) return;
    prev = opening;
    const top = 0.017 + 1.35 * opening;
    for (let i = 0; i <= shell.rows; i++) {
      const u = i / shell.rows,
        theta = pi * (1 - u) + top * u;
      for (let j = 0; j <= shell.columns; j++) {
        const a = (j * 2 * pi) / shell.columns;
        const notch = Math.pow(Math.abs(cos(a)), 24);
        const r = (26.38 + 1.1 * sin(3 * a - 0.2) + 0.6 * cos(7 * a)) * (1 - 0.064 * notch);
        const k = i * (shell.columns + 1) + j;
        const size = r * sin(theta) * (1 + 0.016 * sin(12 * a + theta));
        const x = -58 + size * cos(a),
          y = 23 + size * 0.931 * sin(a),
          z = -0.7 + 24 * cos(theta) - 9 * notch * opening;
        shell.points.setXYZ(k, x, y, z);
        const v = 0.81 + 0.13 * noise(71 + k) + 0.07 * cos(14 * a);
        shell.color.setXYZ(k, v, v, v);
        if (i === shell.rows)
          for (let n = 0; n <= 8; n++) {
            const b = (2 * pi * n) / 8,
              w = 1.14 * sin(b);
            rim.points.setXYZ(j * 9 + n, x + w * cos(a), y + w * sin(a), z + 1.17 * cos(b));
          }
      }
    }
    shell.finish();
    rim.finish();
  };
}

function curls() {
  const loops: Point[][] = [];
  // Each capillary arc starts at an incoming division and rejoins a
  // smaller outgoing vessel. Open gaps show filtrate entering the cup.
  for (let i = 0; i < 6; i++) {
    const angle = (i - 2.4) * 0.94;
    const x = cos(angle),
      y = sin(angle);
    const mid: Point = [-59 + 10 * x, 23 + 10 * y, 3.1 + 6.4 * cos(i * 4)];
    const points: Point[] = [
      [-72, 28, 2],
      [-65, 27, 3],
    ];
    for (let j = 0; j <= 16; j++) {
      const a = 2 * pi * (j / 16 - 0.5);
      points.push([
        mid[0] + x * (7.6 * cos(a) + 2 * sin(a * 4 + i)) - y * 5.8 * sin(a),
        mid[1] + y * (7.1 * cos(a) + 2 * sin(a * 4 + i)) + x * (6.1 + 1.25 * sin(i)) * sin(a),
        mid[2] + 3.35 * sin(a * 3 + i),
      ]);
    }
    points.push([-64, 20, 1], [-71, 19, 3]);
    loops.push(points);
  }
  return loops;
}

function glomerulus(scene: Section) {
  const open = capsule(scene);
  const supply: Point[] = [
    [-99, 37, 3],
    [-86, 32, 4],
    [-72, 28, 2],
  ];
  const blood = current(0x9e1926, 0xd33c36, 2.7);
  scene.add("blood", new T.Mesh(conduit(supply, 3.45, 44, 16), blood.paint));
  const capillary = current(0x9a2130, 0xe65742, 2.3);
  const loops = curls();
  const foot = scatter(
    scene,
    "filter",
    new T.SphereGeometry(1, 14, 10),
    tissue(0xb86877, "vessel", 0.34, 0.6),
    48,
  );
  const water = current(0x387b88, 0x86edf6, 2.7, 0.24);
  const origin = new T.Vector3(-58, 23, 2);
  for (let i = 0; i < loops.length; i++) {
    const points = loops[i];
    const g = conduit(points, (t) => 1.63 + 0.31 * sin(21 * t + i) + 0.16 * cos(38 * t), 122, 15);
    scene.add("filter", new T.Mesh(g, capillary.paint));
    const path = g.parameters.path;
    for (let k = 0; k < 6; k++) {
      const t = 0.19 + k * 0.109 + 0.048 * noise(i * 38 + k);
      const at = path.getPointAt(t),
        d = path.getTangentAt(t);
      foot.put(at.x + 0.56 * d.y, at.y - 0.56 * d.x, at.z + 1.45, 1.94, 1.02, 0.91, Math.atan2(d.y, d.x));
    }
    const p = v3(...points[10]);
    const edge = p.clone().sub(origin).normalize().multiplyScalar(21);
    edge.z = 1.3;
    const exit = origin.clone().add(edge);
    const mid = p.clone().lerp(exit, 0.57);
    mid.z += 2.45;
    scene.add(
      "filter",
      new T.Mesh(
        conduit([p.toArray(), mid.toArray(), exit.toArray()], (t) => 0.85 * (0.5 + sin(pi * t)), 22, 9),
        water.paint,
      ),
    );
  }
  foot.end();
  // The urinary space continues into the first section of tubule.
  for (const side of [-1, 1]) {
    const fluid: Point[] = Array.from({ length: 45 }, (_, i) => {
      const a = pi * (1 - i / 44);
      return [-58 + 21.51 * cos(a), 23 + side * 19.53 * sin(a), 1.6 + 2.13 * sin(a)] as Point;
    });
    scene.add(
      "filter",
      new T.Mesh(
        conduit(fluid, (t) => 1.57 + 1.26 * t, 92, 13),
        water.paint,
      ),
    );
  }
  return (dt: number, rate: number, gfr: number, cut: number) => {
    open(cut);
    blood.update(dt, 0.54, (1.1 * rate) / 60);
    capillary.update(dt, 0.39, (1.18 * rate) / 60);
    water.update(dt, (0.53 * gfr) / 120, (1.61 * gfr) / 120);
  };
}

export function nephronScene(): InteriorScene {
  const scene = diorama();
  const all = new Set<T.Material>();
  const tuft = glomerulus(scene),
    tubule = transport(scene, false, all),
    duct = transport(scene, true, all);
  const returnToBlood = nephronRecovery(scene, tubule.path, duct.path);
  return {
    ...scene,
    update(f, dt, _breath, target, opening) {
      const state = waterState(f);
      scene.focus(
        target,
        target === "tubule" ? all : target === "recovery" ? returnToBlood.receiver : undefined,
      );
      tuft(dt, f.heartRate, f.gfr, opening);
      tubule.update(opening, state, dt);
      duct.update(opening, state, dt);
      returnToBlood.update(dt, state, f.heartRate, opening);
    },
  };
}
