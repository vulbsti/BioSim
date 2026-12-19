// One component of apparent gravity, relative to the patch at rest.
// The patch is simplified to one plane. Tilt and translation are chosen
// to produce the same tangential component at one instant.
export type MotionCue = "tilt" | "slide" | "lift";
export const asMotion = (s?: string): MotionCue => (s === "slide" || s === "lift" ? s : "tilt");
const sat = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (x: number) => sat(x) ** 2 * (3 - 2 * sat(x));
const g = 9.81,
  angle = (12 * Math.PI) / 180,
  maximum = g * Math.sin(angle);
const span = 4,
  window = 0.26,
  begin = 0.085,
  brake = 1 - begin - window;
// Smooth finite acceleration pulse and its two exact time integrals.
function leg(t: number, start: number) {
  const u = sat((t - start) / window);
  const a = (1 - Math.cos(2 * Math.PI * u)) / 2;
  const v = window * (u * 0.5 - Math.sin(2 * Math.PI * u) / (4 * Math.PI));
  const x =
    window * window * ((u * u) / 4 + (Math.cos(2 * Math.PI * u) - 1) / (8 * Math.PI ** 2)) +
    (Math.max(0, t - start - window) * window) / 2;
  return { a, v, x };
}
export function motionAt(progress: number, mode: MotionCue) {
  const t = sat(progress),
    tilt = mode === "tilt",
    upright = mode === "lift";
  const outward = leg(t, begin),
    inward = leg(t, brake);
  const turn = tilt ? ramp((t - 0.052) / 0.163) - ramp((t - 0.69) / 0.175) : 0;
  const speed = tilt ? 0 : (outward.v - inward.v) * maximum * span;
  const distance = tilt ? 0 : (outward.x - inward.x) * maximum * span * span;
  const acceleration = tilt ? 0 : (outward.a - inward.a) * maximum;
  const roll = Math.asin(turn * Math.sin(angle));
  // In the saccule, subtract the constant vertical load already present at rest.
  const apparent = -g * Math.sin(roll) - acceleration;
  const shift = apparent / maximum;
  const gain = shift * (upright ? -1 : 1);
  // Relative spike count, not a measured discharge rate. Integrate over
  // replay time to keep spikes reversible when the slider moves backwards.
  const tiltProgress = (z: number) => (z <= 0 ? 0 : z >= 1 ? z - 0.5 : z ** 3 * (1 - 0.5 * z));
  const integral = tilt
    ? -0.163 * tiltProgress((t - 0.052) / 0.163) + 0.175 * tiltProgress((t - 0.69) / 0.175)
    : -(outward.v - inward.v);
  const phase = (upright ? -1 : 1) * 0.72 * integral;
  return {
    mode,
    t,
    seconds: span * t,
    speed,
    distance,
    acceleration,
    roll,
    apparent,
    shift,
    first: 1 + 0.72 * gain,
    second: 1 - 0.72 * gain,
    a: 14 * (t + phase),
    b: 14 * (t - phase),
    upright,
  };
}
export type Macule = ReturnType<typeof motionAt>;
