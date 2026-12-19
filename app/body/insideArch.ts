import * as T from "three";
import { station, ports, atRadius } from "./archPath";
import { passageEye } from "./insideBend";
import { smooth } from "./tissue";

// This is a position along the illustrated centreline, independent of
// the cardiac cycle. An arch-length fraction is not a travel time.
const start = 31,
  end = 165;
export function enterAt(site: string) {
  const outlet = ports.find((p) => p.id === site);
  return outlet
    ? (outlet.s - start) / (end - start)
    : site === "descending"
      ? 0.78
      : site === "ascending" || site === "aortic" || site === "lv"
        ? 0
        : 0.448;
}
export function alongside(u: number) {
  const s = start + (end - start) * u;
  return s < 55
    ? "Ascending"
    : s < 76
      ? "Bend"
      : s < 89
        ? "Trunk"
        : s < 98
          ? "Carotid"
          : s < 108
            ? "Subclavian"
            : s < 140
              ? "Arch"
              : "Descending";
}
export function withinArch(u: number) {
  const s = start + (end - start) * u;
  const view = station(s),
    ahead = station(s + 17);
  // Tilt slightly toward the roof as the outlets approach. Transport
  // the local up direction around the arch to keep the openings above.
  const rise = smooth(53, 80, s) * (1 - smooth(106, 133, s));
  const eye = view.c
    .clone()
    .addScaledVector(view.out, -5.8 * rise)
    .addScaledVector(view.front, -1.1 * (1 - rise));
  const back = view.c.clone().sub(ahead.c).normalize();
  const right = view.out.clone().cross(back).normalize(),
    up = back.clone().cross(right);
  const basis = new T.Matrix4().makeBasis(right, up, back);
  const roof = new T.Matrix4().makeBasis(view.direction, view.front, view.out.clone().negate());
  const angle = new T.Quaternion()
    .setFromRotationMatrix(basis)
    .slerp(new T.Quaternion().setFromRotationMatrix(roof), rise);
  const pivot = eye
    .clone()
    .addScaledVector(new T.Vector3(0, 0, -passageEye.radius).applyQuaternion(angle), 1);
  const frame = new T.Matrix4().makeRotationFromQuaternion(angle).setPosition(pivot).invert();
  return { eye, s, frame };
}

export function positionInArch(group: T.Group) {
  const body = new T.Group();
  const lights = group.children.filter((o) => o instanceof T.Light);
  const intensity = lights.map((l) => l.intensity);
  const dark = new T.Mesh(
    new T.SphereGeometry(260, 20, 14),
    new T.MeshBasicMaterial({ side: T.BackSide, color: 0x310610 }),
  );
  const spot = new T.PointLight(0xffc499, 0, 12, 1.38);
  body.add(spot);
  const local = new T.PointLight(0xffdfca, 95, 54, 1.52);
  local.position.set(-2, 3, 1.8);
  body.name = "aorta passage";
  body.matrixAutoUpdate = false;
  const meshes = group.children.filter((o) => !(o instanceof T.Light));
  body.add(...meshes);
  group.add(body, local, dark);
  dark.visible = local.visible = false;
  return {
    set(u: number | undefined, target: string, stretch: number) {
      const port = ports.find((p) => p.id === target);
      spot.intensity = 0;
      if (port && u !== undefined) {
        const a = station(port.s);
        spot.position.copy(atRadius(a, Math.PI / 2, a.r + a.spread * stretch + 1.7));
        spot.intensity = port.r * 11;
      }
      const inside = u !== undefined;
      if (inside !== local.visible) {
        lights.forEach((l, i) => (l.intensity = intensity[i] * (inside ? 0.32 : 1)));
        dark.visible = local.visible = inside;
      }
      if (u === undefined) {
        body.matrix.identity();
        body.matrixWorldNeedsUpdate = true;
        return undefined;
      }
      const travel = withinArch(u);
      body.matrix.copy(travel.frame);
      body.matrixWorldNeedsUpdate = true;
      return travel.eye;
    },
    dispose() {
      dark.geometry.dispose();
      dark.material.dispose();
    },
  };
}
