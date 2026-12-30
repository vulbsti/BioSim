import * as T from "three";
import { brushMembrane, carrier, carrierPose, carrierX } from "./cotransport";
import { traceProtein } from "./ferroportin";
import { envelope } from "./amylase";
import { strut, sphereAt, ring, poseRings } from "./starch";
import { spot } from "./cells";
import { diorama, v3, smooth, sin, cos, pi, type InteriorScene } from "./tissue";
import ref from "./brush.json" with { type: "json" };

const anchor = v3(-3.37, 5.86, 0.69);
const sugar = poseRings(1);
const hinge = sugar.read(3, 0).lerp(sugar.read(4, 6), 0.5);
const glucose = [3, 4].map((i) =>
  Array.from({ length: 8 }, (_, k) => sugar.read(i, k).sub(hinge).multiplyScalar(2.79)),
);
const center = glucose.map((u) =>
  u
    .slice(0, 6)
    .reduce((p, x) => p.add(x), v3())
    .multiplyScalar(1 / 6),
);
const entry = new T.CatmullRomCurve3([
  anchor.clone().add(center[1]),
  v3(-0.95, 6.73, 2.35),
  v3(1.54, 5.6, 1.97),
  v3(carrierX + 0.14, 4.57, 0.88),
]);
const inward = new T.CatmullRomCurve3([
  v3(carrierX, 0, 0.14),
  v3(carrierX + 0.07, -1.12, 0.25),
  v3(carrierX + 0.42, -2.65, 0.63),
  v3(carrierX + 0.74, -3.99, 1.22),
]);
// One enlarged example at the apical boundary. Sodium is an explicit
// local what-if. The aggregate meal has no ion or transporter occupancy.
export function brushAt(t: number, without = false) {
  const arrive = 1 - smooth(0.008, 0.157, t);
  const cut = smooth(0.178, 0.231, t);
  const cross = smooth(0.228, 0.42, t);
  const dock = without ? 0 : smooth(0.434, 0.559, t);
  const leave = without ? 0 : smooth(0.746, 0.946, t);
  const q = carrierPose(t, without);
  const left = anchor
    .clone()
    .add(center[0])
    .add(v3(-0.08, 1.81, 1.32).multiplyScalar(arrive));
  left.add(v3(-1.88, 0.8, 1.05).multiplyScalar(smooth(0.23, 0.43, t)));
  left.y += 0.18 * sin(t * 15) * cross;
  const right = entry.getPoint(cross);
  right.add(v3(-0.08, 1.81, 1.32).multiplyScalar(arrive));
  const outside = right.clone();
  if (without) outside.addScaledVector(v3(1.23, -0.33, 1.2), smooth(0.46, 0.95, t));
  right.copy(outside).lerp(inward.getPoint(leave), dock);
  const na = without
    ? []
    : [-1, 1].map((sign, j) => {
        const come = smooth(0.206 + j * 0.051, 0.419 + j * 0.069, t);
        const p = v3(carrierX + 2.34 * sign, 7.51 - j * 0.86, 0.38 + sin(17 * t + j) * 0.15);
        const end = v3(carrierX + 0.62 * sign - 0.11, j === 1 ? -0.64 : -0.47, 0.21);
        p.lerp(end, come);
        p.x -= sign * 0.41 * sin(come * pi);
        return p.lerp(
          v3(carrierX + sign * 1.77 - 0.22, -3.72 - j * 0.31, 0.59 + sign * 0.38),
          smooth(0.748 + j * 0.023, 0.91 + j * 0.035, t),
        );
      });
  return {
    t,
    cut,
    left,
    right,
    cross,
    na,
    q,
    dock,
    leave,
    inside: leave === 1 ? 1 : 0,
    free: cut === 1 ? 2 : 0,
  };
}

// Place the ring on the same side of the brush in the wider view.
// The villus replay reaches the carrier at .21 and the cytoplasm
// at .27. While the pair is joined its product is outside this lens.
export function cellEntryPhase({ free, cross, dock, leave }: ReturnType<typeof brushAt>) {
  if (!free) return 0;
  if (leave === 1) return 0.27;
  return 0.094 + 0.056 * cross + 0.06 * dock + 0.06 * leave;
}
export function cellWindow(group: T.Group, w: number, h: number) {
  const side = Math.floor(Math.min(w * 0.34, h * 0.29, 194));
  if (side < 92) return;
  return {
    key: "entry-cell",
    kind: "villus",
    point: group.localToWorld(v3(carrierX, 0, 0)).toArray(),
    scale: 25,
    axis: v3(0.4, 0.18, 1),
    center: v3(17, 17.4, -0.4),
    slot: { side, cx: w - 12 - side / 2, cy: side / 2 + 11 },
  };
}

