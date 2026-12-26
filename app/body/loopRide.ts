import * as T from "three";
import { passageEye } from "./insideBend";
import { filtratePosition, loopFraction, loopPhase, insideLoop } from "./filtrate";
import { pi, smooth, cos, sin, v3 } from "./tissue";

// Slide along the actual folded tube. The side of interest faces the
// return vessel on descent and the interstitium higher up the return.
export function rideLoop(group: T.Group, path: T.CatmullRomCurve3) {
  const lamps = group.children.filter((c) => c instanceof T.Light);
  const strength = lamps.map((c) => c.intensity);
  const light = new T.PointLight(0xffdfce, 0, 0, 1.61);
  group.add(light);
  const eye = v3(),
    along = v3(),
    right = v3(),
    up = v3(),
    back = v3(),
    pivot = v3(),
    outer = v3(),
    n = v3(),
    ahead = v3();
  let riding = false;
  return (zone: string, phase: number) => {
    if (!insideLoop(zone)) {
      if (riding) {
        group.matrix.identity();
        group.matrixAutoUpdate = true;
        group.matrixWorldNeedsUpdate = true;
        lamps.forEach((m, i) => (m.intensity = strength[i]));
        light.visible = false;
        riding = false;
      }
      return;
    }
    if (!riding) {
      group.matrixAutoUpdate = false;
      light.visible = true;
      lamps.forEach((m, i) => (m.intensity = strength[i] * (m instanceof T.HemisphereLight ? 0.52 : 0.16)));
      riding = true;
    }
    const t = filtratePosition(loopPhase(loopFraction(phase))).t;
    path.getPoint(t, eye);
    path.getTangent(t, along);
    n.set(0, 0, 1);
    right.crossVectors(along, n).normalize();
    up.crossVectors(right, along);
    const wall = zone === "loop-wall";
    if (wall) {
      const theta = pi * smooth(11.5, 16, t * 29);
      outer.copy(right).multiplyScalar(cos(theta)).addScaledVector(up, sin(theta));
      back.copy(outer).negate();
      up.copy(along);
      right.crossVectors(up, back);
    } else {
      path.getPoint(t + 0.009, ahead);
      back.subVectors(eye, ahead).normalize();
      right.crossVectors(n, back).normalize();
      up.crossVectors(back, right);
    }
    pivot.copy(eye).addScaledVector(back, -passageEye.radius);
    group.matrix.makeBasis(right, up, back).setPosition(pivot).invert();
    group.matrixWorldNeedsUpdate = true;
    light.position
      .copy(eye)
      .addScaledVector(up, 0.37)
      .addScaledVector(back, wall ? 0.93 : -0.67);
    const wide = 1 - smooth(9.4, 11, t * 29) + smooth(15, 17, t * 29);
    light.intensity = (wall ? 6.68 : 6.28) * (1 + 0.76 * wide);
  };
}
