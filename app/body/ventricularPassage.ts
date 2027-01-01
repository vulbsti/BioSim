import * as T from "three";
import { atPhase, type HeartCycle, type Valve } from "../simulation/heart";
import { valveFor } from "../pulse/chambers";
import { valveNormal, valveOrigin } from "../pulse/valveSeat";
import { contraction } from "../pulse/section";
import { station } from "./archPath";
import { turns, volumeStop, type Ventricle } from "./ventricularBlood";

export const rideRoom = (zone: string) => (zone === "cell-lv" ? "lv" : zone === "cell-rv" ? "rv" : undefined);
export const traceSide = (target: string) =>
  target === "lv-cell" ? "lv" : target === "rv-cell" ? "rv" : undefined;
export const heartRideSeconds = 10;
export const chaseDistance = 7;
const { clamp, lerp, smoothstep } = T.MathUtils;

// One illustrative direct route. Join the actual two valve axes to
// the ventricular turn. Keep room for the eye behind the enlarged cell.
function passage(side: Ventricle) {
  const [inlet, outlet] = valveFor(side);
  const path = new T.CatmullRomCurve3([
    valveOrigin(inlet).addScaledVector(valveNormal(inlet), -28),
    valveOrigin(inlet),
    ...turns[side].arc.points,
    valveOrigin(outlet),
    valveOrigin(outlet).addScaledVector(valveNormal(outlet), 5),
    ...(side === "lv"
      ? [station(30).c, station(42).c, station(53).c]
      : [new T.Vector3(9, 18, 13), new T.Vector3(9, 25, 2), new T.Vector3(8, 27, -8)]),
  ]);
  path.arcLengthDivisions = (path.points.length - 1) * 80;
  const distances = path.getLengths();
  const length = path.getLength();
  // Measure positions along the spline, including the curved approach.
  const start = 9,
    enter = distances[80],
    exit = distances[80 * 9],
    end = exit + 23;
  const turn = distances[80 * 4];
  const frames = path.computeFrenetFrames(160, false);
  return { path, length, enter, exit, start, end, turn, frames, inlet, outlet };
}
const paths = { lv: passage("lv"), rv: passage("rv") };

const places = {
  la: "Left atrium",
  ra: "Right atrium",
  mitral: "Mitral valve",
  tricuspid: "Tricuspid valve",
  lv: "Left ventricle",
  rv: "Right ventricle",
  aortic: "Aortic valve",
  pulmonary: "Pulmonary valve",
  aorta: "Aorta",
  pulmonaryArtery: "Pulmonary trunk",
} as const;
export type RideSite = keyof typeof places;

// Re-index one solved beat from filling to ejection. At high heart rates
// the inlet can still be open at phase zero. Read across that boundary
// continuously and keep the real phase for the wall, valves and readings.
function timeline(c: HeartCycle, side: Ventricle) {
  const p = paths[side],
    n = c.samples;
  const end = Math.round(volumeStop(c, side, false).phase * n);
  const next = c.passed[p.inlet];
  let start = end + 1;
  while (start < n - 1 && next[start + 1] === next[end]) start++;
  start = Math.max(end + 1, start - 2);
  const count = n + end - start;
  function crossed(k: Valve, i: number) {
    const a = c.passed[k],
      at = start + i;
    const passed = (at >= n ? a[n] + a[at - n] : a[at]) - a[start];
    return clamp(passed / Math.max(1, a[n]), 0, 1);
  }
  // Cumulative inlet volume carries the sample to the bend. Cumulative
  // ejection carries it to the outlet. Give the rapid parts more screen
  // time, while preserving time for opening, closure and the pause.
  const distance = Array.from(
    { length: count + 1 },
    (_, i) => p.start + (p.turn - p.start) * crossed(p.inlet, i) + (p.end - p.turn) * crossed(p.outlet, i),
  );
  const screen = distance.map((s, i) => lerp(i / count, (s - p.start) / (p.end - p.start), 0.65));
  function phase(x: number) {
    if (x <= 0) return start / n;
    if (x >= 1) return end / n;
    let lo = 0,
      hi = count;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (screen[m] > x) hi = m;
      else lo = m;
    }
    return ((start + lo + (x - screen[lo]) / (screen[hi] - screen[lo])) % n) / n;
  }
  function at(t: number) {
    const j = t * n;
    const i = clamp((j < (start + end) * 0.5 ? j + n : j) - start, 0, count);
    const a = Math.min(Math.floor(i), count - 1);
    const s = lerp(distance[a], distance[a + 1], i - a);
    const x = lerp(screen[a], screen[a + 1], i - a);
    const site: RideSite =
      s < p.enter - 7
        ? side === "lv"
          ? "la"
          : "ra"
        : s < p.enter + 7
          ? p.inlet
          : s < p.exit - 7
            ? side
            : s < p.exit + 7
              ? p.outlet
              : side === "lv"
                ? "aorta"
                : "pulmonaryArtery";
    return { x, s, site, location: places[site] };
  }
  // The slider spaces out the fastest parts of the passage. Locate
  // the actual seats on the same distance curve as the moving cell.
  // A fixed slider fraction can stop beyond a valve at another rate.
  function crossing(seat: number) {
    const i = distance.findIndex((s) => s >= seat);
    if (i < 1) return null;
    const f = (seat - distance[i - 1]) / (distance[i] - distance[i - 1]);
    return ((start + i - 1 + f) % n) / n;
  }
  return { phase, at, entry: crossing(p.enter), exit: crossing(p.exit) };
}
type Passage = ReturnType<typeof timeline>;
const cache = new WeakMap<HeartCycle, Partial<Record<Ventricle, Passage>>>();
export function rideClock(c: HeartCycle, side: Ventricle) {
  let pair = cache.get(c);
  if (!pair) cache.set(c, (pair = {}));
  return (pair[side] ??= timeline(c, side));
}

