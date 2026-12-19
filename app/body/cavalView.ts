import * as T from "three";
import { passageEye } from "./insideBend";
import { smooth, v3 } from "./tissue";

// Sections through the venous sinus in the BodyParts3D blood cast, in mm.
// Mark the narrowing from the chamber toward each vessel. The source changes
// from the atrial part to the vein part further along the same open channel.
export const cavae = [
  { id: "upper", origin: v3(-35.35, 5, -7), axis: v3(0, 1, 0), radius: 11.3 },
  { id: "cava", origin: v3(-35.35, -44, -7), axis: v3(0, -1, 0), radius: 11.3 },
];

const middle = v3(-35, -20, -4);
export function cavalFrame(at: number, stretch: number, wall = false) {
  const u = at * 2 - 1,
    f = Math.abs(u),
    sign = u <= 0 ? 1 : -1;
  const port = cavae[u <= 0 ? 0 : 1];
  const start = v3(-39.5, -19, 22.8);
  const eye = new T.CubicBezierCurve3(
    start,
    v3(-40, -20 + sign * 10, 9),
    port.origin.clone().addScaledVector(port.axis, -9),
    port.origin.clone().addScaledVector(port.axis, 15),
  ).getPoint(smooth(0, 1, f));
  // Pitch the eye continuously. A fixed up axis would roll at the vertical.
  const pitch = sign * Math.PI * 0.5 * smooth(0, 0.92, f);
  const look = v3(0.135 * (1 - f), Math.sin(pitch) - 0.013 * (1 - f), -Math.cos(pitch)).normalize();
  const up = v3(0.86 * (1 - f), Math.cos(pitch), Math.sin(pitch)).normalize();
  if (wall) {
    eye.set(-23.8, -19, -9).lerp(v3(-42, -18, -0.7), smooth(0, 1, at));
    look
      .set(-1, -0.05, 0.44)
      .lerp(v3(-1, -0.15, -0.18), at)
      .normalize();
    up.set(0, 1, 0);
  }
  const scale = new T.Matrix4()
    .makeScale(stretch, stretch, stretch)
    .setPosition(middle.clone().multiplyScalar(1 - stretch));
  // Stay in the atrial pouch as its volume changes. Follow the mouths fully
  // on approach so that neither sweep sends the eye through the lining.
  const follow = wall ? 0.83 + 0.17 * at : 0.84 + 0.16 * smooth(0.05, 0.67, f);
  const camera = eye.clone().lerp(eye.clone().applyMatrix4(scale), follow);
  eye.copy(camera).applyMatrix4(scale.clone().invert());
  const basis = new T.Matrix4().lookAt(camera, camera.clone().add(look), up);
  const frame = basis.setPosition(camera.addScaledVector(look, passageEye.radius)).invert().multiply(scale);
  return { frame, eye, look };
}
