import * as T from "three";
import { v3, pi, sin, cos, noise, diorama, smooth, type InteriorScene } from "./tissue";
import { type Section, scatter, spot, smallBall } from "./cells";
import { cristae, lamella, membranes, type Fold } from "./cristae";

function machinery(scene: Section, folds: Fold[], surfaces: Set<T.Material>[]) {
  const chain: T.Vector3[] = [],
    motors: T.Vector3[] = [];
  for (const [i, { at, side }] of folds.entries()) {
    const wall = scatter(scene, "chain", new T.IcosahedronGeometry(1, 1), spot(0x8550b6, 0.11), 72);
    const pump = scatter(scene, "chain", smallBall(), spot(0xb99bed, 0.07), 72);
    const base = scatter(scene, "motor", smallBall(), spot(0x399087, 0.12), 20);
    const heads = scatter(scene, "motor", smallBall(), spot(0x67eec5, 0.12), 20);
    for (const s of [wall, pump, base, heads]) {
      s.mesh.userData.crista = i + 1;
      surfaces[i].add(s.mesh.material as T.Material);
    }
    for (let k = 0; k < 5; k++) {
      const z = -0.8 + 0.405 * k;
      for (const sign of [-1, 1]) {
        const p = at(1, z, 0.86 * sign);
        base.put(p.x + sign * 0.045, p.y - 0.13 * side, p.z, 0.039, 0.17, 0.037, sign * side * 0.3);
        heads.put(p.x + sign * 0.09, p.y - 0.27 * side, p.z, 0.104, 0.104, 0.102);
        if (k === 4 && sign === 1) motors.push(p.add(v3(0.09, -0.27 * side, 0)));
        for (let m = 0; m < 3; m++) {
          const u = 0.22 + 0.28 * m + 0.066 * sin(2 * i + 3 * k);
          const q = at(u, z, sign);
          wall.put(q.x, q.y, q.z, 0.092, 0.125, 0.11, 0.32 * sin(m * 5 + i));
          const h = q.x + 0.077 * sign;
          pump.put(h, q.y + 0.033, q.z, 0.049, 0.093, 0.074);
          if (k === 4 && sign === 1 && m === 1) chain.push(q);
        }
      }
    }
    wall.end();
    pump.end();
    base.end();
    heads.end();
  }
  return { chain, motors };
}
function exchange(scene: Section, folds: Fold[], sites: ReturnType<typeof machinery>) {
  const water = scatter(scene, "water", smallBall(), spot(0x52c7ff, 0.88), 54);
  const hydrogen = scatter(scene, "water", smallBall(), spot(0xcff7ff, 0.61), 100);
  const h = scatter(scene, "ions", smallBall(), spot(0xffa34b, 0.85), 192);
  const atp = scatter(scene, "atp", smallBall(), spot(0xffdd65, 0.55), 66);
  const glow = scatter(
    scene,
    "chain",
    smallBall(),
    new T.MeshBasicMaterial({
      color: 0xd5baff,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      opacity: 0.41,
    }),
    36,
  );
  const p = v3();
  // A sampled complex at the front of each lamella. Illustrate oxygen
  // reduction on the matrix side and a separate proton return route.
  return {
    materials: [water, hydrogen, h, atp, glow].map((s) => s.mesh.material as T.Material),
    step: (clock: number, show: string, opening: number, active: number) => {
      // Keep the exaggerated transfer paths behind the intact membrane.
      const reveal = show ? 1 : smooth(0.1, 0.62, opening);
      for (const [i, { at, side }] of folds.entries()) {
        if (active && i + 1 !== active) continue;
        const a = active ? Math.min(1, 2 * clock) : (clock + noise(i + 2)) % 1,
          b = sites.chain[i],
          motor = sites.motors[i];
        const arrive = smooth(0.08, 0.47, a),
          leave = smooth(0.52, 0.96, a);
        const size = active
          ? 2.18 * (1 - 0.31 * smooth(0.42, 0.63, clock))
          : (show === "water" ? 1.46 : 1) * smooth(0.0, 0.08, a) * (1 - smooth(0.87, 0.98, a));
        p.copy(b);
        p.x += 0.1 + 0.23 * (1 - arrive) + 0.08 * leave;
        p.y += side * (0.52 * (1 - arrive) - 0.23 * leave);
        p.z += reveal * (0.18 + 0.57 * (1 - arrive) + 0.38 * leave) - 0.49 * (1 - reveal);
        for (const sign of [-1, 1]) {
          const t = (active ? 0.139 + 0.306 * leave : 0.062 + 0.134 * leave) * sign;
          const x = p.x + t * cos(7 * a + i),
            y = p.y + t * sin(7 * a + i);
          water.put(x, y, p.z, 0.074 * size);
          const r = 0.041 * size * (active ? smooth(0.4, 0.5, a) : smooth(0.44, 0.56, a));
          if (r > 0)
            for (const q of [-1, 1]) {
              const scale = active ? size / 2.18 : 1;
              hydrogen.put(
                x + (active ? 0.161 * scale : 0.077) * q,
                y + (active ? 0.084 * scale : 0.043) * sign,
                p.z + (active ? 0.089 * scale : 0.045),
                r,
              );
            }
        }
        glow.put(b.x, b.y, b.z, 0.18 + 0.13 * sin(a * pi) ** 10);
        for (let j = 0; j < 8; j++) {
          const t = ((active ? clock : a) + j / 8) % 1;
          const f = smooth(0.0, 0.22, t);
          const g = smooth(0.66, 0.85, t);
          const high = smooth(0.85, 0.999, t);
          p.copy(at(0.48 + 0.52 * smooth(0.2, 0.69, t), 0.98, 1.49 - 1.49 * f + g));
          p.z += 0.057 + 0.015 * sin(t * 34 + i);
          p.y -= (0.106 * g + 0.21 * high) * side;
          p.x += 0.1 * high;
          const r =
            (active ? 0.068 : show === "ions" ? 0.068 : 0.04) *
            smooth(0, 0.084, t) *
            (1 - smooth(0.94, 1, t));
          h.put(p.x, p.y, p.z, r);
        }
        const t = active ? smooth(0.715, 1, clock) : (a + 0.5) % 1;
        const r = active
          ? 0.109 * smooth(0.72, 0.78, clock)
          : (show === "atp" ? 0.08 : 0.06) * smooth(0.09, 0.24, t) * (1 - smooth(0.74, 1, t));
        for (let j = 0; j < 3; j++)
          atp.put(
            motor.x + 0.11 * sin(5 * t + i) + (active ? 0.164 : 0.08) * (j - 1),
            motor.y - side * t * (active ? 0.86 : 0.48),
            motor.z + 0.27 * t + 0.12,
            r,
          );
      }
      for (const s of [water, hydrogen, glow, atp, h]) s.end();
    },
  };
}
// Route speeds encode broad changes in the model's aggregate demand
// without assigning an absolute turnover rate to one cell.
export function tempo(use: number) {
  return use > 0 ? 0.21 + 0.34 * Math.sqrt(Math.min(1.35, use / 870)) : 0;
}
export function mitochondrion(): InteriorScene {
  const scene = diorama(0.21),
    { group, dispose } = scene;
  const cut = membranes(scene);
  const folds = Array.from({ length: 11 }, (_, i) => lamella(i));
  const surfaces = cristae(scene, folds);
  const { materials, step } = exchange(scene, folds, machinery(scene, folds, surfaces));
  for (const set of surfaces) for (const m of materials) set.add(m);
  let clock = 0,
    active = 0;
  return {
    group,
    pick(ray) {
      const hits = scene.hits(ray);
      const front = hits[0]?.object;
      if (active) {
        const unit = (
          hits.find((h) => h.object.userData.crista === active) ?? hits.find((h) => h.object.userData.crista)
        )?.object;
        if (unit) return "crista-" + unit.userData.crista;
      }
      return front?.userData.crista && front.name === "fold"
        ? "crista-" + front.userData.crista
        : front?.name;
    },
    dispose,
    update(f, dt, _breath, target, opening, phase, _late, study) {
      clock = study?.musclePower !== undefined ? (phase ?? 0.073) : (clock + dt * tempo(f.muscleUse)) % 1;
      active = study?.musclePower ?? 0;
      cut(opening);
      if (active) scene.focus("crista", surfaces[active - 1]);
      else scene.focus(target);
      step(clock, target, opening, active);
    },
  };
}
