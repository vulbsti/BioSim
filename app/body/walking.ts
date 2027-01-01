import profiles from "./gaitProfiles.json" with { type: "json" };

export type Pace = 2 | 3 | 4;
export const signals = ["quad", "hamstring", "shin", "calf"] as const;
export type Signal = (typeof signals)[number];
export const strideProfile = (pace: Pace) => profiles[pace];
// Each EMG channel has one named anatomical target. The surface recording
// over the biceps femoris is illustrated on its long head.
const source: Partial<Record<string, Signal>> = {
  FJ1442: "quad",
  FJ1395: "hamstring",
  FJ1439: "shin",
  FJ1394: "calf",
};
export const walkingSignal = (id: string) => source[id.replace(/M$/, "")];
export function signalIntensity(signal: Signal, t: number, mirror = false) {
  return read(profiles[4][signal], t + (mirror ? 0.5 : 0)) / signalMax[signal];
}
const rad = Math.PI / 180;
export const thigh = 436,
  shin = 385,
  sole = 69,
  heel = -43,
  ball = 114,
  tip = 168;
export function wrap(t: number) {
  return t - Math.floor(t);
}
export function smooth(a: number, b: number, x: number) {
  const y = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return y * y * (3 - 2 * y);
}
function blend(a: number, b: number, x: number) {
  return a + (b - a) * x;
}
export function read(curve: number[], phase: number) {
  const x = wrap(phase) * curve.length;
  const a = Math.floor(x);
  return blend(curve[a], curve[(a + 1) % curve.length], x - a);
}
export const toeOff = (pace: Pace) => profiles[pace].vertical.findIndex((f, i) => i > 50 && f < 20) / 100;
export function measure(pace: Pace, phase: number) {
  const p = profiles[pace],
    t = wrap(phase);
  const contact = t < toeOff(pace);
  return {
    phase: t,
    contact,
    hip: read(p.hip, t),
    knee: read(p.knee, t),
    ankle: read(p.ankle, t),
    force: contact ? read(p.vertical, t) : 0,
    quad: read(p.quad, t),
    hamstring: read(p.hamstring, t),
    shin: read(p.shin, t),
    calf: read(p.calf, t),
  };
}
// A surface recording is not a force. Use one maximum per muscle across
// the three profiles so even the slow example retains its timing.
export const signalMax = Object.fromEntries(
  signals.map((k) => [k, Math.max(...profiles[2][k], ...profiles[3][k], ...profiles[4][k])]),
) as Record<Signal, number>;
export function phaseLabel(pace: Pace, phase: number) {
  const p = wrap(phase);
  return p < 0.02
    ? "Heel contact"
    : p < 0.12
      ? "Taking weight"
      : p < 0.32
        ? "Over the foot"
        : p < 0.5
          ? "Heel rises"
          : p < toeOff(pace)
            ? "Pushing off"
            : p < 0.75
              ? "Lifting foot"
              : p < 0.87
                ? "Swinging through"
                : "Preparing to land";
}

// Treadmill coordinates in atlas mm. Y is up, Z is forward. Fit the
// measured sagittal motion to fixed segment lengths. During stance the
// supporting heel, flat foot or ball travels with the belt, rather than
// sliding in place when the knee bends. The toes hinge at the forefoot.
function support(pace: Pace, phase: number) {
  const m = measure(pace, phase),
    t = m.phase;
  const travel = ((pace * profiles[pace].duration) / 3.6) * 1000;
  const hip = m.hip * rad,
    knee = m.knee * rad;
  const raw = (m.hip - m.knee + m.ankle) * rad;
  const pitch =
    raw * (1 - smooth(0.025, 0.115, t) + smooth(0.32, 0.49, t)) -
    rad * 6.9 * smooth(0.37, 0.51, t) * (1 - smooth(0.51, 0.61, t));
  const pivot = pitch > 0 ? heel : ball;
  const end = toeOff(pace);
  const dt = t < 0.8 ? t : t - 1;
  const at = Math.max(-0.064, Math.min(dt, end + 0.021));
  const toe = Math.min(0, pitch) * smooth(0.475, end, t);
  const plantedZ =
    travel * (0.23 - at) -
    (sole * Math.sin(pitch) + pivot * (Math.cos(pitch) - 1) + (tip - ball) * (Math.cos(toe) - 1));
  const plantedY = sole * Math.cos(pitch) - pivot * Math.sin(pitch) - (tip - ball) * Math.sin(toe);
  const free = smooth(end, 0.71, t) * (1 - smooth(0.91, 1, t));
  const z = blend(plantedZ, thigh * Math.sin(hip) + shin * Math.sin(hip - knee), free);
  const reach2 = thigh ** 2 + shin ** 2 + 2 * thigh * shin * Math.cos(knee);
  const height = plantedY + Math.sqrt(Math.max(0, reach2 - z * z));
  const limit = plantedY + Math.sqrt(Math.max(0, (thigh + shin - 0.54) ** 2 - z * z));
  // Continuous support during the short overlap between steps.
  const weight = t < end ? smooth(0, 0.06, t) * (1 - smooth(end - 0.13, end, t)) : 0;
  return { m, z, plantedY, free, pitch, toe, height, weight, limit, hip, knee };
}
function solve(s: ReturnType<typeof support>, lift: number) {
  const { free, plantedY, pitch, z, m } = s;
  const toeBend = (s.toe - Math.min(0, pitch)) * (1 - free);
  const swingY = lift - thigh * Math.cos(s.hip) - shin * Math.cos(s.hip - s.knee);
  // Keep the knee moving smoothly into heel contact as the foot advances.
  const endKnee = blend(20 * rad, 4.16 * rad, smooth(0.878, 0.984, m.phase));
  const reach = Math.sqrt(
    thigh ** 2 + shin ** 2 + 2 * thigh * shin * Math.cos(Math.max(4.16 * rad, endKnee)) - z * z,
  );
  const y = Math.max(plantedY + free * 11, blend(plantedY, swingY, free), m.phase > 0.862 ? lift - reach : 0);
  const down = lift - y;
  const cosine = (down * down + z * z - thigh ** 2 - shin ** 2) / (2 * thigh * shin);
  const knee = Math.acos(Math.max(-1, Math.min(1, cosine)));
  const hip = Math.atan2(z, down) + Math.atan2(shin * Math.sin(knee), thigh + shin * Math.cos(knee));
  return { m, hip, knee, pitch, toeBend, y, z };
}
export function stride(pace: Pace, phase: number) {
  const r = support(pace, phase),
    l = support(pace, phase + 0.5);
  const centre = (r.weight * r.height + l.weight * l.height) / (r.weight + l.weight);
  const lift = Math.min(centre, r.limit + 200 * r.free, l.limit + 200 * l.free);
  return { lift, right: solve(r, lift), left: solve(l, lift) };
}

// Match the posed right leg. The sampled knee curve and the angle
// required to keep the foot on the treadmill can differ.
export function kneeInStride(t: number) {
  const leg = stride(4, t).right;
  return {
    phase: t,
    flexion: (leg.knee * 180) / Math.PI,
    hip: leg.hip,
    contact: leg.m.contact,
    quad: signalIntensity("quad", t),
    event: phaseLabel(4, t),
  };
}
