import { smooth } from "./tissue";

// One compressed cycle, measured in display seconds.
export const squeezeSeconds = 4.4;
// Distance is along the illustrated passage, positive after the ring.
// All three scenes sample the same advancing pulse, with no continuing
// stream through the ring once it shuts.
export const pulseSpan = 83;
export function gatePulse(phase: number, distance = 0) {
  const t = phase - distance / pulseSpan;
  const u = t - Math.floor(t);
  return smooth(0.46, 0.68, u) * (1 - smooth(0.77, 0.91, u));
}
