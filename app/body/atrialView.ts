import * as T from "three";
import { cavalFrame } from "./cavalView";
import shell from "./atriumShell.json";
import { passageEye } from "./insideBend";
import { smooth, v3 } from "./tissue";
import { atPhase, type HeartCycle } from "../simulation/heart";
import { transport } from "./beat";

export type VeinSide = "la-left" | "la-right" | "ra-inlets" | "ra-wall";
export function atVeins(key?: string): key is VeinSide {
  return key === "ra-wall" || key === "ra-inlets" || key === "la-left" || key === "la-right";
}

export const ports = Object.entries(shell.inlets).map(([id, p]) => ({
  id,
  origin: v3().fromArray(p.origin),
  axis: v3().fromArray(p.vector).normalize(),
  radius: p.radius,
}));

export function atrialFlow(c: HeartCycle, phase: number, right = false) {
  const which = right ? "ra" : "la";
  const volume = atPhase(c.volume[which], phase);
  const inflow = transport(c, right ? "toRight" : "toLeft", phase),
    outflow = transport(c, right ? "tricuspid" : "mitral", phase);
  // Keep the upper and lower mouths in the frame as this blood space expands.
  // The shell is an illustrative rest shape. It has no absolute volume calibration.
  const stretch = Math.cbrt(volume / c.summary.endDiastolic[which]);
  return { volume, inflow, outflow, stretch };
}
const middle = v3(-6, -16, -33);

export function atrialFrame(side: VeinSide, position: number, stretch: number) {
  if (side === "ra-inlets" || side === "ra-wall") return cavalFrame(position, stretch, side === "ra-wall");
  const left = side === "la-left",
    x = position * 2 - 1;
  const eye = left ? v3(-7, -13, -41) : v3(-11, -21, -29);
  const look = left ? v3(1, 0.07, 0.018) : v3(-1, -0.105, -0.16);
  const port = ports.find((p) => p.id === (left ? "left" : "right") + (x < 0 ? "Upper" : "Lower"))!;
  const fraction = Math.abs(x);
  const end = port.origin.clone().addScaledVector(port.axis, 3.6);
  const before = port.origin.clone().addScaledVector(port.axis, -5);
  const turn = smooth(0, 0.64, fraction);
  look
    .normalize()
    .lerp(port.origin.clone().sub(eye).normalize(), turn)
    .lerp(port.axis, smooth(0.4, 1, fraction))
    .normalize();
  eye.copy(new T.QuadraticBezierCurve3(eye, before, end).getPoint(smooth(0, 1, fraction)));
  const scale = new T.Matrix4()
    .makeScale(stretch, stretch, stretch)
    .setPosition(middle.clone().multiplyScalar(1 - stretch));
  // Within the room the eye stays put to reveal the moving wall.
  // Toward either vein let it travel with the entrance.
  const follow = smooth(0.08, 0.72, fraction);
  const camera = eye.clone().lerp(eye.clone().applyMatrix4(scale), follow);
  eye.copy(camera).applyMatrix4(scale.clone().invert());
  const basis = new T.Matrix4().lookAt(camera, camera.clone().add(look), v3(0, 1, 0));
  const frame = basis.setPosition(camera.addScaledVector(look, passageEye.radius)).invert().multiply(scale);
  return { frame, eye, look };
}
