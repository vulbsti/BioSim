import * as T from "three";
import { crossSection, passing, papillaAt, type Inlet } from "./inlet";
import { portionRing } from "./outletPortion";
import { squeezeSeconds } from "./gastric";
export const onPortion = (zone: string | undefined) =>
  zone === "one-portion" || zone === "in-bend" || zone === "bend-tip";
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
  const back = eye.clone().sub(aim).normalize();
  const right = r.front.clone().cross(back).normalize();
  const up = back.clone().cross(right);
  const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
  return { eye, lead, frame: new T.Matrix4().makeBasis(right, up, back).setPosition(pivot).invert() };
}

// Keep orbit controls local. Move the atlas, the lining, the duct
// mouths and every pickable moving part together through this frame.
export function movingBend(group: T.Group) {
  const contents = new T.Group();
  const meshes = group.children.filter((x) => x instanceof T.Mesh);
  const lights = group.children.filter((x) => x instanceof T.Light);
  const brightness = lights.map((l) => l.intensity);
  const glow = new T.PointLight(0xffd5b1, 21, 44, 1.36);
  glow.position.set(-1, 1, 1);
  glow.visible = false;
  contents.matrixAutoUpdate = false;
  group.add(contents, glow);
  let riding = false;
  return function adjust(a: Inlet, inside: boolean, atTip = false) {
    contents.visible = !atTip;
    glow.visible = inside && !atTip;
    for (const light of lights) light.visible = !atTip;
    if (inside !== riding) {
      (inside ? contents : group).add(...meshes);
      lights.forEach((l, i) => (l.intensity = brightness[i] * (inside ? 0.26 : 1)));
      riding = inside;
    }
    if (inside) {
      contents.matrix.copy(lookAlongBend(a).frame);
      contents.matrixWorldNeedsUpdate = true;
    }
  };
}
