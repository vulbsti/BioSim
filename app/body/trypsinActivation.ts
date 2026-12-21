import * as T from "three";
import { diorama, v3, smooth, noise, type InteriorScene } from "./tissue";
import { spot, scatter } from "./cells";
import { traceProtein } from "./ferroportin";
import { envelope } from "./amylase";
import { sphereAt, strut, combined } from "./starch";
import activator from "./enteropeptidase.json" with { type: "json" };
import mature from "./trypsin.json" with { type: "json" };

// The source shows the active human enzyme, with the new N-terminus
// already tucked in. Separate the first four positions to illustrate
// this movement. Keep their far end on the fifth resolved position.
const point = (p: number[]) => v3().fromArray(p).multiplyScalar(0.01);
const pivot = v3(3.63, 1.24, 2.2);
const oriented = (p: number[]) =>
  point(p)
    .applyAxisAngle(v3(0, 0, 1), -Math.PI / 2)
    .add(pivot);
const folded = mature.enzyme[0].trace.slice(0, 5).map(oriented);
const loose = [v3(0.78, 0.43, 0.99), v3(1.05, 0.63, 1), v3(1.38, 0.61, 1.19), v3(1.68, 0.8, 1.22), folded[4]];
// Illustrative path of the eight-residue activation peptide. The
// bound substrate was not resolved to individual residues.
const extension = [
  v3(0.21, 0.25, 0.71),
  v3(0.05, 0.45, 1.02),
  v3(-0.12, 0.23, 1.27),
  v3(-0.32, 0.48, 1.5),
  v3(-0.64, 0.58, 1.7),
  v3(-0.89, 0.37, 1.85),
  v3(-0.82, 0.07, 2.07),
  v3(-0.54, -0.09, 2.28),
];
const offset = v3(2.0, 0.6, 0.62);
const turns = loose.slice(0, 4).map((a, i) => {
  const start = a.clone().sub(loose[i + 1]),
    finish = folded[i].clone().sub(folded[i + 1]);
  const length = start.length(),
    desired = finish.length();
  const rotation = new T.Quaternion().setFromUnitVectors(start.normalize(), finish.normalize());
  return { start, length, desired, rotation };
});
export function activationAt(t: number, held = false) {
  const arrival = 1 - smooth(0.035, 0.347, t),
    depart = smooth(0.7, 0.985, t),
    drift = held ? 0 : smooth(0.465, 0.915, t),
    seat = held ? 0 : smooth(0.59, 0.85, t);
  const shift = offset
    .clone()
    .multiplyScalar(arrival)
    .addScaledVector(v3(0.38, -0.48, 0.245), depart);
  const link = held || t < 0.465;
  // Rotate the short segment around its anchor. Straight interpolation
  // through the fold would briefly collapse its links to nearly zero.
  const end = [folded[4].clone().add(shift)];
  for (let i = turns.length - 1; i >= 0; i--) {
    const { start, length, desired, rotation } = turns[i];
    const step = start.clone().applyQuaternion(new T.Quaternion().slerp(rotation, seat));
    end.unshift(end[0].clone().addScaledVector(step, T.MathUtils.lerp(length, desired, seat)));
  }
  const tail = extension.map((p, i) =>
    p
      .clone()
      .sub(extension[0])
      .applyAxisAngle(v3(0, 0, 1), drift * 0.75)
      .add(extension[0])
      .add(link ? shift : v3())
      .addScaledVector(v3(-1.52, 1.73, 0.654 + 0.038 * i), drift),
  );
  return { end, tail, shift, link, seat };
}

