import * as T from "three";
import { atPhase, type HeartCycle } from "../simulation/heart";
import { transport } from "./beat";
import { noise } from "./tissue";

export type Ventricle = "lv" | "rv";

// Read the two endpoints from this ventricle. The left and right
// minima need not be simultaneous. Neither valve has to be open.
export function volumeStop(c: HeartCycle, side: Ventricle, full: boolean) {
  const amount = (full ? c.summary.endDiastolic : c.summary.endSystolic)[side];
  return { amount, phase: c.volume[side].indexOf(amount) / c.samples };
}

// A small sample of blood remaining near the tip, in atlas mm before
// wall deformation. Inflow and outflow unfold at different times.
// Advance an illustrative rolling current with both, with some slow
// drift between them. The direct passage to the outlet stays above it.
const space = {
  lv: { centre: new T.Vector3(34, -61, 13), along: new T.Vector3(11, -23, 16).normalize() },
  rv: { centre: new T.Vector3(9, -41, 43), along: new T.Vector3(14, -15, 22).normalize() },
};
const layout = (["lv", "rv"] as const).map((k) => {
  const { centre, along } = space[k],
    across = along
      .clone()
      .cross(new T.Vector3(0, 1, 0))
      .normalize();
  return { centre, along, across, normal: across.clone().cross(along) };
});
export const retainedCount = 37;

export function retainedBlood(
  mesh: T.InstancedMesh,
  c: HeartCycle,
  side: Ventricle,
  t: number,
  scratch: T.Object3D,
) {
  const left = side === "lv",
    { centre, along, across, normal } = layout[left ? 0 : 1];
  const incoming = transport(c, left ? "mitral" : "tricuspid", t).progress;
  const outgoing = transport(c, left ? "aortic" : "pulmonary", t).progress;
  const roll = 2 * Math.PI * (0.18 * t + 0.44 * incoming + 0.38 * outgoing);
  const spread = c.summary.endDiastolic[side] - c.summary.endSystolic[side];
  const empty = Math.max(
    0,
    Math.min(1, (c.summary.endDiastolic[side] - atPhase(c.volume[side], t)) / Math.max(1, spread)),
  );
  for (let i = 0; i < retainedCount; i++) {
    const start = 2 * Math.PI * noise(i + 92);
    const a = start + roll;
    const radial = 0.45 + 0.55 * noise(141 + i);
    const x = radial * Math.cos(a),
      z = radial * Math.sin(a);
    // Spread the sample through the depth of the blood space. Cells
    // near the narrow tip have less room to turn than those above it.
    const near = i % 3 === 0;
    const d = near ? -5 + 3 * z : left ? -1 + 4.1 * z : 0.35 + 2.45 * z;
    const offset = noise(i + 752) - 0.5;
    const width = (near ? 7 : 6) * offset + (left ? 2.14 : 1.98) * x;
    const w = (left ? -2 : -1) + width * (left && d > 0 ? 1 - 0.08 * d : 1);
    const drift = (noise(i + 393) - 0.5) * (near ? 11 : 9.7) + 1.27 * Math.cos(a + start);
    const lower = left
      ? Math.max(-7.22 + 0.21 * d, drift - 1.63 - 4.12 * empty)
      : drift + 0.36 - 1.51 * empty;
    scratch.position
      .copy(centre)
      .addScaledVector(along, d)
      .addScaledVector(across, w)
      .addScaledVector(normal, lower);
    scratch.rotation.set(
      0.82 + 0.55 * Math.cos(a) + start * 0.74,
      0.46 * Math.sin(a * 2) + start,
      a + 0.1 * i,
    );
    const size = 0.29 + 0.23 * noise(i + 729);
    scratch.scale.set(size, 0.84 * size, size * 0.95);
    scratch.updateMatrix();
    mesh.setMatrixAt(i, scratch.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}
