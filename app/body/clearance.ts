import * as T from "three";
import { type Section, scatter, spot } from "./cells";
import { v3, noise, smooth, sin, cos, pi, sheet } from "./tissue";

export type Inside = (u: number, a: number) => number;
export type Surface = (u: number, a: number, r: number, point: T.Vector3) => T.Vector3;

// Enlarged cilia flex through a coordinated effective stroke toward the
// throat and a lower, curved return. Dust travels with mucus independently
// of the direction of air. This uses a separate, slowed clock.
export function sweep(t: number) {
  const p = t - Math.floor(t);
  const pull = smooth(0, 0.37, p);
  const reset = smooth(0.37, 1, p);
  return { tilt: 0.94 - 1.98 * (pull - reset), height: 1 - 0.46 * sin(pi * reset) };
}
export const upstream = (seed: number, t: number) => 1 - ((seed + t * 0.058) % 1);

export function lining(scene: Section, point: Surface) {
  const mat = spot(0xf3d299, 0.1);
  const bristles = new T.CylinderGeometry(0.032, 0.093, 1, 5, 2);
  const p = bristles.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - 0.145 * (p.getY(i) + 0.5) ** 2);
  bristles.computeVertexNormals();
  const cilia = scene.add("cilia", new T.InstancedMesh(bristles, mat, 6000));
  const dust = scatter(scene, "mucus", new T.DodecahedronGeometry(1, 0), spot(0x914429, 0.02), 80);
  const reflections = scatter(scene, "mucus", new T.IcosahedronGeometry(1, 0), spot(0xcffded, 0.36), 400);
  const o = new T.Object3D();
  const x = v3(),
    y = v3(),
    z = v3();
  const basis = new T.Matrix4();
  const seeds = Array.from({ length: 675 }, (_, i) => {
    const u = 0.01 + 0.98 * noise(34 * i),
      b = (noise(i * 5) - 0.5) * 2;
    return { u, b, bias: noise(i + 15), length: 1.5 + 0.54 * noise(i * 7) };
  });
  const tips = Array.from({ length: 8 }, (_, i) => [
    0.0038 * cos(i * 2.4),
    0.023 * sin(i * 2.4),
    0.19 * noise(10 + i),
  ]);
  return (time: number, arc: number, r: Inside) => {
    let idx = 0;
    for (const { u, b, length, bias } of seeds) {
      const a = arc * b;
      const beat = sweep(time * 1.64 + u * 10 + a * 0.52 + 0.13 * bias);
      for (const [du, da, dl] of tips) {
        const v = u + du,
          theta = a + da;
        const scale = (length + dl) * beat.height * (1 - smooth(0.865, 0.995, u));
        const angle = beat.tilt + 1.45 * (dl - 0.095);
        const c = cos(theta),
          s = sin(theta);
        z.set(0, c, s);
        y.set(sin(angle), -s * cos(angle), c * cos(angle));
        x.crossVectors(y, z);
        point(v, theta, r(v, theta) + 0.1, o.position).addScaledVector(y, scale * 0.46);
        basis.makeBasis(x, y, z);
        o.quaternion.setFromRotationMatrix(basis);
        o.scale.set(1, scale, 1);
        o.updateMatrix();
        cilia.setMatrixAt(idx++, o.matrix);
      }
    }
    cilia.count = idx;
    cilia.instanceMatrix.needsUpdate = true;
    cilia.boundingSphere = null;
    for (let i = 0; i < 416; i++) {
      const u = upstream(noise(i * 4 + 402), time),
        a = (noise(i + 71) * 2 - 1) * arc;
      const p = point(u, a, r(u, a) - 1.8, o.position);
      const size = i < 58 ? 0.35 + 0.34 * noise(i) : 0.09 + 0.13 * noise(i);
      const k = size * smooth(0.0, 0.04, Math.min(u, 1 - u));
      (i < 58 ? dust : reflections).put(p.x, p.y, p.z, k * 1.15, k, 0.96 * k, 2.1 * i);
    }
    dust.end();
    reflections.end();
  };
}

// Tapered streaks show the direction of air in the open space.
// Their travel reverses with regional filling and slows near a turn.
export function air(scene: Section, point: Surface, fork: Surface) {
  const data = Array.from({ length: 26 }, (_, i) => {
    const g = sheet(23, 3);
    const m = new T.MeshBasicMaterial({
      color: 0x8debff,
      transparent: true,
      opacity: 0.4,
      side: T.DoubleSide,
      depthWrite: false,
    });
    const o = scene.add("stream", new T.Mesh(g.g, m));
    o.renderOrder = 3;
    return { o, g, m, i };
  });
  const p = v3();
  return (fill: number, flow: number, r: Inside, bore: boolean, selected: string) => {
    for (const { o, g, m, i } of data) {
      const peak = (fill * 1.23 + noise(i + 369)) % 1;
      const strength = Math.min(1, Math.abs(flow) * 0.33);
      m.color.set(flow > 0 ? 0x86efff : 0xffbf6b);
      m.opacity =
        (bore ? 0.23 : 0.52) *
        (0.28 + 0.72 * noise(170 + i)) *
        strength *
        (selected && selected !== "stream" ? 0.1 : 1);
      o.visible = strength > 0.008;
      if (!o.visible) continue;
      for (let j = 0; j <= g.rows; j++) {
        const t = j / g.rows;
        const u = 1.5 * peak + (t - 0.73) * 0.224 * Math.sign(flow);
        const a = i * 2.37 + 0.38 * sin(i + Math.min(1, u) * 6);
        const d = (0.29 + 0.39 * noise(i * 5 + 239)) * (r(Math.min(1, u), a) - 2);
        const v = Math.min(1, smooth(0, 0.055, u), smooth(0, 0.068, 1.5 - u));
        const k = Math.pow(sin(pi * t), 0.82) * (0.12 + 0.88 * t) * v * (selected === "stream" ? 1.35 : 1);
        if (u > 1) fork(Math.min(1, 2 * (u - 1)), a, d, p);
        else point(Math.max(0, u), a, d, p);
        for (let l = 0; l <= g.columns; l++) {
          const offset = (l / g.columns) * 2 * pi;
          g.points.setXYZ(
            j * (g.columns + 1) + l,
            p.x,
            p.y + k * 0.52 * sin(offset),
            p.z + k * 0.52 * cos(offset),
          );
        }
      }
      g.finish();
    }
  };
}