export function activationScene(): InteriorScene {
  const room = diorama();
  // A small patch of brush border. The missing membrane-proximal
  // domains continue from the first resolved point of the heavy chain.
  const layer = scatter(room, "border", new T.IcosahedronGeometry(1, 1), spot(0xa24537, 0.053), 2600);
  const deep = scatter(room, "border", new T.IcosahedronGeometry(1, 1), spot(0x80303b, 0.063), 2600);
  for (let j = -16; j <= 14; j++)
    for (let i = -38; i <= 38; i++) {
      const index = (j + 16) * 100 + i + 38;
      const x = 0.243 * (i + (j % 2) * 0.5),
        z = 0.235 * j;
      const y =
        -4.69 + 0.056 * noise(index) + 0.038 * x - 0.055 * z * z + 0.1 * Math.sin(0.82 * x - 0.53 * z);
      layer.put(x, y, z, 0.14, 0.16 + 0.067 * noise(index + 7), 0.14);
      deep.put(x, y - 0.45, z, 0.116, 0.47, 0.11, 0.14 * Math.sin(x + z));
    }
  layer.end();
  deep.end();
  const root = point(activator.base[0].trace[0]);
  const stalk = new T.CatmullRomCurve3([
    root,
    v3(1.6, -2.87, 1.1),
    v3(1.41, -3.6, 1.48),
    v3(1.58, -4.85, 1.57),
  ]);
  const stem = spot(0x975777, 0.04);
  room.add("border", new T.Mesh(new T.TubeGeometry(stalk, 36, 0.2, 14), stem));
  for (let i = 0; i < 3; i++) {
    const lobe = room.add("border", new T.Mesh(new T.SphereGeometry(1, 22, 16), stem));
    lobe.position.copy(stalk.getPoint(0.19 + i * 0.26));
    lobe.scale.set(0.32, 0.46, 0.31);
    lobe.rotation.z = (i - 1) * 0.23;
  }
  const enzyme = new T.Group();
  room.group.add(enzyme);
  enzyme.rotation.z = -Math.PI / 2;
  const scaffold = mature.enzyme.map((r, i) => (i ? r : { ...r, trace: r.trace.slice(4) }));
  function protein(
    id: string,
    chain: typeof scaffold,
    tone: number,
    tint: number,
    extent: number,
    offset: number,
    group = room.group,
  ) {
    room.add(id, new T.Mesh(traceProtein(chain, 1.09), spot(tone, 0.101)), group);
    const wash = spot(tint, 0.051);
    wash.transparent = true;
    wash.depthWrite = false;
    wash.opacity = 0.211;
    room.add(id, envelope(chain, wash, extent, offset), group).renderOrder = 2;
  }
  protein("activator", activator.base, 0x744495, 0x9959bb, 6.4, 0);
  protein("activator", activator.light, 0xbd6586, 0xe188a4, 3.57, 0.3);
  protein("protein", scaffold, 0x158298, 0x68e4df, 3.02, 0.84, enzyme);
  const tip = activator.tip.map(point);
  const site = combined([
    ...tip.map((p) => sphereAt(p, 0.12)),
    strut(tip[0], tip[1], 0.067),
    strut(tip[1], tip[2], 0.067),
  ]);
  room.add("activator", new T.Mesh(site, spot(0xff745d, 0.32)));
  const ball = new T.SphereGeometry(1, 18, 14),
    rod = new T.CylinderGeometry(1, 1, 1, 12);
  const yAxis = v3(0, 1, 0);
  function join(m: T.Mesh, a: T.Vector3, b: T.Vector3, r: number) {
    m.position.lerpVectors(a, b, 0.5);
    m.scale.set(r, a.distanceTo(b), r);
    m.quaternion.setFromUnitVectors(yAxis, b.clone().sub(a).normalize());
  }
  function strand(id: string, count: number, color: number) {
    const mat = spot(color, 0.21);
    const nodes = Array.from({ length: count }, () => room.add(id, new T.Mesh(ball, mat)));
    const bonds = nodes.slice(1).map(() => room.add(id, new T.Mesh(rod, mat)));
    return (pts: T.Vector3[]) => {
      nodes.forEach((m, i) => {
        m.position.copy(pts[i]);
        m.scale.setScalar(i ? 0.137 : 0.167);
      });
      bonds.forEach((m, i) => join(m, pts[i], pts[i + 1], 0.074));
    };
  }
  const tail = strand("tail", 8, 0xffa122),
    end = strand("end", 5, 0x86ffbf);
  const link = room.add("tail", new T.Mesh(rod, spot(0xff0928, 0.66)));
  const update: InteriorScene["update"] = (_f, _dt, _breath, target, _opening, t = 0.37, _late, study) => {
    const now = activationAt(t, study?.blocked);
    enzyme.position.copy(pivot).add(now.shift);
    tail(now.tail);
    end(now.end);
    link.visible = now.link;
    if (now.link) join(link, now.tail[0], now.end[0], 0.128);
    room.focus(target);
  };
  return { ...room, update };
}
