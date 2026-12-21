import * as T from "three";
import { v3, smooth, bump } from "./tissue";
import { bendGrid } from "./villusSite";
import type { Point } from "./ducts";

// Atlas millimetres. Fitted to cross-sections through the distal end of
// FJ2564, then FJ2573 to the turn toward FJ2606. The first two stations
// are still in the stomach. The atlas describes a surface, not the lumen.
export const bend: Point[] = [
  [-20, 1145, 49],
  [-34, 1145, 33],
  [-47, 1137, 19],
  [-53, 1124, 15.5],
  [-53.5, 1111, 15],
  [-53, 1098, 16.5],
  [-49, 1084, 21],
  [-41, 1076, 26],
  [-30, 1075, 31],
  [-15, 1077, 37],
  [-4, 1081, 39],
  [2, 1089, 39],
  [11, 1098, 39],
];
const stations: Point[] = [[8, 1138, 73], [-8, 1143, 64], ...bend];
const radii = [19.5, 13.8, 10.7, 11, 10.7, 10.6, 11.3, 11.2, 11.2, 11.7, 10.8, 11.1, 10.3, 9.5, 9.1];
const line = new T.CatmullRomCurve3(stations.map((a) => v3(...a)));
export const bendLength = line.getLength();
const arc = line.getLengths((stations.length - 1) * 32);
export const pylorusAt = arc[2 * 32],
  papillaAt = arc[7 * 32] - 1.8;
export function crossSection(t: number) {
  const p = line.getPointAt(t),
    along = line.getTangentAt(t),
    side = v3(0, 0, 1).cross(along).normalize(),
    front = along.clone().cross(side);
  const s = t * bendLength,
    k = line.getUtoTmapping(t, 0) * (stations.length - 1),
    i = Math.min(stations.length - 2, Math.floor(k));
  const radius = radii[i] + (radii[i + 1] - radii[i]) * smooth(0, 1, k - i);
  return {
    p,
    along,
    side,
    front,
    s,
    radius,
    gate: bump((s - pylorusAt) / 5),
    wall: 2.05 + 1.2 * smooth(40, 19, s),
  };
}
export type Ring = ReturnType<typeof crossSection>;

// FJ1896 and FJ3079 approach the same mound. The junction and the
// fluid bands inside it are illustrated. Anchor the orifice to the
// lining grid, where contraction is suppressed, so views on either
// side of the wall share the exact same location and orientation.
const seat = crossSection(Math.ceil((papillaAt / bendLength) * bendGrid.along) / bendGrid.along);
const normal = seat.side
  .clone()
  .negate()
  .addScaledVector(seat.front, 0.36)
  .addScaledVector(seat.along, 0.24)
  .normalize();
const horizontal = seat.along.clone().negate().cross(normal).normalize();
const up = normal.clone().cross(horizontal);
const origin = seat.p
  .clone()
  .addScaledVector(seat.side, seat.radius - seat.wall - 3.61)
  .addScaledVector(seat.front, 2.66)
  .addScaledVector(seat.along, 0.36);
export const ductOpening = {
  origin,
  normal,
  horizontal,
  up,
  rotation: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(horizontal, up, normal)),
};
const mouth = (offset: number) => origin.clone().addScaledVector(horizontal, offset).toArray();
export const ductEnds: Record<"juice" | "bile", Point[]> = {
  juice: [
    [-42, 1100.7, 20.1],
    [-43, 1100.6, 19.7],
    [-45, 1100.4, 19.13],
    [-46.68, 1100.32, 18.86],
    mouth(0.235),
  ],
  bile: [
    [-40.6, 1102, 18.9],
    [-42, 1100, 18.4],
    [-43.7, 1099.9, 17.86],
    [-46.5, 1100.15, 18.28],
    mouth(-0.235),
  ],
};
export const taperToOpening =
  (radius: number, tip = 0.23) =>
  (t: number) =>
    T.MathUtils.lerp(radius, tip, smooth(0.15, 1, t));
