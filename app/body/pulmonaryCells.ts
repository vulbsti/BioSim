import * as T from "three";
import { noise, smooth, v3 } from "./tissue";
import { valveNormal, valveOrigin, seamOffset } from "../pulse/valveSeat";
import type { lungFlowAt } from "./pulmonaryFlow";
type Flow = ReturnType<typeof lungFlowAt>;
// A repeating sample column per branch. Its length and the equal
// visual allocation of cells are illustrative, not measured regional flow.
export function trunkFraction(flow: Flow, offset: number) {
  const passed = offset + flow.valve.progress;
  const held = 1 + flow.valve.progress - flow.lungs.progress;
  return 1 / 6 + ((5 / 6) * passed) / (passed < 0 ? 1 : held);
}

// The ventricular eye and the arterial eye see the same two columns.
// The first sixth comes from the ventricular outlet. The next two sixths
// climb into the trunk and take the turn toward the branch point.
const origin = valveOrigin("pulmonary"),
  normal = valveNormal("pulmonary"),
  seam = seamOffset("pulmonary");
const routes = [true, false].map(
  (right) =>
    new T.CatmullRomCurve3([
      v3(1, -13, 24),
      origin.clone(),
      v3(9, 18, 13),
      v3(9, 25, 2),
      ...(right
        ? [v3(0, 27, -14), v3(-17, 23, -24), v3(-39, 20, -28)]
        : [v3(12, 28, -14), v3(16, 27, -27), v3(23, 22, -41)]),
    ]),
);
export const perBeat = 48;
export const branchSamples = 3 * perBeat;
// Rotate with travel, even while the inlet is closed. The same cell
// changes sample slots when the cardiac clock wraps through zero.
export function streamSpin(branch: number, index: number, p: T.Vector3) {
  return 131 * branch + (index % perBeat) + 0.03 * p.x + 0.086 * p.y - 0.056 * p.z;
}
export function pulmonaryCells() {
  const tangent = v3(),
    side = v3(),
    up = v3(),
    axis = v3(1, 0, 0);
  return function sample(flow: Flow, aperture: number, branch: number, index: number, point: T.Vector3) {
    // Valve displacement sets entry. Downstream storage changes the
    // spacing between cells. Lung flow sets exit even after closure.
    const i = index % perBeat,
      n = 131 * branch + i;
    const start = (i + noise(n + 20) * 0.97) / perBeat + Math.floor(index / perBeat) - 1;
    const t = trunkFraction(flow, start),
      path = routes[branch];
    if (t <= 0 || t >= 1) {
      point.copy(path.points[t <= 0 ? 0 : 6]);
      return 0;
    }
    path.getPoint(t, point);
    path.getTangent(t, tangent);
    const bend = smooth(0.018, 0.145, Math.abs(t - 1 / 6));
    tangent.lerp(normal, 1 - bend).normalize();
    side.crossVectors(tangent, axis).normalize();
    up.crossVectors(side, tangent);
    const a = noise(n + 6) * Math.PI * 2 + t * 0.56;
    // Both daughter streams share the moving throat. Past the root
    // their calibre and downstream displacement remain independent.
    // Only narrow the jet at the moving cusps. Cells beyond the lip
    // keep their lanes when the next beat is still filling the ventricle.
    const d = t - 1 / 6;
    const clear = d < 0 ? smooth(0.016, 0.111, -d) : smooth(0.038, 0.069, d);
    const closing = (1 - aperture) * (1 - clear);
    point.addScaledVector(seam, closing);
    const spread = (1.2 + noise(n + 1) * 6.25) * (1 - closing);
    point.addScaledVector(side, spread * Math.cos(a)).addScaledVector(up, spread * Math.sin(a));
    const fade = aperture + (1 - aperture) * smooth(0.18, 1, clear);
    return (0.44 + 0.425 * noise(n + 8)) * smooth(0, 0.1, t) * (1 - smooth(0.85, 1, t)) * fade;
  };
}
