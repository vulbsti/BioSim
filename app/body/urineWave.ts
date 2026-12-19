import { bump, smooth, sat } from "./tissue";

// A straightened, enlarged length of ureter. The chosen frame supplies
// BOTH kidneys' urine rate. It changes the size of the illustrative pocket,
// not a measured split, velocity, pressure, diameter or transit time.
export function urineWave(rate: number, phase: number, hold = false) {
  const amount = Math.sqrt(sat(rate / 12));
  const t = sat(phase);
  const position = hold ? Math.min(t, 0.235) : t;
  const center = -0.18 + 1.4 * position;
  const extent = 0.13 + 0.088 * amount;
  const pinch = center - extent - 0.018;
  return {
    center,
    extent,
    pinch,
    drive: hold || !(rate > 0) ? 0 : smooth(0.19, 0.29, t),
    water: rate > 0 ? 1.2 + amount * 0.88 : 0,
  };
}
export function ureterRing(wave: ReturnType<typeof urineWave>, u: number) {
  const f = (u - wave.center) / wave.extent;
  const shape = Math.sqrt(Math.max(0, 1 - f ** 4));
  const filled = shape * wave.water;
  const pressed = wave.drive * bump((u - wave.pinch) / 0.062);
  const relax = wave.water > 0 ? bump(f / 1.08) * (1 - pressed) : 0;
  const radius = 0.82 + 0.58 * relax + 0.52 * filled - 0.555 * pressed;
  return {
    filled,
    pressed,
    radius,
    fold: (0.37 - 0.29 * relax) * (1 - 0.67 * pressed),
    // Most of the thickness change comes from an inward displacement.
    outer: 3.01 + 0.24 * filled - 0.47 * pressed,
  };
}
