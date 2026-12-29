import type { Frame } from "./model";
import { swallowAt } from "./swallow";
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
  const tube = sheet(40, 20),
    a = v3(),
    b = v3(),
    cross = v3(),
    p = v3();
  function move(through: number, height: number) {
    const front = fallPosition(through, true);
    for (let i = 0, k = 0; i <= tube.rows; i++) {
      const q = i / tube.rows,
        u = front - 0.44 * q;
      const t = sat(u);
      arrivalPoint(p, t, height);
      arrivalPoint(a, t - 0.014, height);
      arrivalPoint(b, t + 0.014, height);
      cross.set(a.y - b.y, b.x - a.x, 0).normalize();
      const w =
        sin(pi * q) ** 0.42 *
        (4.3 - 1.73 * smooth(0.33, 0.65, t) + 2 * smooth(0.87, 1, t)) *
        smooth(0, 0.12, t) *
        smooth(1, 0.95, t);
      for (let j = 0; j <= tube.columns; j++, k++) {
        const turn = (2 * pi * j) / tube.columns;
        const r = w * (1 + 0.115 * sin(q * 15 + turn * 3) + 0.05 * cos(turn * 5 - 18 * q));
        tube.points.setXYZ(
          k,
          p.x + r * cross.x * cos(turn),
          p.y + r * cross.y * cos(turn),
          p.z + r * sin(turn),
        );
      }
    }
    tube.finish();
  }
  return { g: tube.g, move };
}
// The identity belongs to the order of arrival. Mesh slots compact
// when a group is too small to draw, but this number never changes.
export function biteId(name: string) {
  const match = /^bite-([1-9]|1[0-2])$/.exec(name);
  return match ? Number(match[1]) : 0;
}
