import * as T from "three";
import { flakeAcross } from "./outletFragments";
import { meniscus } from "./pylorus";
import { crossSection, passing, ductOpening, papillaAt, type Inlet } from "./inlet";
import { followingAllowed, portionRing } from "./outletPortion";
import { squeezeSeconds } from "./gastric";
import { bendIndex } from "./villusSite";
import { smooth } from "./tissue";
export const wallSeat = (zone?: string) =>
  zone?.startsWith("beside-leaf-") ? bendIndex(zone.slice(7)) : undefined;
export const withinBend = (zone: string | undefined) =>
  zone === "in-bend" || zone === "face-ducts" || wallSeat(zone) !== undefined;
export const onPortion = (zone: string | undefined) =>
  zone === "one-portion" || withinBend(zone) || zone === "bend-tip";
export const passageEye = { radius: 0.23, fov: 85 };
const length = crossSection(1).s;

// Travel behind a single portion. A short lag keeps the viewer in
// the widened part as the crest passes the sphincter. Use the local
// front of the cut as up, including where the bend descends vertically.
export function lookAlongBend(a: Inlet) {
  const lead = portionRing(a.elapsed / squeezeSeconds);
  const s = lead.s - 8.1;
  const r = crossSection(Math.max(0, s) / length);
  if (s < 0) r.p.addScaledVector(r.along, s);
  const h = passing(r, a);
  const eye = r.p.clone().addScaledVector(r.front, h.inside * 0.39);
  const ahead = crossSection((lead.s + 3.6) / length);
  const aim = ahead.p.clone().addScaledVector(ahead.front, 0.032 * lead.radius);
  // Let the orifice enter the middle of the view as it passes,
  // without orbiting the camera or changing its drag offset.
  const pass = (lead.s - papillaAt + 4) / 12;
  const interest = Math.exp(-pass * pass);
  aim.addScaledVector(ahead.side, interest * 6.2);
  // Look slightly ahead of the moving flake. Keep a clear view of
  // the opening while the food crosses the two streams.
  if (followingAllowed(a) && !a.water) {
    const [side, height] = meniscus(passing(lead, a), flakeAcross(a.elapsed / squeezeSeconds));
    const at = lead.p.clone().addScaledVector(lead.side, side).addScaledVector(lead.front, height);
    const look = at.sub(eye).setLength(aim.distanceTo(eye)).add(eye);
    aim.lerp(look, 0.73 - 0.24 * interest);
  }
  const back = eye.clone().sub(aim).normalize();
  const right = r.front.clone().cross(back).normalize();
  const up = back.clone().cross(right);
  const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
  return { eye, lead, frame: new T.Matrix4().makeBasis(right, up, back).setPosition(pivot).invert() };
}

// A fixed place in the same lumen. Turn toward the papilla and
// look across both streams while food passes the camera.
export function lookAtOpening() {
  const { origin, normal, horizontal, up } = ductOpening;
  const eye = origin
    .clone()
    .addScaledVector(normal, 5.05)
    .addScaledVector(horizontal, 1.36)
    .addScaledVector(up, 2.75);
  const aim = origin
    .clone()
    .addScaledVector(normal, 1.14)
    .addScaledVector(horizontal, -0.75)
    .addScaledVector(up, -0.8);
  const back = eye.clone().sub(aim).normalize();
  const right = horizontal.clone().addScaledVector(up, 0.32).cross(back).normalize();
  const above = back.clone().cross(right);
  const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
  return new T.Matrix4().makeBasis(right, above, back).setPosition(pivot).invert();
}

