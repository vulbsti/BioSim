import * as T from "three";
import { ball, thigh, shin, sole, stride, smooth, type Pace } from "./walking";

// Atlas coordinates in mm. Both legs are driven by one aggregate right-leg
// record, half a cycle apart. The spine and arms are an illustration.
export const trunk = 0,
  pelvis = 1,
  head = 2;
const side = (i: number, twist: number, sign: number) => ({
  sign,
  middle: twist,
  hand: twist + 1,
  // Shoulder and forearm axes from the atlas. The latter runs
  // from the ulnar head to the radial head.
  upper: new T.Vector3(-45 * sign, 269, 9).normalize(),
  axis: new T.Vector3(-7 * sign, 217, -43).normalize(),
  arm: i,
  forearm: i + 1,
  femur: i + 2,
  tibia: i + 3,
  patella: i + 4,
  foot: i + 5,
  toes: i + 6,
});
export const right = side(3, 17, -1),
  left = side(10, 19, 1),
  strideJointCount = left.hand + 1;

// Spread the turn along the forearm instead of winding up the wrist.
// The intermediate angle keeps the cross section round with two weights.
export function forearmLink(k: typeof right, y: number, out: T.Vector3) {
  if (y > 1007) return out.set(k.middle, k.forearm, smooth(1007, 1060, y));
  return out.set(k.hand, k.middle, smooth(939, 1007, y));
}
const kneeY = sole + shin,
  hipY = kneeY + thigh,
  ankleZ = -23;
export function strideRig() {
  const bones = Array.from({ length: strideJointCount }, () => new T.Bone());
  const rig = new T.Skeleton(bones);
  const m = bones.map((b) => b.matrixWorld);
  const a = new T.Matrix4(),
    b = new T.Matrix4(),
    c = new T.Matrix4();
  function hinge(matrix: T.Matrix4, pivot: number, z: number, angle: number) {
    return matrix
      .multiply(a.makeTranslation(0, pivot, z))
      .multiply(b.makeRotationX(angle))
      .multiply(a.makeTranslation(0, -pivot, -z));
  }
  function pose(pace: Pace, t: number, walk = true) {
    const f = stride(pace, t),
      phase = t * 2 * Math.PI;
    if (!walk) {
      for (const matrix of m) matrix.identity();
      return f;
    }
    const sway = -17 * Math.sin(phase - 0.16),
      rise = f.lift - hipY;
    m[pelvis].makeTranslation(sway, rise, 0);
    m[trunk]
      .copy(m[pelvis])
      .multiply(a.makeTranslation(0, hipY, ankleZ))
      .multiply(b.makeRotationZ(-0.014 * Math.sin(phase)))
      .multiply(b.makeRotationY(-0.078 * Math.cos(phase)))
      .multiply(b.makeRotationX(0.033 + 0.005 * Math.cos(2 * phase)))
      .multiply(a.makeTranslation(0, -hipY, -ankleZ));
    m[head]
      .copy(m[trunk])
      .multiply(a.makeTranslation(0, 1470, ankleZ))
      .multiply(b.makeRotationY(0.052 * Math.cos(phase)))
      .multiply(b.makeRotationX(-0.03))
      .multiply(a.makeTranslation(0, -1470, -ankleZ));
    function leg(k: typeof right, limb: typeof f.right) {
      // The arm goes back as this heel lands. Elbow and hand follow the
      // shoulder with a small delay. Only the leg has measured angles.
      const angle = 2 * Math.PI * limb.m.phase;
      const shoulder = Math.cos(angle - 0.17);
      const elbow = Math.cos(angle - 0.53);
      // Turn a little at the shoulder as well. A slight lateral angle
      // keeps the fingertips clear of the thigh in the middle of a step.
      m[k.arm]
        .copy(m[trunk])
        .multiply(a.makeTranslation(164 * k.sign, 1392, -23))
        .multiply(b.makeRotationX(shoulder * 0.275 + 0.108))
        .multiply(b.makeRotationZ(0.08 * k.sign))
        .multiply(b.makeRotationAxis(k.upper, -0.36 * k.sign))
        .multiply(a.makeTranslation(-164 * k.sign, -1392, 23));
      hinge(m[k.forearm].copy(m[k.arm]), 1123, -32, -0.217 + 0.126 * elbow);
      const turn = -k.sign * (0.89 + 0.088 * Math.sin(angle - 0.35));
      for (const joint of [k.middle, k.hand]) {
        m[joint]
          .copy(m[k.forearm])
          .multiply(a.makeTranslation(238 * k.sign, 890, 15))
          .multiply(b.makeRotationAxis(k.axis, joint === k.hand ? turn : turn * 0.5))
          .multiply(a.makeTranslation(-238 * k.sign, -890, -15));
      }
      // A small coronal rotation about the ankle shifts the pelvis across
      // the planted foot while keeping the sole at its belt position.
      const tilt = -Math.asin(sway / (f.lift - limb.y));
      c.makeTranslation(0, limb.y, 0)
        .multiply(b.makeRotationZ(tilt))
        .multiply(a.makeTranslation(0, -limb.y + rise, 0));
      hinge(m[k.femur].copy(c), hipY, ankleZ, -limb.hip);
      hinge(m[k.tibia].copy(m[k.femur]), kneeY, ankleZ, limb.knee);
      hinge(m[k.patella].copy(m[k.femur]), kneeY, ankleZ, 0.59 * limb.knee);
      m[k.foot]
        .makeTranslation(0, limb.y, limb.z + ankleZ)
        .multiply(b.makeRotationX(-limb.pitch))
        .multiply(a.makeTranslation(0, -sole, -ankleZ));
      hinge(m[k.toes].copy(m[k.foot]), 0, ankleZ + ball, -limb.toeBend);
    }
    leg(right, f.right);
    leg(left, f.left);
    return f;
  }
  return { rig, pose };
}
