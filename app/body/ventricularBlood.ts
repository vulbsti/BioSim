import * as T from "three";
import { valveOrigin, valveNormal } from "../pulse/valveSeat";
import { pulmonaryTurn } from "../pulse/pulmonaryPath";
import { atPhase, type HeartCycle, type Valve } from "../simulation/heart";
import { transport } from "./beat";
import { noise } from "./tissue";

export type Ventricle = "lv" | "rv";
export const bloodRoom = (key: string) =>
  key === "lv-blood" || key === "lv-cell"
    ? "lv"
    : key === "rv-blood" || key === "rv-cell"
      ? "rv"
      : key === "la-blood"
        ? "la"
        : key === "ra-blood"
          ? "ra"
          : undefined;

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
// The map and the turning sample point to the same part of the
// chamber. This is a regional landmark, not a tracked cell.
export function tipCentre(p: T.Vector3, side: Ventricle) {
  p.copy(space[side].centre);
}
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
  return { centre, along, across, normal, roll, empty, left };
}

// A sweeping path between the two valve samples, in the coordinate system
// of the ventricular blood casts. The right outflow bends up in front of
// the inlet. Neither stream has to visit the tip before ejection.
const V = T.Vector3;
function seat(k: Valve, depth: number) {
  return valveOrigin(k).addScaledVector(valveNormal(k), depth);
}
const steps = 80;
function bend(points: T.Vector3[]) {
  const arc = new T.CatmullRomCurve3(points);
  return { arc, ...arc.computeFrenetFrames(steps, false) };
}
export const turns = {
  lv: bend([
    seat("mitral", 11),
    new V(20, -46, -9),
    new V(25, -50, 1),
    new V(25, -44, 7),
    new V(20, -34, 3.7),
    new V(12, -26, -1),
    seat("aortic", -12),
  ]),
  rv: bend([
    seat("tricuspid", 11),
    new V(-6.6, -43.1, 24.3),
    new V(-2, -43, 32),
    pulmonaryTurn(),
    new V(2, -25, 25),
    new V(0.1, -20, 22),
    seat("pulmonary", -12),
  ]),
};
export const currentCapacity = 256;
export const turnRadius = (u: number) => 3.15 + 3.4 * Math.sin(Math.PI * u);
const across = new V(),
  up = new V();
const smooth = T.MathUtils.smoothstep;
export function ventricularCurrent(
  mesh: T.InstancedMesh,
  c: HeartCycle,
  side: Ventricle,
  phase: number,
  scratch: T.Object3D,
) {
  const left = side === "lv",
    t = phase === 1 ? 0 : phase;
  const incoming = transport(c, left ? "mitral" : "tricuspid", t).progress;
  const outlet = left ? "aortic" : "pulmonary";
  const outgoing = transport(c, outlet, t).progress;
  const stroke = Math.max(1, c.passed[outlet][c.samples]);
  const { arc, normals, binormals } = turns[side];
  // Measure along the stream in stroke volumes. Inflow pushes on the
  // upstream end, ejection draws on the downstream end. At constant
  // volume the sample can still turn. This is an illustration of mixing,
  // not a prediction of an individual cell's residence time.
  const held = c.volume[side][0] / stroke + incoming - outgoing;
  const full = c.summary.endDiastolic[side] / stroke;
  const perStroke = Math.max(
    1,
    Math.min(Math.round(1.12 * stroke), Math.floor((currentCapacity - 2) / full)),
  );
  const roll = 2 * Math.PI * (0.18 * t + 0.44 * incoming + 0.38 * outgoing);
  let n = 0;
  for (
    let i = Math.floor(-incoming * perStroke);
    i < (held - incoming) * perStroke && n < currentCapacity;
    i++
  ) {
    const j = (i + perStroke) % perStroke;
    const u = ((i + 0.08 + 0.84 * noise(j + 646)) / perStroke + incoming) / held;
    if (u <= 0 || u >= 1) continue;
    const at = u * steps,
      h = Math.min(steps - 1, Math.floor(at));
    across.lerpVectors(normals[h], normals[h + 1], at - h);
    up.lerpVectors(binormals[h], binormals[h + 1], at - h);
    const radial = Math.sqrt(noise(j + 785));
    const spin = noise(j + 378) * 2 * Math.PI;
    const angle = spin + roll + u * 2.8;
    const r = turnRadius(u) * radial;
    arc
      .getPointAt(u, scratch.position)
      .addScaledVector(across, r * Math.cos(angle))
      .addScaledVector(up, r * Math.sin(angle));
    scratch.rotation.set(angle + u * 3.2, spin + u * 1.6, 0.87 * Math.sin(roll) + spin * 0.4);
    const size = (0.36 + 0.245 * noise(j + 61)) * smooth(u, 0, 0.12) * smooth(1 - u, 0, 0.14);
    scratch.scale.set(size, 0.84 * size, 0.93 * size);
    scratch.updateMatrix();
    mesh.setMatrixAt(n++, scratch.matrix);
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
  return { incoming, held, roll };
}
