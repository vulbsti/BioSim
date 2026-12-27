import * as T from "three";
import { valveNormal, valveOrigin, seamOffset } from "./valveSeat";
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const smooth = (a: number, b: number, x: number) => T.MathUtils.smoothstep(x, a, b);

// The ventricular eye and the arterial eye see the same two columns.
// Zero is the ventricular outlet. The preceding sixth is the approach
// from the turn inside the ventricle. The next three sixths
// climb into the trunk and take the turn toward the branch point.
const origin = valveOrigin("pulmonary"),
  normal = valveNormal("pulmonary"),
  seam = seamOffset("pulmonary");
export const pulmonaryTurn = () => v3(2, -35, 32);
const routes = [true, false].map(
  (right) =>
    new T.CatmullRomCurve3([
      pulmonaryTurn(),
      origin.clone().addScaledVector(normal, -18),
      origin.clone(),
      v3(9, 18, 13),
      v3(9, 25, 2),
      ...(right
        ? [v3(0, 27, -14), v3(-17, 23, -24), v3(-39, 20, -28)]
        : [v3(12, 28, -14), v3(16, 27, -27), v3(23, 22, -41)]),
    ]),
);

// Both the liquid and individual cells pass through the same moving
// seam and bend toward the fork. x and y are lateral offsets in mm.
export function pulmonaryPath() {
  const tangent = v3(),
    side = v3(),
    up = v3(),
    axis = v3(1, 0, 0);
  return (point: T.Vector3, t: number, branch: number, aperture: number, x: number, y: number) => {
    const path = routes[branch];
    if (t < -1 / 6 || t >= 1) {
      point.copy(path.points[t <= 0 ? 0 : 7]);
      return 0;
    }
    // The original stations, valve and bifurcation stay fixed in flow time.
    const u = (1 + 6 * t) / 7;
    path.getPoint(u, point);
    path.getTangent(u, tangent);
    const bend = smooth(0.018, 0.145, Math.abs(t - 1 / 6));
    tangent.lerp(normal, 1 - bend).normalize();
    side.crossVectors(tangent, axis).normalize();
    up.crossVectors(side, tangent);
    // Both daughter streams share the moving throat. Past the root
    // their calibre and downstream displacement remain independent.
    // Only narrow the jet at the moving cusps. Cells beyond the lip
    // keep their lanes when the next beat is still filling the ventricle.
    const d = t - 1 / 6;
    const clear = d < 0 ? smooth(0.016, 0.111, -d) : smooth(0.038, 0.069, d);
    const closing = (1 - aperture) * (1 - clear);
    point.addScaledVector(seam, closing);
    point.addScaledVector(side, (1 - closing) * x).addScaledVector(up, (1 - closing) * y);
    return aperture + (1 - aperture) * smooth(0.18, 1, clear);
  };
}
