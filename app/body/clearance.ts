import * as T from "three";
import { type Section, scatter, spot } from "./cells";
import { v3, noise, smooth, sin, cos, pi, sheet } from "./tissue";

export type Inside = (u: number, a: number) => number;
export type Surface = (u: number, a: number, r: number, point: T.Vector3) => T.Vector3;

// Enlarged cilia flex through a coordinated effective stroke toward the
// throat and a lower, curved return. Dust travels with mucus independently
// of the direction of air. Five illustrative strokes per replay let
// someone pause, rewind and pick the same patch on either half of a breath.
export function sweep(t: number) {
  const p = t - Math.floor(t);
  const pull = smooth(0, 0.37, p);
  const reset = smooth(0.37, 1, p);
  return { tilt: 0.94 - 1.98 * (pull - reset), height: 1 - 0.46 * sin(pi * reset) };
}
export const upstream = (seed: number, breaths: number) => 1 - ((seed + breaths / 6) % 1);

export function lining(scene: Section, point: Surface) {
  const mat = spot(0xffdfa3, 0.042);
  const bristles = new T.CylinderGeometry(0.026, 0.087, 1, 5, 5, true);
  const p = bristles.getAttribute("position");
  const tint = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5;
    p.setX(i, p.getX(i) - 0.26 * t * t * t);
    tint.setXYZ(i, 0.54 + 0.46 * t, 0.29 + 0.71 * t, 0.24 + 0.71 * t);
  }
  bristles.setAttribute("color", tint);
  mat.vertexColors = true;
  bristles.computeVertexNormals();
  const cilia = scene.add("cilia", new T.InstancedMesh(bristles, mat, 6000));
  // Irregular specks embedded at the top of the film. These are the
  // only free grains here, so a tap and a dragged breath track the same dust.
  const grain = new T.IcosahedronGeometry(1, 1),
    grit = grain.getAttribute("position");
  for (let i = 0; i < grit.count; i++) {
    const x = grit.getX(i),
      y = grit.getY(i),
      z = grit.getZ(i);
    const r = 0.85 + 0.25 * sin(15 * x + 2 * y + 7 * z) + 0.11 * cos(3 * x + 9 * y - 3 * z);
    grit.setXYZ(i, r * x, r * y, r * z);
  }
  grain.computeVertexNormals();
  const dirt = spot(0x793917, 0.007);
  dirt.roughness = 0.69;
  const dust = scatter(scene, "mucus", grain, dirt, 72);
  cilia.renderOrder = 1;
  dust.mesh.renderOrder = 3;
  const o = new T.Object3D();
  const x = v3(),
    y = v3(),
    z = v3();
  const basis = new T.Matrix4();
  const seeds = Array.from({ length: 428 }, (_, i) => {
    const u = 0.01 + 0.98 * noise(34 * i),
      b = (noise(i * 5) - 0.5) * 2;
    return { u, b, bias: noise(i + 15), length: 1.5 + 0.54 * noise(i * 7) };
  });
  const tips = Array.from({ length: 14 }, (_, i) => [
    0.00175 * Math.sqrt(i) * cos(i * 2.4),
    0.0095 * Math.sqrt(i) * sin(i * 2.4),
    0.19 * noise(10 + i),
  ]);
  return (phase: number, arc: number, r: Inside, target: string) => {
    // Keep the other half of the mechanism legible under selection.
    if (target === "mucus") mat.opacity = 0.56;
    if (target === "cilia") dirt.opacity = 0.74;
    let idx = 0;
    for (const { u, b, length, bias } of seeds) {
      const a = arc * b;
      const beat = sweep(phase * 5 - u * 10 + a * 0.52 + 0.13 * bias);
      for (const [du, da, dl] of tips) {
        const v = u + du,
          theta = a + da;
        const scale = (length + dl) * beat.height * (1 - smooth(0.865, 0.995, u));
        const angle = beat.tilt + 0.95 * (dl - 0.095);
        const c = cos(theta),
          s = sin(theta);
        z.set(0, c, s);
        y.set(sin(angle), -s * cos(angle), c * cos(angle));
        x.crossVectors(y, z);
        point(v, theta, r(v, theta) + 0.1, o.position).addScaledVector(y, scale * 0.46);
        basis.makeBasis(x, y, z);
        o.quaternion.setFromRotationMatrix(basis);
        o.scale.set(1 + 1.45 * (1 - beat.height), scale, 1);
        o.updateMatrix();
        cilia.setMatrixAt(idx++, o.matrix);
      }
    }
    cilia.count = idx;
    cilia.instanceMatrix.needsUpdate = true;
    cilia.boundingSphere = null;
    // Six successive samples per lane. A breath advances the film
    // by one spacing, so the full pattern is continuous across replay.
    for (let i = 0; i < 72; i++) {
      const lane = i % 12;
      const u = upstream(noise(lane * 4 + 402) + Math.floor(i / 12) / 6, phase),
        a = (noise(lane + 71) * 1.96 - 0.98) * arc;
      const p = point(u, a, r(u, a) - 1.74, o.position);
      const size = 0.245 + 0.27 * noise(lane + 1);
      const k = size * smooth(0, 0.04, u) * (1 - smooth(0.84, 0.97, u));
      dust.put(p.x, p.y, p.z, k * 1.32, k * 0.85, 0.82 * k, 2.1 * lane);
    }
    dust.end();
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