// Mirror the sectionMotion and contract vertex transforms for the eye.
// A fixed atlas point would drift through a wall as muscle shortens.
const rightAxis = new T.Vector3(32, -16, 31).normalize(),
  leftAxis = new T.Vector3(29, -24, 32).normalize(),
  R = new T.Vector3(-20, -29, 10),
  L = new T.Vector3(8, -27, -18),
  r = new T.Vector3(),
  l = new T.Vector3();
function narrow(v: T.Vector3, p: T.Vector3, base: T.Vector3, axis: T.Vector3, f: number) {
  v.copy(p).sub(base);
  const a = v.dot(axis);
  v.addScaledVector(axis, -a).multiplyScalar(
    smoothstep(a, -3, 18) * (1 - smoothstep(v.length(), 15, 34)) * f,
  );
}
export function inMovingHeart(p: T.Vector3, c: HeartCycle, t: number) {
  narrow(l, p, L, leftAxis, contraction(c, t, "lv"));
  narrow(r, p, R, rightAxis, contraction(c, t, "rv"));
  p.sub(r.lerp(l, smoothstep(p.x - p.z, -10, 10)));
  const low = 1 - smoothstep(p.y, -47, 22),
    lift = (low * (1 - atPhase(c.volume.lv, t) / c.summary.endDiastolic.lv)) / 0.61;
  const atrium = 1 - atPhase(c.volume.la, t) / c.summary.endDiastolic.la;
  const a = 0.115 * lift,
    h = 1 - 0.092 * lift - 0.035 * atrium * (1 - low) * (1 - smoothstep(p.y, -8, 45));
  const x = p.x - 4,
    z = p.z - 7;
  return p.set(
    (x * Math.cos(a) - z * Math.sin(a)) * h + 4,
    p.y + 9 * lift,
    (z * Math.cos(a) + x * Math.sin(a)) * h + 7,
  );
}

const eye = new T.Vector3(),
  up = new T.Vector3(),
  frame = new T.Matrix4(),
  origin = new T.Vector3();
// The section and the moving eye use one curve and one distance.
// Return the uncontracted position for meshes. The shader applies the
// wall motion. Screen anchors apply inMovingHeart before projection.
export function heartCellAt(point: T.Vector3, c: HeartCycle, side: Ventricle, t: number) {
  const p = paths[side],
    sample = rideClock(c, side).at(t);
  p.path.getPointAt(sample.s / p.length, point);
  return sample;
}
// Change the scene frame, leaving the visitor's orbit in coordinates
// relative to the cell. Seeking backwards recovers the same orientation.
export function followHeartCell(group: T.Group, point: T.Vector3, c: HeartCycle, side: Ventricle, t: number) {
  const p = paths[side],
    { s } = heartCellAt(point, c, side, t);
  const u = s / p.length;
  p.path.getPointAt((s - chaseDistance) / p.length, eye);
  inMovingHeart(eye, c, t);
  const here = inMovingHeart(group.position.copy(point), c, t);
  const h = u * 160,
    i = Math.min(159, Math.floor(h));
  up.lerpVectors(p.frames.normals[i], p.frames.normals[i + 1], h - i);
  frame.lookAt(eye.sub(here), origin, up);
  group.quaternion.setFromRotationMatrix(frame).invert();
  here.applyQuaternion(group.quaternion).negate();
  return s;
}
