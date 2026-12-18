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
