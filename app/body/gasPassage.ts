import { cellCount, spaces } from "./oxygenCarrier";
import { axis, bore, span, surfaceHeight } from "./septum";
import { cos, noise, pi, sin, smooth } from "./tissue";

export type Gas = "oxygen" | "carbon";
const wrap = (x: number) => x - Math.floor(x);
const offset = (oxygen: boolean, i = 0) => noise(i + (oxygen ? 7.23 : 0.69));
const edge = 0.024;
const turn = 1 - 2 * edge;
export function gasProgress(gas: Gas, position: number) {
  const t = wrap(3 * position + offset(gas === "oxygen"));
  return Math.max(0, Math.min(1, (t - edge) / turn));
}
// One enlarged passage is part of the same breath. Retain its cycle
// index so a scrub never jumps to a different passing blood sample.
export function gasMoment(gas: Gas, position: number, fraction: number) {
  const seed = offset(gas === "oxygen");
  return wrap((Math.floor(3 * position + seed) + edge + turn * fraction - seed) / 3);
}
export function advanceGas(gas: Gas, position: number, dt: number) {
  const now = gasProgress(gas, position);
  const next = Math.min(1, (now >= 1 - 1e-6 ? 0 : now) + dt / 6);
  return { phase: gasMoment(gas, position, next), finished: next >= 1 };
}
const sites = [1, 7, 2, 8, 3, 9, 4, 5, 10, 6, 1, 7, 1, 7];
export function crossingAt(oxygen: boolean, toBlood: boolean, position: number, i = 0) {
  const id = sites[i % sites.length],
    sample = spaces[id - 1],
    side = sample.side;
  const phase = wrap(3 * position + offset(oxygen, i));
  const t = toBlood ? phase : 1 - phase;
  const jitter = sin(pi * t);
  if (!sample.depth) return { id, t, jitter, sample };
  const origin = sample.x + (2 * noise(i + (oxygen ? 0.46 : 0.79)) - 1) * sample.spread;
  const step = cellCount * (position + ((toBlood ? 1 : -1) * (1 - t)) / 3);
  const cell = Math.round(((origin / span + 1) * cellCount) / 2 - step);
  const destination = ((2 * (cell + step)) / cellCount - 1) * span;
  const follow = ((toBlood ? -1 : 1) * (1 - t) * 2 * span) / 3;
  const x =
    origin +
    (destination - origin) * smooth(0.12, 0.91, t) +
    0.044 * jitter * sin(17 * t + i * 4.5) +
    follow * smooth(0.78, 0.98, t);
  const air = surfaceHeight(x, side) + side * sample.depth * (0.48 + 0.47 * noise(i + 17.83));
  const y = air + (axis(x) + 0.107 * side - air) * t + 0.052 * jitter * cos(15 * t + i * 2.7);
  const z = -0.22 * (1 - t) + 0.28 * t + 0.055 * jitter * sin(i * 2 + 4 * t + position * 2 * pi);
  const place =
    side * (y - surfaceHeight(x, side)) > 0 ? "air" : side * (y - axis(x)) > bore(x) ? "wall" : "blood";
  // The path uses an unwrapped cell index, even across the end of a breath.
  // Recover the same one-based ID used by the moving capillary meshes.
  const receiving = oxygen && toBlood ? (((cell % cellCount) + cellCount) % cellCount) + 1 : undefined;
  return { id, t, jitter, sample, point: { x, y, z, place, receiving } };
}

// The guided handoff uses the same crossing as the enlarged pair in
// the picture. A cell becomes available when this particular ride ends.
export function oxygenRecipient(position: number) {
  if (gasProgress("oxygen", position) < 1 - 1e-6) return 0;
  const { point } = crossingAt(true, true, position);
  return point?.place === "blood" ? (point.receiving ?? 0) : 0;
}
