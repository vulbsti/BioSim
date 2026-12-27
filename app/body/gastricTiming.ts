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

// The cut face and submerged view share a current. A broad push gathers the
// meal near the exit. As the sphincter closes, a narrower central current
// rolls back through the pool while material near the wall turns in.
// The motion repeats in material coordinates at fixed inventory.
export function mealCurrent(approach: number, rebound: number, fill: number) {
  const wet = smooth(0.13, 0.75, fill);
  const push = wet * (approach - 0.42);
  const kick = wet * rebound;
  const drive = 0.95 * push + 0.47 * kick;
  const jet = -1.51 * kick;
  const turn = 0.21 * push + 0.46 * kick;
  // Stretch [0,1] with its endpoints fixed. The reciprocal stretch
  // recovers the same material coordinate for the surface pigment.
  function along(x: number, across: number, inverse = false) {
    const middle = Math.exp(-(((across - 0.48) / 0.21) ** 2));
    const distance = drive + jet * middle;
    const ratio = Math.exp(inverse ? distance : -distance);
    return x / (x + ratio * (1 - x));
  }
  function across(u: number, x: number, inverse = false) {
    const curl = turn * Math.sin(2 * Math.PI * x);
    return u / (u + (1 - u) * Math.exp(inverse ? curl : -curl));
  }
  return { along, across, drive, jet, turn };
}
