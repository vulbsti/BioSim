import * as T from "three";
import { v3, smooth, bump } from "./tissue";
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
// The atlas surfaces end short of the papilla. These short illustrated
// extensions run from FJ1896 and FJ3079 to the same point on the wall.
export const ductEnds: Record<"juice" | "bile", Point[]> = {
  juice: [
    [-42, 1100.7, 20.1],
    [-43, 1100.6, 19.7],
    [-44, 1100, 17.4],
    [-45.8, 1099.6, 15.3],
  ],
  bile: [
    [-40.6, 1102, 18.9],
    [-42, 1100, 18.4],
    [-43.7, 1099.9, 16.7],
    [-45.7, 1099.6, 15.2],
  ],
};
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
