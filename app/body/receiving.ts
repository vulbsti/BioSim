import type { Frame } from "./model";
import { sat, smooth, sheet, v3, pi, sin, cos } from "./tissue";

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

export function incomingWater() {
  const tube = sheet(40, 20),
    a = v3(),
    b = v3(),
    cross = v3(),
    p = v3();
  function move(through: number, height: number) {
    const front = through * 1.47;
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
