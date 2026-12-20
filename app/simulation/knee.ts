// Representative, seated knee extension. Dimensions are in mm. The
// horizontal femur is fixed and the lower leg swings about the transverse
// axis. Contact offsets and patellar tracking approximate one anatomy.
// The input prescribes a posture. The only load calculated here is the
// extra *static* gravitational moment of an optional point-mass cuff.
export const flexionLimit = 82;
export const lever = 0.32; // knee to cuff centre in metres
export function kneeAt(degrees: number, loaded = false) {
  const flexion = Math.min(flexionLimit, Math.max(0, degrees));
  const a = (flexion * Math.PI) / 180;
  const cuff = loaded ? 2 : 0;
  const arm = lever * Math.cos(a);
  const moment = cuff * 9.81 * arm;
  const shift = 3.6 + 3.8 * Math.sin(a);
  const extension = 1 - flexion / flexionLimit;
  const rotation = -0.69 * a;
  // Track the patella along the trochlea. Maintain a constant span from
  // the inferior pole to the tuberosity by solving the triangle for the
  // position of the centre of the patella.
  // Fit the radius to this atlas' trochlear depth through the bend.
  const r = 42 - 0.24 * flexion + 5.1 * (flexion / flexionLimit) ** 3.5;
  const tx = (52 + shift) * Math.cos(a) + 39 * Math.sin(a);
  const ty = 39 * Math.cos(a) - (52 + shift) * Math.sin(a);
  const dx = tx - 16 * Math.cos(rotation),
    dy = ty - 16 * Math.sin(rotation);
  const side = Math.hypot(dx, dy),
    length = 38;
  const c = (r * r + side * side - length * length) / (2 * r * side);
  const theta = Math.atan2(dy, dx) + Math.acos(Math.min(1, Math.max(-1, c)));
  const px = r * Math.cos(theta),
    py = r * Math.sin(theta);
  return { flexion, angle: a, shift, rotation, extension, cuff, arm, moment, tx, ty, px, py };
}
export type KneePose = ReturnType<typeof kneeAt>;
