import * as T from "three";
import type { Bend } from "./coronaryBend";
import type { Profile } from "./coronaryProfile";
import { passageEye } from "./insideBend";
import { sat, type diorama, tissue as surface } from "./tissue";
import { endothelium } from "./arteryLining";

// The narrowing is eccentric. A camera following the original axis
// would go through the deposit. Use the changing lumen center and tilt
// toward the opening ahead. Keep the wall's upper direction as up.
export function coronarySeat(b: Bend, profile: Profile, travel: number) {
  const t = 0.025 + 0.765 * sat(travel);
  const centered = (s: number, high: number) => {
    const { p, up, front } = b.at(s),
      r = profile.radius(s);
    return p.addScaledVector(up, b.radius * (1 - r + high * r)).addScaledVector(front, b.radius * r * 0.13);
  };
  const eye = centered(t, 0.16),
    aim = centered(Math.min(1, t + 0.112), 0.04);
  const back = eye.clone().sub(aim).normalize();
  const right = b.at(t).up.cross(back).normalize();
  const up = back.clone().cross(right);
  const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
  const frame = new T.Matrix4().makeBasis(right, up, back).setPosition(pivot).invert();
  return { eye, aim, t, frame };
}

// Reuse the section, including the same cells and cut geometry. Hide
// the illustrative transverse film while the viewer is inside it.
export function coronaryRide(d: ReturnType<typeof diorama>) {
  const stage = d.group;
  // The atlas segment ends abruptly. Run out the lining into blood-colored
  // haze for both directions of look. Each far end is beyond the fog range.
  const extensions = [0, 1].map((end) => {
    const paint = surface(0x9f4845, "vessel", 0.39, 0.75);
    endothelium(paint);
    const geo = new T.CylinderGeometry(1, 1, 62, 52, 1, false);
    const uv = geo.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 0.6, uv.getX(i));
    const m = d.add("lining", new T.Mesh(geo, paint));
    m.visible = false;
    return { m, end };
  });
  const lamps = stage.children.filter((x): x is T.Light => x instanceof T.Light);
  const base = lamps.map((l) => l.intensity);
  const tissue = stage.children.filter((x): x is T.Mesh => x instanceof T.Mesh);
  const film = tissue.filter((m) => m.name === "blood" && !(m instanceof T.InstancedMesh));
  const sleeve = new T.Group();
  sleeve.matrixAutoUpdate = false;
  const eyeLight = new T.PointLight(0xffdac5, 34, 59, 1.47);
  const opening = new T.PointLight(0xff885d, 27, 39, 1.43);
  eyeLight.position.set(-0.75, 1.84, 1.2);
  opening.position.set(0, 2, -15);
  eyeLight.visible = opening.visible = false;
  stage.add(sleeve, eyeLight, opening);
  let live = false;
  return (inside: boolean, b: Bend, profile: Profile, travel: number) => {
    if (live !== inside) {
      live = inside;
      lamps.forEach((light, i) => (light.intensity = base[i] * (live ? 0.155 : 1)));
      eyeLight.visible = opening.visible = live;
      if (live) sleeve.add(...tissue);
      else stage.add(...tissue);
      for (const m of film) m.visible = !inside;
      for (const { m } of extensions) m.visible = inside;
    }
    if (!inside) return;
    for (const { m, end } of extensions) {
      const { p, up, front } = b.at(end);
      const forward = up
        .cross(front)
        .normalize()
        .multiplyScalar(end ? 1 : -1);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), forward);
      m.position.copy(p).addScaledVector(forward, 30.7);
      m.scale.set(b.radius * 0.986, 1, b.radius * 0.986);
    }
    const seat = coronarySeat(b, profile, travel);
    sleeve.matrix.copy(seat.frame);
    sleeve.matrixWorldNeedsUpdate = true;
    stage.userData.station = seat.t;
    return seat;
  };
}
