import { smooth, sin, cos, sat } from "./tissue";

// Normalized time for one illustrated full-fusion event. A packet
// cannot leave the cell until an opening has formed. These fractions
// track the tracer drawn here, never a second pancreas simulation.
export const source = -2.4;
export const front = 1.3;
export const floor = 0.53;
export const windowY = -3.64;
export function betaEvent(t: number, held = false) {
  const dock = smooth(0.02, 0.224, t);
  const calcium = smooth(0.155, 0.248, t) * (1 - smooth(0.36, 0.51, t));
  const aperture = held ? 0 : smooth(0.277, 0.424, t) * (1 - smooth(0.6, 0.742, t));
  const flatten = held ? 0 : smooth(0.558, 0.747, t);
  const off = held ? 0 : smooth(0.347, 0.553, t);
  const crossing = held ? 0 : smooth(0.55, 0.758, t);
  const passed = held ? 0 : smooth(0.881, 0.986, t);
  return {
    radius: 1.55 * aperture,
    dock,
    calcium,
    flatten,
    stored: 1 - off,
    gap: off - crossing,
    blood: crossing - passed,
    downstream: passed,
    center: floor + 3.48 + (1 - dock) * 2.48 - flatten * 3.28,
    shell: 3.04 * (1 - flatten),
  };
}
// A delayed series of paths converge through the widening mouth and
// then through one window in the endothelium. Only after this second
// crossing can the capillary current carry the tracer downstream.
export function packetPoint(t: number, lane: number, angle: number) {
  const t0 = 0.347 + lane * 0.206;
  const u = t - t0;
  const through = smooth(0, 0.103, u);
  const toWindow = smooth(0.096, 0.175, u);
  const toBlood = smooth(0.169, 0.249, u);
  const onward = sat((u - 0.209) / (0.365 - lane * 0.091));
  const x = source + 15.6 * onward ** 1.43;
  const y =
    2.7 -
    3.7 * through -
    2.04 * toWindow -
    3.9 * toBlood +
    1.39 * toBlood ** 3 * sin(angle + onward * 3.8 + 0.44 * cos(21 * lane));
  const spread = 0.27 + 0.52 * sin(Math.PI * toWindow) + toBlood ** 3 * 1.19;
  return {
    x: x + spread * cos(angle),
    y,
    z: front - spread * (0.73 + 0.65 * sin(angle)),
    scale: smooth(0, 0.036, u) * (1 - smooth(0.862, 1, onward)),
    arrived: y < windowY - 0.42,
  };
}
