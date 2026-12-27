import * as T from "three";
import { valveNormal, valveOrigin } from "../pulse/valveSeat";
import { atPhase, transport, type HeartCycle } from "../simulation/heart";
import { noise } from "./tissue";

const sides = (["mitral", "tricuspid"] as const).map((k) => {
  const valve = valveOrigin(k),
    z = valveNormal(k),
    x = new T.Vector3(0, 1, 0).cross(z).normalize();
  return { valve, z, x, y: z.clone().cross(x) };
});
export const atrialCount = 164;
// An enlarged sample turning on the atrial side of the leaflets.
// Bounds come from radial sections of the two atlas blood spaces.
// The separate through-flow sample takes over within the opening.
const seeds = Array.from({ length: atrialCount }, (_, i) => ({
  reach: Math.sqrt(noise(i * 1.8 + 64)),
  angle: noise(i + 7.17) * 2 * Math.PI,
  depth: noise(i + 85.1) * 2 * Math.PI,
  tilt: noise(i + 11.3) * Math.PI,
  size: 0.21 + 0.39 * noise(i + 342.3) ** 1.45,
}));
export function atrialCurrent(
  mesh: T.InstancedMesh,
  c: HeartCycle,
  id: "la" | "ra",
  phase: number,
  scratch: T.Object3D,
) {
  const left = id === "la",
    t = phase === 1 ? 0 : phase;
  const { valve, z, x, y } = sides[left ? 0 : 1];
  const fromVeins = transport(c, left ? "toLeft" : "toRight", t).progress;
  const intoVentricle = transport(c, left ? "mitral" : "tricuspid", t).progress;
  const roll = 2 * Math.PI * (0.26 * t + 0.37 * fromVeins + 0.37 * intoVentricle);
  const fill = atPhase(c.volume[id], t) / c.summary.endDiastolic[id];
  for (let i = 0; i < atrialCount; i++) {
    const s = seeds[i];
    const turn = s.depth + roll;
    const depth = left ? 22.9 + 6.8 * Math.cos(turn) : 24.5 + 6.1 * Math.cos(turn);
    const extent = left ? 12.1 - 0.2 * (depth - 16) : 13.2;
    const radius = extent * (0.86 + 0.14 * fill) * (0.19 + 0.81 * s.reach) * (0.93 + 0.07 * Math.sin(turn));
    const angle = s.angle + roll + 0.41 * Math.sin(turn);
    scratch.position
      .copy(valve)
      .addScaledVector(z, -depth)
      .addScaledVector(x, Math.cos(angle) * radius)
      .addScaledVector(y, Math.sin(angle) * radius);
    scratch.rotation.set(s.tilt + 0.43 * Math.sin(turn), angle, turn + 0.74 * s.tilt);
    const size = s.size;
    scratch.scale.set(size, size * 0.79, size * 0.94);
    scratch.updateMatrix();
    mesh.setMatrixAt(i, scratch.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}
