import { coneAt, illumination, onStripe } from "./coneLight";
import type { Optics } from "./focus";

function rise(x: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (x - start) / (end - start)));
  return t * t * (3 - 2 * t);
}
// Time is a page in a slow illustration, not milliseconds. The stimulus is a
// shutter in front of the same two bars. Distinguish the optical fraction
// from ordinal changes in the channels and release. No firing rate.
export function coneResponse(id: string, lens: Pick<Optics, "blur">, phase: number) {
  const cell = coneAt(id) ?? onStripe;
  const exposure = illumination(cell, lens);
  const pulse = (delay: number, duration: number) =>
    rise(phase, 0.15 + delay, 0.15 + delay + duration) *
    (1 - rise(phase, 0.72 + delay, 0.72 + delay + duration));
  const light = exposure * pulse(0, 0.044);
  const strength = Math.sqrt(exposure);
  const closure = strength * pulse(0.042, 0.137);
  const negative = strength * pulse(0.113, 0.125);
  const calciumLoss = strength * pulse(0.147, 0.103);
  const quiet = strength * pulse(0.181, 0.096);
  return { cell, exposure, light, closure, negative, calciumLoss, quiet };
}

export type ConeResponse = ReturnType<typeof coneResponse>;
