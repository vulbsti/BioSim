import * as T from "three";
import { valveOrigin, valveNormal, aorticHinge } from "../pulse/valveSeat";
import { v3, smooth, sin, cos, pi } from "./tissue";
const origin = valveOrigin("aortic"),
  axis = valveNormal("aortic");
const x = v3(0, 1, 0).cross(axis).normalize(),
  y = axis.clone().cross(x);
const dir = (a: number) => x.clone().multiplyScalar(cos(a)).addScaledVector(y, sin(a));
const center = (height: number) => origin.clone().addScaledVector(axis, height);

export const coronaryEye = {
  eye: center(34.2),
  center: center(33.3),
  radius: 0.9,
  fov: 80,
};

// FJ2737 and FJ2723. The two mouth positions are fitted to the
// proximal surface vertices in the coordinate frame of the valve.
// Beyond the neck use the midlines of the existing atlas in local mm.
// End at or before the next fork. No individual artery scan is implied.
export const mouths = [
  {
    id: "left-main",
    angle: (93 * pi) / 180,
    height: 9.2,
    distance: 10.12,
    r: 1.89,
    points: [v3(10.3, 3.6, -2.2), v3(12.5, 3, -2), v3(14.7, 2.4, -1.8)],
  },
  {
    id: "right-coronary",
    angle: (307 * pi) / 180,
    height: 11.95,
    distance: 16.16,
    r: 1.805,
    points: [
      v3(-14.7, -2, 15.7),
      v3(-15.4, 1.5, 19.3),
      v3(-15.4, 2.8, 20.5),
      v3(-14.6, 4.5, 23.2),
      v3(-13.2, 5.6, 26.3),
      v3(-12.5, 4.8, 29.4),
    ],
  },
];
export type Mouth = (typeof mouths)[number];

// Three shallow sinuses expand above the scalloped line of attachment.
// Leave the hinge fixed, and exaggerate the movement farther up.
export function sinusRadius(angle: number, z: number, stretch: number) {
  const { r, bell, z: base } = aorticHinge((angle * 180) / pi);
  const pouch = smooth(base, base + 6, z) * smooth(19, 6, z);
  let size = T.MathUtils.lerp(r - 0.085, 12.21, smooth(3, 19, z)) + pouch * (0.18 + 1.76 * bell * bell);
  // Fit the cross section to each root as well as its angle. A circular
  // approximation puts the beginning of the left main inside this wall.
  for (const p of mouths) {
    const a = smooth(0.59, 0.988, cos(angle - p.angle));
    const t = smooth(base, Math.max(5.5, base + 4), z) * smooth(22, p.height + 1, z);
    size += a * t * (p.distance - size);
  }
  return size + stretch * 0.68 * smooth(base, 11, z);
}
export function sinusPoint(angle: number, z: number, stretch: number, coat = 0) {
  return center(z).addScaledVector(dir(angle), sinusRadius(angle, z, stretch) + coat * 1.68);
}
export function mouthEdge(p: Mouth, u: number, side: number) {
  const height = p.height + p.r * u;
  const theta =
    p.angle + side * Math.asin((p.r * Math.sqrt(Math.max(0, 1 - u * u))) / sinusRadius(p.angle, height, 0));
  return { theta, height };
}

export function stem(p: Mouth) {
  const mouth = sinusPoint(p.angle, p.height, 0);
  const normal = dir(p.angle);
  const line = new T.CatmullRomCurve3([mouth, mouth.clone().addScaledVector(normal, 2.52), ...p.points]);
  const side = axis.clone().cross(normal);
  const frames = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const v = line.getTangentAt(t);
    side.addScaledVector(v, -v.dot(side)).normalize();
    return { c: line.getPointAt(t), u: side.clone(), v: v.cross(side), t };
  });
  const motion = sinusPoint(p.angle, p.height, 1).sub(mouth);
  return { p, line, mouth, frames, motion };
}
export const stems = mouths.map(stem);

const views = mouths.map((p) => {
  const target = sinusPoint(p.angle, p.height, 0.4);
  const eye = center(p.height + 2.3).addScaledVector(dir(p.angle), p.distance - 7.8);
  return { eye, center: eye.clone().addScaledVector(target.sub(eye).normalize(), 0.9), radius: 0.9, fov: 53 };
});
export function rootLook(zone: string) {
  if (zone === "coronary-root") return coronaryEye;
  if (zone === "left-mouth") return views[0];
  if (zone === "right-mouth") return views[1];
}
