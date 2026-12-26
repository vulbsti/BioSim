import { CatmullRomCurve3 } from "three";
import { valveNormal, valveOrigin } from "../pulse/valveSeat";
import { noise, smooth, v3 } from "./tissue";

// Fitted to the centres and widths of BodyParts3D FJ3413, FJ3411,
// FJ3427 and the three arch outlets in heart-local millimetres.
// A continuous lining replaces the closed caps at their joins.
const root = valveOrigin("aortic"),
  axis = valveNormal("aortic");
const track = new CatmullRomCurve3([
  root.clone().addScaledVector(axis, -13),
  root,
  root.clone().addScaledVector(axis, 7),
  v3(-9, 6, 0.4),
  v3(-13.5, 18, 3.2),
  v3(-14.8, 28, 3.2),
  v3(-13, 39, 0.3),
  v3(-9.2, 46.2, -7.5),
  v3(-5.1, 50.9, -15.4),
  v3(-1.7, 51.6, -24.8),
  v3(1.2, 50.5, -34.3),
  v3(3.2, 45.5, -44.2),
  v3(4.1, 37, -54),
  v3(3.8, 27, -60.7),
  v3(3.3, 15, -64.7),
  v3(2.6, 0, -66.2),
  v3(0.3, -28, -61.8),
  v3(-2.2, -50, -53.1),
]);
export const archLength = track.getLength();
const side = v3(0.94, 0.05, 0.34).normalize();
export function station(s: number) {
  const u = Math.min(1, Math.max(0, s / archLength));
  const c = track.getPointAt(u),
    direction = track.getTangentAt(u);
  const out = side.clone().cross(direction).normalize();
  const front = direction.clone().cross(out).normalize();
  const r =
    11.55 + 1.45 * Math.exp(-(((s - 18) / 8) ** 2)) - 0.88 * smooth(25, 54, s) - 1.62 * smooth(85, 198, s);
  const spread = 1.32 * smooth(16, 34, s) * (1 - 0.3 * smooth(108, 190, s));
  return { c, direction, out, front, r, spread, s };
}
export type Station = ReturnType<typeof station>;
export function atRadius(loc: Station, angle: number, r: number) {
  return loc.c
    .clone()
    .addScaledVector(loc.front, r * Math.cos(angle))
    .addScaledVector(loc.out, r * Math.sin(angle));
}
export function lip(s: number, cross: number) {
  let rim = 0;
  for (const p of ports) {
    const d = Math.hypot((s - p.s) / p.half, cross / p.r);
    rim += Math.exp(-(((d - 1) * 3.55) ** 2));
  }
  return rim;
}
export function spiral(a: Station, theta: number, t: number) {
  const rim = a.s > 72 && a.s < 114 ? lip(a.s, (theta - Math.PI * 0.5) * a.r) : 0;
  return (
    a.r -
    0.42 * rim +
    a.spread * t +
    0.098 * Math.sin(13 * theta + a.c.y * 0.14) +
    0.14 * Math.cos(7 * theta + 0.24 * a.c.z)
  );
}

// The join follows the outer curve. The trunk's two wall panels part
// along an ellipse, then the daughter tube starts on that exact edge.
export const ports = [
  {
    id: "trunk",
    s: 84,
    half: 4.35,
    r: 5.15,
    points: [v3(-11.4, 66, -8.9), v3(-17.4, 70, -8.5), v3(-27.5, 78, -11.3), v3(-34.6, 83, -12)],
  },
  {
    id: "carotid",
    s: 93.4,
    half: 3.1,
    r: 3.09,
    points: [v3(-3.6, 70, -20.8), v3(-5.1, 86, -19.2), v3(-4, 99, -17.5), v3(-2, 109, -16.5)],
  },
  {
    id: "arm",
    s: 102.1,
    half: 3.28,
    r: 3.14,
    points: [
      v3(1.8, 70, -29.5),
      v3(4, 81, -27.5),
      v3(12, 91, -26),
      v3(28, 98, -24.6),
      v3(43, 96, -23),
      v3(56, 88, -24),
    ],
  },
];
export function halfAngle(port: (typeof ports)[number], u: number) {
  return Math.asin((Math.sqrt(Math.max(0, 1 - u * u)) * port.r) / station(port.s).r);
}
export function daughter(port: (typeof ports)[number]) {
  const f = station(port.s),
    mouth = atRadius(f, Math.PI / 2, f.r);
  const curve = new CatmullRomCurve3([mouth, ...port.points]);
  // Parallel transport prevents the neck twisting as the artery turns.
  const tangent = curve.getTangentAt(0);
  const front = f.front.clone().addScaledVector(tangent, -f.front.dot(tangent)).normalize();
  const rows = 52,
    frames = Array.from({ length: rows + 1 }, (_, i) => {
      const at = i / rows,
        c = curve.getPointAt(at),
        v = curve.getTangentAt(at);
      front.addScaledVector(v, -front.dot(v)).normalize();
      return { c, front: front.clone(), along: v.clone().cross(front).normalize(), u: at };
    });
  return { frames, mouth, f, curve };
}

export const rootEye = {
  eye: root.clone().addScaledVector(axis, 18.5),
  center: root.clone().addScaledVector(axis, 17.6),
  radius: 0.9,
  fov: 89,
};

// Repeat a sample column along the arch. Near the root travel follows
// ejection. Farther down the vessel the downstream flow still advances.
export function archFraction(lane: number, slot: number, valve: number, beds: number) {
  const start = (slot + noise(lane * 13.9)) / 4;
  let x = start;
  for (let i = 0; i < 4; i++) x = start + (valve + (beds - valve) * smooth(0.14, 0.91, x)) * 0.25;
  return x;
}
export function archCell(
  point: import("three").Vector3,
  loc: Station,
  lane: number,
  r: number,
  side: number,
) {
  const y = side * 0.92;
  return point
    .copy(loc.c)
    .addScaledVector(loc.front, (noise(lane * 36.55) * 1.44 - 0.72) * r * Math.sqrt(1 - y * y))
    .addScaledVector(loc.out, y * r);
}
