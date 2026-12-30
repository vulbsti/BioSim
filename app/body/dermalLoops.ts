import * as T from "three";
import type { Point } from "./ducts";

const { sin, cos } = Math;
// An enlarged section of skin around a single eccrine pore. A gentle
// downslope lets the viewer distinguish surface runoff from evaporation.
export const poreX = -14,
  poreZ = 3;
export function height(x: number, z: number) {
  return (
    24 -
    0.129 * x +
    1.15 * cos(x * 0.14 + z * 0.1) +
    0.44 * sin(x * 0.48 + z * 0.21) -
    0.31 * Math.cos(0.56 * x + 0.17 * z + 0.39 * cos(0.33 * z)) ** 6 -
    1.5 * Math.exp(-((x - poreX) ** 2 + (z - poreZ) ** 2) / 14)
  );
}

// A feeding and draining vessel run beneath a row of dermal papillae.
// Use the same curves for the vessels and the root of each hairpin.
export const ridge = (x: number) => height(x, 0) - 19 + 0.75 * sin(x * 0.57);
function rail(n: number, z: number): Point[] {
  return Array.from({ length: 41 }, (_, i) => {
    const x = i * 4.33 - 86.6;
    return [x, ridge(x) - n + 1.4 * sin(x * 0.18 + n * 0.5), z + 1.2 * cos(x * 0.26)];
  });
}
export const supply = rail(5.8, -3),
  drain = rail(9, -3.2).reverse();
const path = (p: Point[]) => new T.CatmullRomCurve3(p.map(([x, y, z]) => new T.Vector3(x, y, z)));
const incoming = path(supply),
  outgoing = path(drain);
const sites = Array.from({ length: 17 }, (_, i) => -79 + i * 9.8 + sin(19.83 * i) * 1.5).filter(
  (x) => Math.abs(x - poreX) > 5,
);
export const usualLoop = sites.findIndex((x) => x > 6);
export function loopNumber(key?: string) {
  if (!key || !/^loop-[1-9]\d?$/.test(key)) return;
  const i = Number(key.slice(5)) - 1;
  if (i < sites.length) return i;
}
export function railJoint(x: number, side: "supply" | "drain"): Point {
  const t = (86.6 + x) / 173.2;
  return (side === "supply" ? incoming.getPoint(t) : outgoing.getPoint(1 - t)).toArray();
}
function skinBranch(index: number) {
  const x = sites[index],
    y = ridge(x);
  const lean = 1.29 * sin(x * 0.48 + 1.4),
    twist = 0.93 * sin(x * 0.72),
    width = 2.64 + 0.7 * sin(0.34 * x);
  const top = y + 6 + 1.32 * sin(x * 0.42);
  const turnX = x + lean;
  const root = incoming.getPoint((x - 2 + 86.6) / 173.2);
  const end = outgoing.getPoint((86.6 - x - width - 1.2) / 173.2);
  const curve = new T.CatmullRomCurve3([
    root,
    new T.Vector3(x - 1.04 + 0.46 * twist, y - 0.8, -1.53),
    new T.Vector3(x - 0.53 - 0.6 * twist + lean * 0.31, y + 2.08, -0.91 + twist),
    new T.Vector3(turnX - 0.51, top - 0.4, -0.74 + twist),
    new T.Vector3(turnX + 0.32, top + 1.22 + 0.44 * twist, -0.62),
    new T.Vector3(turnX + width - 0.84, top + 1.17 - 0.39 * twist, -1.09),
    new T.Vector3(turnX + width, top - 0.54, -1.26),
    new T.Vector3(x + width + 0.41 + 0.61 * lean, y + 0.45, -1.1 - twist),
    new T.Vector3(x + width + 0.1 + 0.62 * twist, y - 4.62, 0.3),
    new T.Vector3(x + width + 0.98, y - 7, -0.14),
    end,
  ]);
  const distances = curve.getLengths(100);
  const start = distances[30] / distances[100],
    finish = distances[60] / distances[100];
  // Reserve the central fifth of the local replay for the turn.
  const along = (at: number) =>
    at < 0.4
      ? (at * start) / 0.4
      : at < 0.6
        ? start + ((at - 0.4) * (finish - start)) / 0.2
        : finish + ((at - 0.6) * (1 - finish)) / 0.4;
  const crown = curve.getPointAt(along(0.5));
  const seat = crown
    .clone()
    .lerp(root.clone().lerp(end, 0.5), 0.454)
    .applyAxisAngle(new T.Vector3(1, 0, 0), 0.17);
  return { curve, along, seat, start, finish, crown };
}
let built: ReturnType<typeof skinBranch>[] | undefined;
export const dermalBed = () => (built ??= sites.map((_, i) => skinBranch(i)));
export const bloodLeg = (u: number) =>
  u <= 0.045 ? "Supply" : u < 0.4 ? "Rising" : u < 0.6 ? "At the bend" : u < 0.95 ? "Returning" : "Drain";
