import type { Frame } from "./model";
import { swallowAt, lastSwallowFrame } from "./swallow";
import { contractionAt } from "./gastricPits";
import { sat, smooth, bump, sheet, v3, pi, sin, cos } from "./tissue";

// Compress the intervals between swallows. These are representative
// batches, never a measured number of mouthfuls or a swallowing rate.
export const batches = 12;
export function receiving(progress: number) {
  const cursor = sat(progress) * (batches - 1);
  const batch = Math.min(batches - 2, Math.floor(cursor)),
    through = cursor - batch;
  const landed = batch + smooth(0.54, 0.94, through);
  return { batch, through, landed, share: (1 + landed) / batches };
}
// Both views replay the same abbreviated esophageal transit. The
// first part of the stomach path starts just above the distal ring.
// Rejoin the original fall before it touches the pool, so the surface
// disturbance and the amount received stay on the same clock.
export function fillingInlet(through: number, late = false) {
  const t = through;
  const throat = late ? 0.17 : 0.225;
  const seconds =
    t < throat
      ? 1.37 + (5.58 * t) / throat
      : late && t < 0.255
        ? 6.95 + (2 * (t - 0.17)) / 0.085
        : (late ? 8.95 : 6.95) + (2 * (t - (late ? 0.255 : 0.225))) / 0.553;
  const phase = swallowAt(seconds, late);
  const atRing = 0.2 * smooth(208, 281, phase.place) * phase.open;
  const travel = t >= 0.5 ? t : atRing + (t - atRing) * smooth(0.36, 0.5, t);
  return { seconds, phase, travel };
}

// An illustrative current on the lining, independent of swallowing
// speed, meal size and the pump. Three passes over the filling replay
// leave both ends on the same phase as the first frame of digestion.
const filmPasses = 3;
export function fillingFilmPhase(progress: number) {
  return (filmPasses * sat(progress)) % 1;
}

// This mouth faces the pool. Hold the same source through all arrivals,
// even while the opening itself is behind the visitor.
export const fillingPit = 7;

// Pick the nearest complete release on the filling rail. Each mouth
// starts at its own offset, so a release can straddle two film passes.
// Keep both endpoints on representable tenths for shared views.
export function fillingRelease(pit: number, frame: number) {
  const period = lastSwallowFrame / filmPasses;
  const offset = contractionAt(pit, 0.036);
  const span = 0.694; // stop just after the front spreads across the pool
  const nearest = Math.round(frame / period - offset - span / 2);
  const pass = Math.max(0, Math.min(Math.floor(filmPasses - offset - span), nearest));
  const at = (t: number) => Math.round((offset + pass + t) * period * 10) / 10;
  return { first: at(0), last: at(span) };
}

export function atArrival(initial: Frame, progress: number) {
  const { share } = receiving(progress);
  if (share === 1) return initial;
  return {
    ...initial,
    stomach: initial.stomach * share,
    stomachProtein: initial.stomachProtein * share,
    stomachFat: initial.stomachFat * share,
    water: initial.water * share,
  };
}

// Measure passage along the same route as the bite or the leading
// end of the stream. The camera follows a little behind the water tip.
export function fallPosition(travel: number, water: boolean) {
  return water ? travel * 1.47 : travel / 0.745;
}
export function arrivalView(through: number, water: boolean, late: boolean) {
  const { travel } = fillingInlet(through, late);
  const u = fallPosition(travel, water) - (water ? 0.14 : 0);
  return Math.round(5 + 95 * smooth(0.275, 0.87, u));
}

// Coordinates in the displayed gastric section. Keep the centre of
// the stream between the two walls, and finish at the current surface.
export function arrivalPoint(out: ReturnType<typeof v3>, at: number, y: number) {
  const u = sat(at),
    fall = smooth(0.23, 1, u);
  return out.set(
    -36.5 + 11 * smooth(0.02, 0.31, u) + 40 * smooth(0.24, 0.82, u) + 4 * sin(fall * pi),
    79 - 40 * smooth(0, 0.3, u) + (y - 39) * fall,
    -4 + 10 * smooth(0.1, 0.83, u),
  );
}