// Stay beside one patch as the leading crest passes. Use the moving
// wall for the frame rather than the selected object: another pick
// should leave the viewpoint alone. The top of the pool is +front.
export function besideVillus(a: Inlet, r: ReturnType<typeof crossSection>, basis: T.Matrix4) {
  const tip = new T.Vector3(0.08, 0, 0.52).applyMatrix4(basis);
  const inward = r.p.clone().sub(tip);
  inward.addScaledVector(r.along, -inward.dot(r.along)).normalize();
  // Look across the film from just outside the tips. A longer view down
  // the bend puts the previous row of villi in front of this contact.
  const height = new T.Vector3().setFromMatrixColumn(basis, 2).length();
  const distance = 0.69 + 0.33 * smooth(0.27, 0.64, height);
  const back = inward.clone().multiplyScalar(0.49).addScaledVector(r.along, -0.69).multiplyScalar(distance);
  const h = passing(r, a);
  const dorsal = tip.clone().sub(r.p).dot(r.front);
  const ceiling = meniscus(h, 0.87)[1];
  const amount = Math.max(0.26, ceiling - dorsal + 0.32 - back.dot(r.front));
  back.addScaledVector(r.front, Math.min(amount, 2.45));
  const eye = tip.clone().add(back);
  back.normalize();
  const up = r.front.clone();
  if (Math.abs(up.dot(back)) > 0.91) up.copy(inward).negate();
  const right = up.clone().cross(back).normalize();
  up.crossVectors(back, right);
  return new T.Matrix4()
    .makeBasis(right, up, back)
    .setPosition(eye.addScaledVector(back, -passageEye.radius))
    .invert();
}

// Keep orbit controls local. Move the atlas, the lining, the duct
// mouths and every pickable moving part together through this frame.
export function movingBend(group: T.Group) {
  const contents = new T.Group();
  const meshes = group.children.filter((x) => x instanceof T.Mesh);
  const lights = group.children.filter((x) => x instanceof T.Light);
  const opening = lookAtOpening();
  const brightness = lights.map((l) => l.intensity);
  const glow = new T.PointLight(0xffd5b1, 21, 44, 1.36);
  glow.position.set(-1, 1, 1);
  glow.visible = false;
  contents.matrixAutoUpdate = false;
  group.add(contents, glow);
  let riding = false;
  return function adjust(a: Inlet, inside: boolean, atTip = false, atOpening = false, wall?: T.Matrix4) {
    contents.visible = !atTip;
    glow.visible = inside && !atTip;
    for (const light of lights) light.visible = !atTip;
    if (inside !== riding) {
      (inside ? contents : group).add(...meshes);
      lights.forEach((l, i) => (l.intensity = brightness[i] * (inside ? 0.26 : 1)));
      riding = inside;
    }
    if (inside) {
      glow.intensity = wall ? 2.58 : 21;
      contents.matrix.copy(wall ?? (atOpening ? opening : lookAlongBend(a).frame));
      contents.matrixWorldNeedsUpdate = true;
    }
  };
}

export function passageWindow(group: T.Group, camera: T.PerspectiveCamera) {
  const leaf = group.getObjectByName("selectedVillus");
  if (!(leaf instanceof T.InstancedMesh) || !leaf.visible) return;
  // The root tilts with each contraction. Use the live instance, including
  // its lean, so that the liquid reaches the same height in both views.
  const m = new T.Matrix4();
  leaf.getMatrixAt(0, m);
  m.premultiply(leaf.matrixWorld);
  const center = new T.Vector3(0, 0.53, 0).applyMatrix4(m);
  const axis = camera.position.clone().sub(center);
  const scale = 1.68 * new T.Vector3().setFromMatrixColumn(m, 1).length();
  return { key: "villus", kind: "passage", center, axis, point: center.toArray(), scale, fov: 31 } as const;
}

// Magnify the same projection from the observer's side of the lumen.
// Use the world transform after the travelling camera has moved the bend.
export function villusWindow(group: T.Group, camera: T.PerspectiveCamera) {
  const leaf = group.getObjectByName("selected-villus");
  if (!leaf?.visible) return;
  const center = leaf.localToWorld(new T.Vector3(0.08, 0, 0.54));
  const axis = camera.position.clone().sub(center);
  const height = new T.Vector3().setFromMatrixColumn(leaf.matrixWorld, 2).length();
  const width = new T.Vector3().setFromMatrixColumn(leaf.matrixWorld, 0).length();
  const scale = Math.max(1.6 * height, 3.1 * width);
  return { key: "villus", kind: "bend", center, axis, point: center.toArray(), scale, fov: 31 } as const;
}
