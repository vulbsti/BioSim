import { bump, cos, pi, sin, smooth } from "./tissue";
import type { EsophagealInput } from "../simulation/reflux";

// y is measured up from the closing zone, in the same coordinates
// in both views. a is the angle around that tube before spreading it.
export function foldAt(y: number, a: number) {
  // Uneven spacing and height. Smaller creases taper into the
  // longitudinal folds rather than making six identical spokes.
  const folds =
    6 * a +
    0.48 * sin(y * 0.13 + 2 * a) +
    0.029 * y +
    0.68 * sin(3 * a - 0.06 * y) +
    0.46 * cos(2 * a - 0.025 * y);
  const body = 0.5 + 0.5 * cos(folds);
  const side = 0.5 + 0.5 * cos(2 * folds + 0.25 * y + 0.6 * sin(a * 4 + 0.27 * y));
  return (
    body * (0.82 + 0.13 * cos(2 * a + y * 0.063) + 0.05 * sin(3 * a - 0.11 * y)) +
    0.32 * side * side * (1 - body)
  );
}
export const backWall = pi - 0.29;
export function mucosaAt(y: number, a: number, finding: EsophagealInput["finding"]) {
  if (!finding) return;
  const dy = ((y - finding.centerMm) * 2) / finding.extentMm,
    da = (a - backWall + 0.055 * sin(y * 1.1)) / 0.208;
  const d =
    Math.sqrt(dy * dy + da * da) + 0.078 * sin(y * 3.1 + a * 11) * (1 - Math.min(1, Math.abs(dy)) ** 4);
  const wound = smooth(1, 0.78, d),
    lip = bump((d - 0.99) / 0.14);
  return { d, wound, lip, depth: 0.62 * wound - 0.45 * lip };
}