// A short depression and a crest travel away from the actual end of
// arrivalPoint. The same disturbance moves both the section and the
// surface seen from above. Motion is illustrative, in local model units.
export function arrivalWave(through: number, water: boolean) {
  const hit = smooth(water ? 0.605 : 0.631, water ? 0.688 : 0.705, through) * smooth(1, 0.799, through);
  if (!hit) return;
  const { x, z } = arrivalPoint(v3(), 1, 0);
  const radius = (water ? 3.1 : 5.5) + (water ? 75 : 57) * (through - 0.68);
  const rebound = 1 - smooth(0.74, 0.884, through);
  return (px: number, pz: number) => {
    const dx = px - x,
      dz = pz - z;
    if (dx * dx + dz * dz > 1600) return 0;
    const distance = Math.sqrt(dx * dx + dz * dz);
    const front = distance - radius + 0.43 * sin(dx * 0.55 + dz * 0.8) + 0.25 * cos(dz * 0.77);
    const ring = bump(front / (water ? 1.72 : 2.45));
    const trough = bump((front + 3.3) / 3.5);
    const hollow = bump(distance / (water ? 3.5 : 5.1));
    return hit * ((water ? 3.75 : 3.12) * ring - 1.17 * trough + (1.7 - 4.7 * rebound) * hollow);
  };
}

export function incomingWater() {
  const tube = sheet(76, 32),
    a = v3(),
    b = v3(),
    cross = v3(),
    p = v3();
  function center(out: typeof a, t: number, y: number) {
    arrivalPoint(out, t, y);
    // Carry the leading edge a little below the surface as the
    // impact displaces it. The rest of the stream follows that edge.
    out.y -= 3.8 * smooth(0.83, 1, t);
  }
  function move(through: number, height: number, level: (p: typeof a) => number) {
    const front = fallPosition(through, true);
    for (let i = 0, k = 0; i <= tube.rows; i++) {
      // Put more rings at the rounded ends. A layer leaving the
      // mouth of the tube stretches on the fall and gathers at impact.
      const q = (1 - cos((pi * i) / tube.rows)) * 0.5;
      const t = sat(front - 0.44 * q);
      center(p, t, height);
      center(a, t - 0.006, height);
      center(b, t + 0.006, height);
      cross.set(a.y - b.y, b.x - a.x, 0).normalize();
      const cap = Math.sqrt(1 - (1 - sat(q / 0.061)) ** 2);
      const neck = 1 - 0.57 * bump((q - 0.78) / 0.083) * smooth(0.28, 0.64, t);
      const tail = Math.sqrt(1 - sat((q - 0.915) / 0.085) ** 2);
      const spread = smooth(0.82, 0.965, t);
      const w =
        cap *
        neck *
        (3.46 + 1.27 * bump((q - 0.106) / 0.12) - 1.08 * smooth(0.32, 0.69, t) + 1.22 * spread) *
        tail *
        smooth(0, 0.105, t) *
        smooth(1, 0.95, t);
      for (let j = 0; j <= tube.columns; j++, k++) {
        const turn = (2 * pi * j) / tube.columns;
        const curl = q * 13 - 9 * t;
        const r =
          w *
          (1 +
            0.12 * sin(2 * turn + curl) +
            0.068 * cos(3 * turn - 23 * q + 4 * t) +
            0.043 * sin(5 * turn + 38 * q + 2 * sin(curl)) +
            0.024 * cos(8 * turn - 63 * q));
        a.set(p.x + r * cross.x * cos(turn), p.y + r * cross.y * cos(turn), p.z + r * sin(turn));
        tube.points.setXYZ(k, a.x, a.y, a.z);
        // Fade the air-water boundary where it joins the moving
        // surface. There is no second water skin below the pool.
        const exposed = t < 0.735 ? 1 : smooth(-0.54, 1.4, a.y - level(a));
        tube.color.setXYZ(k, exposed, exposed, exposed);
      }
    }
    tube.finish();
  }
  return { g: tube.g, move };
}
// The identity belongs to the order of arrival. Mesh slots compact
// when a group is too small to draw, but this number never changes.
// Each chewed bite is cut along the same nineteen fracture surfaces.
export function pieceId(name: string) {
  const match = /^piece-([1-9]|1[0-9])$/.exec(name);
  return match ? Number(match[1]) : 0;
}
export function biteId(name: string) {
  const match = /^bite-([1-9]|1[0-2])$/.exec(name);
  return match ? Number(match[1]) : 0;
}
