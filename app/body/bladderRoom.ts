import * as T from "three";
import { passageEye } from "./insideBend";

export const bladderSeats = ["bladder-floor", "bladder-right", "bladder-left", "bladder-neck"] as const;
export type BladderSeat = (typeof bladderSeats)[number];
export function bladderSeat(key?: string) {
  return bladderSeats.find((k) => k === key);
}

// The two openings are recomputed from the deformed lining. The observer
// stays within the cavity as it fills. Pan and zoom turn the view about
// a short pivot here instead of dragging the wall across the camera.
export function seeBladder(group: T.Group) {
  const lights = group.children.filter((c) => c instanceof T.Light);
  const strength = lights.map((x) => x.intensity);
  const reflected = new T.PointLight(0xffead3, 0, 0, 1.38);
  group.add(reflected);
  const back = new T.Vector3(),
    right = new T.Vector3(),
    up = new T.Vector3();
  const eye = new T.Vector3(),
    aim = new T.Vector3(),
    pivot = new T.Vector3();
  let seated = false;
  return (
    seat: BladderSeat | undefined,
    first: T.Vector3,
    second: T.Vector3,
    base: number,
    span: number,
    depth: number,
  ) => {
    if (!seat) {
      if (seated) {
        reflected.visible = false;
        group.matrix.identity();
        group.matrixAutoUpdate = true;
        group.matrixWorldNeedsUpdate = true;
        lights.forEach((m, i) => (m.intensity = strength[i]));
        seated = false;
      }
      return;
    }
    if (!seated) {
      group.matrixAutoUpdate = false;
      reflected.visible = true;
      lights.forEach((m, i) => (m.intensity = strength[i] * (m instanceof T.HemisphereLight ? 0.68 : 0.27)));
      seated = true;
    }
    aim.copy(first).lerp(second, 0.5);
    eye.set(aim.x, base + 0.42 * span, 0.4 * depth);
    if (seat === "bladder-neck") {
      aim.set(0, base + 0.028 * span, 0);
      eye.set(0.9, base + 0.325 * span, 0.205 * depth);
    } else if (seat !== "bladder-floor") {
      aim.copy(seat === "bladder-right" ? first : second);
      eye.set(aim.x * 1.28, aim.y + 0.204 * span, aim.z + 0.344 * depth);
    }
    back.subVectors(eye, aim).normalize();
    right.set(0, 1, 0).cross(back).normalize();
    up.crossVectors(back, right);
    pivot.copy(eye).addScaledVector(back, -passageEye.radius);
    group.matrix.makeBasis(right, up, back).setPosition(pivot).invert();
    group.matrixWorldNeedsUpdate = true;
    reflected.position.copy(eye).addScaledVector(up, 0.042 * depth);
    reflected.intensity = 1.56 * Math.pow(eye.distanceTo(aim), 1.38);
  };
}
