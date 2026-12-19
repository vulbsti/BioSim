import * as T from "three";
import { v3, smooth, bump, sat, sin, cos, pi } from "./tissue";
import { gastricState, gastricMotion, gatePulse, pulseSpan } from "./gastric";
import { intestinalState } from "./intestine";
import type { Frame } from "./model";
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
    [-39.9, 1100.7, 20],
    [-42.4, 1100.5, 19],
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
const length = line.getLength();
const arc = line.getLengths((stations.length - 1) * 32);
export const pylorusAt = arc[2 * 32],
  papillaAt = arc[7 * 32] - 1.8;
export function crossSection(t: number) {
  const p = line.getPointAt(t),
    along = line.getTangentAt(t),
    side = v3(0, 0, 1).cross(along).normalize(),
    front = along.clone().cross(side);
  const s = t * length,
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
export function entryAt(f: Frame, elapsed: number, continued = false) {
  const load = gastricState(f),
    motion = gastricMotion(load, elapsed);
  const { water, incoming: received, amount: contents } = intestinalState(f);
  const amount = Math.sqrt(sat(contents / (water ? 100 : 9)));
  const fed = f.time > 0 && received > (water ? 0.01 : 0.001);
  const bile = fed ? sat(f.bileRelease / 1.4) : 0;
  const enzymes = fed && !water ? sat(f.lipaseSupply / 1.6) : 0;
  return { load, motion, water, received, contents, fed, amount, bile, enzymes, elapsed, continued };
}
export type Inlet = ReturnType<typeof entryAt>;
// Follow one pulse away from the gate. There is local mixing between
// pulses. This motion carries no clock or estimate of regional transit.
export function passing(r: Ring, a: Inlet) {
  const d = r.s - pylorusAt;
  const { motion: m, load } = a;
  const pinch = bump((d + 11 * (14 - m.wave)) / 9) * smooth(-33, -9, d) * smooth(4, -2, d);
  const turn = m.phase - d / pulseSpan;
  const pulse = gatePulse(m.phase, d);
  const ripple = 0.5 + 0.5 * cos(2 * pi * (turn - 0.42));
  const end = smooth(3, 21, d) * (1 - bump((r.s - papillaAt) / 7));
  const contraction = end * (0.046 * sin(d * 0.27 + 3 * m.phase * pi * 2) + 0.19 * ripple ** 4);
  const outside = r.radius * (1 - contraction - pinch * m.strength);
  const inside = (outside - r.wall) * (1 - r.gate * (0.94 - 0.77 * m.gate));
  const before = 0.33 + 0.51 * load.fill;
  const downstream =
    (0.21 + 0.12 * a.amount + 0.39 * Math.sqrt(load.out) * pulse + 0.061 * sin(2 * pi * turn)) * a.amount;
  const upstream = (load.amountVisible ? before : 0) * (a.continued ? 1 : smooth(0, 7, r.s));
  const wet = upstream * smooth(0, -11, d) + downstream * smooth(0, 9, d);
  const throat = a.fed ? Math.min(0.9, pulse) * (0.28 + 0.65 * Math.sqrt(load.out)) * bump(d / 8) : 0;
  const fluid = inside * Math.min(0.86, wet + throat) * (a.continued ? 1 : smooth(length, length - 6, r.s));
  // Leave a shallow layer on the rear lining between fuller pulses.
  const depth = -Math.max(0, inside * 0.84 - fluid) * smooth(0, 13, d);
  return { outside, inside, fluid, pulse, ripple, depth };
}
