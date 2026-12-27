import { CubicBezierCurve3, Vector3 } from "three";
import { jejunum } from "./gutWaves";
import type { Inlet } from "./inlet";
import { crossSection, papillaAt, pylorusAt, bendLength } from "./inletGeometry";
import { pulseSpan, squeezeSeconds } from "./gastricTiming";
import { sat } from "./tissue";

// One visual pulse. This follows the crest used by the gastric cut and
// the facing view. The distance across the bend is from the atlas curve.
// Display seconds have no interpretation as a regional transit measurement.
const length = bendLength;
export const releasePhase = 0.68;
export const ductPhase = releasePhase + (papillaAt - pylorusAt) / pulseSpan;
export const endPhase = releasePhase + (length - pylorusAt - 16) / pulseSpan;
export const portionSeconds = endPhase * squeezeSeconds;
export const elapsedPart = (seconds: number) => sat(seconds / portionSeconds);
export const onWave = (seconds: number) => ((seconds / squeezeSeconds) % 1) * squeezeSeconds;

export function followingAllowed(a: Inlet) {
  return a.fed && a.load.amountVisible && a.load.out > 0 && a.amount > 0;
}

// Start slowly while the outlet is closed. Join the pulse with the
// same slope as it accelerates toward the gate. At the pylorus all
// through-going pieces must be inside the open part of this wave.
export function portionDistance(turn: number) {
  const start = 0.4;
  const earlier = 0.157 * (Math.exp((turn - start) / 0.157) - 1);
  return pulseSpan * ((turn < start ? start + earlier : turn) - releasePhase);
}
export function portionRing(turn: number) {
  return crossSection(sat((pylorusAt + portionDistance(turn)) / length));
}
export const stops = [
  { name: "Outlet", at: releasePhase, label: "Cross the pylorus" },
  { name: "Ducts", at: ductPhase, label: "Reach the duct opening" },
  { name: "Folds", at: endPhase, label: "Reach the downstream folds" },
];

export function describePortion(seconds: number) {
  const p = seconds / squeezeSeconds;
  if (p < releasePhase - 0.09) return "Approaching the stomach outlet";
  if (p < releasePhase + 0.1) return "Passing through the open pylorus";
  if (p < ductPhase - 0.16) return "Moving down the first bend";
  if (p < ductPhase + 0.21) return "Passing the duct opening";
  return "Turning along the intestinal folds";
}

// Extend the camera's field into the distal stomach and the start of
// the jejunum. Keep the atlas bend untouched. The approach widens into
// FJ2564, and the exit follows the same first turn as the overview.
export function extendedBend(rows: number, pad: number) {
  const start = crossSection(0),
    finish = crossSection(1);
  const approach = new CubicBezierCurve3(
    start.p,
    start.p.clone().addScaledVector(start.along, -19),
    new Vector3(42, 1130, 75),
    new Vector3(64, 1140, 61),
  );
  const outlet = new CubicBezierCurve3(
    finish.p,
    finish.p.clone().addScaledVector(finish.along, 10),
    new Vector3(...jejunum[7]),
    new Vector3(...jejunum[12]),
  );
  return Array.from({ length: rows + 2 * pad + 1 }, (_, i) => {
    const u = (i - pad) / rows;
    if (u >= 0 && u <= 1) return crossSection(u);
    const first = u < 0,
      base = first ? start : finish;
    const curve = first ? approach : outlet,
      sign = first ? -1 : 1;
    const t = Math.abs(i - (first ? pad : pad + rows)) / pad;
    const p = curve.getPointAt(t),
      along = curve.getTangentAt(t).multiplyScalar(sign);
    const side = new Vector3(0, 0, 1).cross(along).normalize();
    const s = base.s + sign * t * curve.getLength(),
      front = along.clone().cross(side);
    return { ...base, p, along, side, front, s, gate: 0, radius: base.radius + (first ? 9 : 1.2) * t };
  });
}
