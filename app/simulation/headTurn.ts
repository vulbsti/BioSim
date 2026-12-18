// A brief horizontal rotation viewed from in front of the person.
// Positive angles point to the person's left. The target is distant,
// so both eyes compensate by the same angle. This is an idealized
// angular response, not a head impulse test or a model of a disorder.
export type Turn = { left: boolean; reduced: boolean };
export function readTurn(mode?: string): Turn {
  return {
    left: mode !== "right" && mode !== "right-half",
    reduced: mode === "half" || mode === "right-half",
  };
}
export const turnMode = ({ left, reduced }: Turn) =>
  left ? (reduced ? "half" : "") : reduced ? "right-half" : "right";

const progress = (t: number, start: number, end: number) =>
  Math.max(0, Math.min(1, (t - start) / (end - start)));
function ease(t: number) {
  return t * t * t * (10 + t * (-15 + 6 * t));
}
export function turnAt(time: number, condition: Turn = readTurn()) {
  const t = progress(time, 0, 1),
    s = condition.left ? 1 : -1;
  const peak = 18 * s;
  const u = progress(t, 0.1, 0.6);
  // Normalised angular speed during a short turn, never a nerve firing rate.
  const stimulus = s * 16 * u * u * (1 - u) * (1 - u);
  const head = peak * ease(u);
  const gain = condition.reduced ? 0.5 : 1;
  // A small lag separates the two clocks. A later corrective eye movement
  // removes the residual angular error in the reduced-gain example.
  const counter = -gain * peak * ease(progress(t, 0.12, 0.62));
  const correction = -(1 - gain) * peak * ease(progress(t, 0.73, 0.89));
  const eye = counter + correction;
  return {
    head,
    eye,
    counter,
    correction,
    aim: head + eye,
    gain,
    stimulus,
    left: 0.5 + 0.46 * stimulus,
    right: 0.5 - 0.46 * stimulus,
  };
}
export const angleLabel = (a: number) =>
  Math.abs(a) < 0.05 ? "0°" : Math.abs(a).toFixed(1).replace(/\.0$/, "") + "° " + (a > 0 ? "left" : "right");

// Drive the illustrative sensory cell from the same pair of opposed
// signals as the head view. The integral of 16 u² (1-u)² between the
// start and end of the half-span turn is 4/15. This keeps schematic
// impulse spacing continuous and makes the replay reversible on seek.
export function vestibularAt(time: number, turn: Turn, earLeft: boolean) {
  const v = turnAt(time, turn);
  const side = earLeft ? 1 : -1;
  const activity = earLeft ? v.left : v.right;
  const bend = side * v.stimulus;
  const phase = 14 * (progress(time, 0, 1) + (side * 0.92 * (v.head / 18) * 4) / 15);
  return { bend, activity, phase };
}

// Both traces span the whole replay. Marks show relative spacing,
// without claiming a measured frequency or individual spike times.
export function nerveMarks(turn: Turn, earLeft: boolean) {
  const marks: number[] = [];
  const end = vestibularAt(1, turn, earLeft).phase;
  for (let n = 0.5; n < end; n++) {
    let low = 0,
      high = 1;
    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2;
      if (vestibularAt(mid, turn, earLeft).phase < n) low = mid;
      else high = mid;
    }
    marks.push((low + high) / 2);
  }
  return marks;
}
