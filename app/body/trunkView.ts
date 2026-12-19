import * as T from "three";
import { v3, smooth } from "./tissue";
import { passageEye } from "./insideBend";
import { valveOrigin } from "../pulse/valveSeat";

export type OutletView = "pulmonary-root" | "lung-split";
export function inTrunk(zone?: string): zone is OutletView {
  return zone === "pulmonary-root" || zone === "lung-split";
}
export function trunkFrame(view: OutletView, position: number) {
  const t = 2 * position - 1,
    root = view === "pulmonary-root";
  const axis = t < 0 ? v3(-0.87, -0.14, -0.44) : v3(0.4, -0.12, -0.93);
  const start = v3(8, 26, -1);
  const left = t > 0;
  const path = new T.CatmullRomCurve3(
    left ? [start, v3(11, 28, -12), v3(16, 27, -26)] : [start, v3(1, 27, -13), v3(-15, 23, -23)],
  );
  const eye = root
    ? v3(8, 26.5, 11.7).lerp(v3(10.5, 16.8, 23.2), position)
    : path.getPoint(smooth(0, 1, Math.abs(t)));
  const normal = root
    ? valveOrigin("pulmonary").sub(eye).normalize()
    : v3(-0.19, -0.04, -1)
        .normalize()
        .lerp(axis, smooth(0, 0.88, Math.abs(t)))
        .normalize();
  const up = root ? v3(0, 0, -1) : v3(0, 1, 0);
  const pivot = eye.clone().addScaledVector(normal, passageEye.radius);
  const frame = new T.Matrix4().lookAt(eye, pivot, up).setPosition(pivot).invert();
  return { eye, normal, frame };
}
