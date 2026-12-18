import * as T from "three";
import { sheet, diorama, tissue, noise, v3, sin, cos, pi, sat, type InteriorScene } from "./tissue";
import { axis, nearby, sheath, contractile } from "./myofibrils";
import { capillary } from "./fibreCapillary";
import type { Section } from "./cells";

// One slow illustrative shortening when the exercise input is active.
// The model estimates aggregate oxygen use. It has no motor-unit timing.
// Preserve volume for a representative cylindrical fibre.
export function shortening(effort: number, phase: number) {
  const wave = Math.pow(Math.max(0, sin(2 * pi * phase)), 2);
  const long = 1 - (effort > 0 ? 0.142 : 0) * wave;
  return { long, width: 1 / Math.sqrt(long) };
}
function contents(scene: Section) {
  const sites: T.Vector3[] = [];
  const gold = tissue(0xf6a34f, "mucosa", 0.37, 9, 0.022);
  const pores = tissue(0x704467, "vessel", 0.39, 7, 0.035);
  const grain = new T.SphereGeometry(1, 24, 16);
  for (let i = 0; i < 4; i++) {
    const x = [-3.9, 2.76, 4, -1.84][i],
      a = [1.35, -1.17, 0.52, -1.23][i];
    const nucleus = scene.add("nucleus", new T.Mesh(grain, pores));
    nucleus.position.set(x, axis(x) + 1.5 * sin(a), 1.5 * cos(a));
    nucleus.scale.set(0.56, 0.125, 0.145);
    nucleus.rotation.z = 0.05;
  }
  const fold = tissue(0xffda93, "vessel", 0.37, 5, 0.019);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 8; i++) {
      if ((i === 7 && row === 0) || (i === 6 && row === 2)) continue;
      const k = row * 8 + i;
      const x = -4.32 + i * 1.2 + 0.16 * sin(6.62 * k + row) + 0.31 * sin(i * 2.1 + row * 5);
      const a = 0.74 - row * 0.76 + 0.246 * cos(i * 4.6 + k * 0.3);
      const y = axis(x) + 1.47 * sin(a),
        z = 1.47 * cos(a);
      if (row === 0) sites.push(v3(x, y, z + 0.07));
      const sx = 0.27 + 0.24 * noise(k + 1),
        r = 0.097 + 0.059 * noise(k + 2);
      const g = sheet(36, 14);
      for (let j = 0; j <= g.rows; j++) {
        const t = j / g.rows;
        const f = sin(t * pi) * 0.85 + 0.15;
        const bend = sin(6.28 * t + k) * 0.05;
        for (let m = 0; m <= g.columns; m++) {
          const v = (2 * pi * m) / g.columns;
          const rad = r * Math.pow(sin(t * pi), 0.58) * (1 + 0.13 * sin(t * 15 + v + k));
          const index = j * (g.columns + 1) + m;
          g.points.setXYZ(index, x + sx * (t * 2 - 1), y + bend + rad * sin(v), z + rad * cos(v));
          g.color.setXYZ(index, 0.9 * f, 0.88 * f, 0.81 * f);
        }
      }
      g.finish();
      // Neighbouring strands constrain their angles. Tilt along the sheath.
      const rot = new T.Quaternion().setFromAxisAngle(
        v3(0, -sin(a), cos(a)),
        0.43 * sin(k * 6.05 + 1) + 0.24 * cos(k * 3.72),
      );
      const orient = (g: T.BufferGeometry) => {
        g.translate(-x, -y, -z).applyQuaternion(rot).translate(x, y, z);
        const p = g.getAttribute("position");
        // Keep organelles inside the curved sheath through the entire cut.
        for (let k = 0; k < p.count; k++) {
          const h = axis(p.getX(k)),
            u = p.getY(k) - h,
            w = p.getZ(k);
          const f = Math.min(1, 1.665 / Math.hypot(u, w));
          p.setY(k, h + u * f);
          p.setZ(k, w * f);
        }
        return g;
      };
      orient(g.g);
      scene.add("mitochondria", new T.Mesh(g.g, gold));
      // Fold highlights can be seen through the enlarged outer membrane.
      const curve = Array.from({ length: 44 }, (_, j) => {
        const t = 0.1 + (0.8 * j) / 43;
        const v = sin(t * pi * 15) * 0.91;
        const rad = r * Math.pow(sin(t * pi), 0.58);
        return v3(x + sx * (t * 2 - 1), y + 0.05 * sin(6.28 * t + k) + rad * sin(v), z + rad * cos(v));
      });
      scene.add(
        "mitochondria",
        new T.Mesh(orient(new T.TubeGeometry(new T.CatmullRomCurve3(curve), 65, 0.016, 5)), fold),
      );
    }
  }
  return sites;
}
export function fibreScene(): InteriorScene {
  const scene = diorama();
  nearby(scene);
  contractile(scene);
  const open = sheath(scene),
    sites = contents(scene);
  const blood = capillary(scene, sites);
  const { group, pick, dispose } = scene;
  let clock = 0;
  return {
    group,
    pick,
    dispose,
    update(f, dt, _breath, target, opening) {
      clock = (clock + dt / 3.1) % 1;
      const { long, width } = shortening(f.exercise, clock);
      group.scale.set(long, width, width);
      open(sat(opening));
      scene.focus(target);
      blood(f, dt, target);
    },
  };
}