export function brushScene(): InteriorScene {
  const s = diorama();
  const plane = new T.Plane(v3(0, 0, -1), 0.32);
  const lining = new T.Plane(v3(0, 0, -1), 0.78);
  const section = new T.Plane(v3(0, 0, -1), 0.63);
  brushMembrane(s, section);
  const gate = carrier(s, plane);
  const maltase = spot(0x4666bb, 0.13),
    cover = spot(0x718bdd, 0.071);
  cover.transparent = true;
  cover.opacity = 0.33;
  cover.depthWrite = false;
  maltase.clippingPlanes = cover.clippingPlanes = [lining];
  const enzyme = s.add("maltase", new T.Mesh(traceProtein(ref.maltase, 1.46), maltase));
  const skin = s.add("maltase", envelope(ref.maltase, cover, 5.23, 1.54));
  const holder = new T.Group();
  holder.add(enzyme, skin);
  holder.position.copy(anchor);
  holder.scale.setScalar(0.845);
  s.group.add(holder);
  const stalk = s.add("maltase", new T.Mesh(new T.CylinderGeometry(0.27, 0.32, 2.84, 18), maltase));
  stalk.position.set(anchor.x - 0.32, 2.88, anchor.z - 1.26);
  const gold = spot(0xffa927, 0.29),
    tangerine = spot(0xff7a38, 0.35),
    bond = spot(0xff504d, 0.41);
  const rings = glucose.map((u, i) => {
    const group = new T.Group();
    s.group.add(group);
    const g = ring(u.map((p) => p.clone().multiplyScalar(1 / 2.79)));
    g.scale(2.79, 2.79, 2.79);
    g.translate(-center[i].x, -center[i].y, -center[i].z);
    const id = i ? "glucose" : "second";
    s.add(id, new T.Mesh(g, i ? gold : tangerine), group);
    s.add(id, new T.Mesh(sphereAt(u[6].clone().sub(center[i]), 0.153), i ? bond : bond.clone()), group);
    return group;
  });
  const link = s.add(
    "maltase",
    new T.Mesh(
      strut(glucose[0][0].clone().sub(center[0]), glucose[1][6].clone().sub(center[0]), 0.097),
      maltase.clone(),
    ),
  );
  link.material.color.copy(bond.color);
  link.material.emissive.copy(bond.emissive);
  link.material.clippingPlanes = null;
  rings[0].add(link);
  const sodium = spot(0x7bd6ff, 0.41);
  const salt = Array.from({ length: 2 }, () => {
    const g = new T.Group();
    s.group.add(g);
    s.add("salt", new T.Mesh(new T.SphereGeometry(0.236, 22, 16), sodium), g);
    const white = spot(0xeaffff, 0.48);
    for (let j = 0; j < 2; j++) {
      const tag = s.add("salt", new T.Mesh(new T.BoxGeometry(0.23, 0.052, 0.018), white), g);
      tag.position.z = 0.24;
      tag.rotation.z = (pi * j) / 2;
    }
    return g;
  });
  return {
    group: s.group,
    dispose: s.dispose,
    pick: (ray) => {
      const hits = ray.intersectObjects(s.group.children, true).filter((hit) => {
        if (!(hit.object instanceof T.Mesh) || !hit.object.visible) return false;
        return !(hit.object.material.clippingPlanes as T.Plane[] | null)?.some(
          (pl) => pl.distanceToPoint(hit.point) < 0,
        );
      });
      return hits.find((h) => h.object !== skin)?.object.name ?? hits[0]?.object.name;
    },
    update(_f, _dt, _phase, target, opening, t = 0.15, _delay, study) {
      const now = brushAt(t, !!study?.blocked);
      s.group.userData.cellPhase = cellEntryPhase(now);
      plane.constant = 3.79 - 3.54 * opening;
      lining.constant = 3.84 - 3.33 * opening;
      section.constant = 1.36 - 0.85 * opening;
      gate(now.q);
      link.visible = now.cut < 0.5;
      rings[0].position.copy(now.left);
      rings[1].position.copy(now.right);
      rings[0].rotation.set(-0.39 * now.cross, 0.32 * now.cross, -0.35 * now.cross);
      rings[1].rotation.set(0.16 * now.cross, 0.08 * now.cross, 0.62 * now.cross + now.leave);
      rings[1].scale.setScalar(1 - 0.38 * now.dock + 0.36 * now.leave);
      for (let j = 0; j < 2; j++) {
        const p = now.na[j];
        salt[j].children.forEach((c) => (c.visible = !!p));
        if (p) salt[j].position.copy(p);
      }
      s.focus(target);
    },
  };
}
