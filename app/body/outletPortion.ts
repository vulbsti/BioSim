import { CubicBezierCurve3, Vector3 } from "three";
import { jejunum } from "./gutWaves";
import type { Inlet } from "./inlet";
import { crossSection, papillaAt, pylorusAt, bendLength } from "./inletGeometry";
import { pulseSpan, squeezeSeconds } from "./gastricTiming";
import { sat } from "./tissue";
import { bendGrid, bendRoot } from "./villusSite";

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

// A short close-up on the existing portion clock. The crest is the
// same pulse as gatePulse at the seated row. The last seats can be a
// few rows ahead of the flake. Stop at the real end of this trip.
export function waveAtWall(seat: number) {
  const row = Math.floor(bendRoot(seat) / (bendGrid.across + 1)) - bendGrid.extension;
  const distance = length * sat((row + 0.5) / bendGrid.along) - pylorusAt;
  const crest = (releasePhase + distance / pulseSpan) * squeezeSeconds;
  const end = Math.min(portionSeconds, crest + 0.03 * squeezeSeconds);
  const start = Math.max(0, Math.min(end - 0.46, crest - 0.22 * squeezeSeconds));
  // Spend more of the replay at the rising edge. Use the inverse
  // for the scrubber so a pause and resume never move the wave.
  const at = (u: number) => end - (end - start) * (1 - sat(u)) ** 2;
  const progress = (t: number) => 1 - Math.sqrt(sat((end - t) / (end - start)));
  return { seat, start, end, at, progress, advance: (t: number, dt: number) => at(progress(t) + dt / 5.6) };
}
export type WallWave = ReturnType<typeof waveAtWall>;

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

// All the place names and controls refer to the crest being followed,
// including the approach from the stomach before it reaches the ring.
export function portionStage(seconds: number) {
  const p = seconds / squeezeSeconds;
  if (p < releasePhase - 0.09) return "stomach";
  if (p < releasePhase + 0.1) return "outlet";
  if (p < ductPhase - 0.16) return "bend";
  if (p < ductPhase + 0.21) return "ducts";
  return "folds";
}
export type PortionStage = ReturnType<typeof portionStage>;
export function portionPlace(step?: PortionStage) {
  return step === "stomach" ? "Stomach" : step === "outlet" ? "Pylorus" : undefined;
}
export function describePortion(seconds: number) {
  switch (portionStage(seconds)) {
    case "stomach":
      return "Approaching the stomach outlet";
    case "outlet":
      return "Passing through the open pylorus";
    case "bend":
      return "Moving down the first bend";
    case "ducts":
      return "Passing the duct opening";
    case "folds":
      return "Turning along the intestinal folds";
  }
}
export function flakeNote(step: PortionStage, mixed: boolean) {
  switch (step) {
    case "stomach":
      return "The pale piece is still in the stomach. Watch which piece follows the liquid through the ring and which stays behind.";
    case "outlet":
      return "The ring of muscle around the outlet opens. The flake passes with the liquid while the larger piece stays in the stomach.";
    case "bend":
      return "The flake is now in the first part of the small intestine. Look for the small opening in the wall ahead.";
    case "ducts":
      return mixed
        ? "Bile and pancreatic juice enter the intestine here. Face the ducts to inspect either stream, or travel to the folds with the food."
        : "The flake passes the duct opening. Look at its soft edge as the liquid carries it along the folds.";
    case "folds":
      return "The flake stays in the intestine. Dissolved nutrients can cross the lining. Tap a villus, one of the small projections on the folds, to see where they enter.";
  }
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
