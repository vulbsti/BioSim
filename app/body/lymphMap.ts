import * as T from "three";
import { v3 } from "./tissue";
import { joined, thoracic } from "./lymph";
import type { returnAt } from "../simulation/return";

const arc = (points: number[][]) => new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
// Approximate medial collector territory drawn alongside the course of
// FJ2103. The toe tributaries and individual channels are illustrations.
export const groin = v3(34, 856, 57);
export function legBundle(side: number) {
  const near = [
    [80, 61, 50],
    [68, 103, 6],
    [58, 156, -1],
    [56, 202, -1],
    [49, 232, -5],
    [36, 266, -21],
    [30, 311, -25],
    [27, 354, -24],
    [28, 397, -28],
    [31, 435, -38],
    [29, 473, -38],
    [20, 511, -33],
    [14, 551, -23],
    [11, 592, -13],
    [12, 633, -6],
    [13, 677, 1],
    [15, 720, 11],
    [16, 753, 18],
    [17, 791, 28],
    [21, 821, 44],
    [28, 841, 54],
  ];
  const distal = near.map(([x, y, z], i) => [
    x + side * (i === 0 ? 9 : 4) + 1.3 * Math.sin(0.4 * y + side),
    y,
    z + 5 * Math.cos(i * 0.8 + side * 0.71) + side * 1.51,
  ]);
  return arc([...distal, side === -2 ? [17, 859, 49] : side === 2 ? [49, 850, 56] : groin.toArray()]);
}
export const pelvic = arc([
  groin.toArray(),
  [39, 871, 59],
  [46, 890, 52],
  [54, 904, 37],
  [59, 917, 1],
  [57, 932, -13],
  [48, 953, -15],
  [28, 984, -6],
  [14, 1003, 6],
  [5, 1033, 19],
  [2, 1066, 23],
  [-7, 1097, 20],
  [-7, 1115, 19],
  thoracic.points[0].toArray(),
]);
// Start at the same illustrated node. Follow the FJ2102 femoral vein,
// FJ3484 external iliac, FJ3465 common iliac and FJ3659/FJ3441 IVC.
export const venous = arc([
  groin.toArray(),
  [37, 862, 44],
  [37, 878, 40],
  [38, 887, 42],
  [42, 902, 26],
  [51, 916, -10],
  [49, 928, -23],
  [45, 943, -26],
  [40, 954, -27],
  [31, 966, -24],
  [21, 981, -16],
  [10, 995, -5],
  [3, 1004, 0],
  [-2, 1014, 7],
  [-6, 1025, 12],
  [-9, 1035, 18],
  [-10, 1072, 21],
  [-11, 1096, 18],
  [-12, 1137, 14],
  [-16, 1171, 14],
  [-19, 1201, 13],
  [-16, 1221, 15],
  [-16, 1246, 24],
  [-16, 1267, 14],
]);
export function returnPosition(s: ReturnType<typeof returnAt>) {
  switch (s.segment) {
    case "node":
      return groin.clone();
    case "vein":
      return venous.getPointAt(s.vein);
    case "pelvis":
      return pelvic.getPointAt(s.pelvis);
    case "duct":
      return thoracic.getPointAt(s.duct);
    case "angle":
      return joined.getPointAt(s.angle);
  }
}
