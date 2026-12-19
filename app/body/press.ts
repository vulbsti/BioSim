import { sat, smooth } from "./tissue";

// Contact, indentation, steady hold and withdrawal for one enlarged patch.
// Distances and replay times use illustration units. The events show the
// different responses to change and sustained contact, not firing rates.
export const movingBursts = [0.113, 0.166, 0.223, 0.279, 0.691, 0.75, 0.81, 0.868];
export const sustainedBursts = [0.127, 0.18, 0.246, 0.317, 0.409, 0.509, 0.61, 0.71, 0.779];

export function press(t: number) {
  const load = smooth(0.086, 0.311, t) - smooth(0.649, 0.892, t);
  const lifted = 1 - smooth(0, 0.086, t) + smooth(0.892, 1, t);
  const moving = load > 0.001 && load < 0.999;
  return { load, lifted, moving, held: t >= 0.311 && t < 0.649, contact: load > 0.001 };
}
export function probeHeight(t: number) {
  const { load, lifted } = press(t);
  return 2.39 + lifted * 0.73 - 1.24 * load;
}
export const radius = 7.4;
export function surfaceAt(x: number, z: number) {
  const u = x + 0.145 * z + 0.054 * z * z;
  const a = u * 2.587;
  return 2.244 - 0.013 * x * x - 0.022 * z * z + 0.136 * Math.cos(a) - 0.033 * Math.cos(a * 2);
}
export function papillaAt(x: number, z: number) {
  const u = x + 1.27 + 0.118 * z + 0.049 * z * z;
  return 0.64 - 0.011 * x * x - 0.016 * z * z + 0.543 * Math.cos(u * 1.257) + 0.046 * Math.cos(u * 4.36);
}
// The contact surface follows the sphere. Displacement attenuates with
// depth. A wider, weaker depression beneath it bends the sensory endings.
export function indentation(x: number, z: number, base: number) {
  const r = x * x + z * z;
  return Math.max(0, surfaceAt(x, z) - base - (radius - Math.sqrt(Math.max(0, radius * radius - r))));
}
export function displacement(x: number, y: number, z: number, base: number) {
  const top = surfaceAt(x, z);
  const depth = sat((top - y) / (top + 3.14));
  const wide = Math.max(0, 2.35 - base) * Math.exp(-0.065 * (x * x + z * z));
  return -(1 - depth) * ((1 - depth) * indentation(x, z, base) + depth * wide);
}
export function response(bursts: number[], time: number, u = 0) {
  let sum = 0;
  for (const moment of bursts) {
    const offset = (time - moment - u * 0.061) / 0.014;
    if (Math.abs(offset) < 3.6) sum += Math.exp(-offset * offset);
  }
  return sat(sum);
}
