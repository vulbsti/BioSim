import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, smooth, sin, cos, pi } from "./tissue";
import { type Section, spot } from "./cells";
import amylases from "./amylases.json" with { type: "json" };

// Molecular displays use nm. Each glucose is a stylized puckered ring,
// the C6 arm and the oxygen at C4. Hydrogens and other OH groups omitted.
export const units = amylases.sugar.map((part) => part.map((p) => v3().fromArray(p).multiplyScalar(0.01)));
export function strut(a: T.Vector3, b: T.Vector3, r: number) {
  const d = b.clone().sub(a);
  const g = new T.CylinderGeometry(r, r, d.length(), 11, 1, false);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()));
  const c = b.clone().lerp(a, 0.5);
  return g.translate(c.x, c.y, c.z);
}
export function sphereAt(p: T.Vector3, r: number) {
  return new T.SphereGeometry(r, 15, 12).translate(p.x, p.y, p.z);
}
export function combined(pieces: T.BufferGeometry[]) {
  const g = mergeGeometries(pieces);
  for (const p of pieces) p.dispose();
  return g;
}
export function ring(u: T.Vector3[]) {
  const pieces: T.BufferGeometry[] = [];
  for (let k = 0; k < 6; k++) {
    pieces.push(sphereAt(u[k], 0.064), strut(u[k], u[(k + 1) % 6], 0.047));
  }
  pieces.push(strut(u[4], u[7], 0.042), sphereAt(u[7], 0.058));
  pieces.push(strut(u[3], u[6], 0.038));
  return combined(pieces);
}

export function starchAt(phase: number, inactive = false) {
  const q = smooth(0.018, 0.35, phase);
  const binding = 1 - q;
  const cut = inactive ? 0 : smooth(0.45, 0.5, phase);
  const leave = smooth(0.54, 0.938, phase);
  const split = leave * cut;
  // Net reaction in one illustrated pass. The two groups begin sharing
  // a pose. Only the active condition lets the maltose pair go its own way.
  const center = v3(
    0.52 * binding + 0.48 * leave,
    0.85 * binding + 0.66 * leave,
    1.23 * binding + 1.37 * leave,
  );
  const turn = new T.Euler(
    -0.41 * binding - 0.45 * leave,
    0.18 * binding + 0.15 * leave,
    -0.128 * binding + 0.15 * leave,
  );
  return { phase, cut, binding, leave, split, center, turn, chains: cut === 1 ? [3, 2] : [5], free: 0 };
}
// When free of the enzyme, turn the rings toward the observer and
// extend the chain so the products are countable. When bound, preserve
// the illustrated pocket pose. Rotate each ring rigidly, placing the
// next O4 from its neighboring C1 to keep each bridge the same length.
export function ringFace(u: T.Vector3[]) {
  const x = u[0].clone().sub(u[6]).normalize();
  const z = v3().crossVectors(x, u[4].clone().sub(u[2])).normalize();
  return new T.Quaternion()
    .setFromRotationMatrix(new T.Matrix4().makeBasis(x, v3().crossVectors(z, x), z))
    .invert();
}
// Reuse the same ring and two visible oxygen sites at the two
// tissue scales. As on the chain, some side groups are omitted.
export function glucoseShapes(scale: number) {
  const u = units[2],
    face = ringFace(u);
  const centroid = u
    .slice(0, 6)
    .reduce((sum, p) => sum.add(p), v3())
    .multiplyScalar(-1 / 6);
  const orient = (g: T.BufferGeometry) =>
    g.translate(centroid.x, centroid.y, centroid.z).applyQuaternion(face).scale(scale, scale, scale);
  return {
    skeleton: orient(ring(u)),
    oxygen: orient(combined([5, 6].map((i) => sphereAt(u[i], i === 5 ? 0.069 : 0.057)))),
  };
}
export function poseRings(free: number) {
  const rot = units.map((u) => new T.Quaternion().slerp(ringFace(u), free));
  const delta = units.map(() => v3());
  const read = (i: number, k: number) => units[i][k].clone().applyQuaternion(rot[i]).add(delta[i]);
  delta[2] = units[2][0].clone().sub(read(2, 0));
  for (const i of [1, 0, 3, 4]) {
    const left = i < 2;
    const from = left ? i + 1 : i - 1;
    const h = left ? 6 : 0,
      k = left ? 0 : 6;
    const original = units[i][k].clone().sub(units[from][h]);
    const d = original.length();
    original.lerp(v3(left ? -d : d, 0, 0), free).setLength(d);
    delta[i] = read(from, h).add(original).sub(read(i, k));
  }
  return { delta, rot, read };
}
export function chain(s: Section) {
  const parent = new T.Group();
  s.group.add(parent);
  const left = new T.Group(),
    right = new T.Group();
  parent.add(left, right);
  const first = spot(0xffb12c, 0.19),
    second = spot(0xffb12c, 0.19);
  const paired = new T.Color(0xff7f43);
  const red = spot(0xf4514e, 0.26);
  const center = spot(0xff4e46, 0.43);
  const linker = spot(0xffefd7, 0.18);
  const groups = units.map((u, i) => {
    const g = new T.Group();
    (i < 3 ? left : right).add(g);
    const id = i < 3 ? "trio" : "pair";
    s.add(id, new T.Mesh(ring(u), i < 3 ? first : second), g);
    if (i !== 3) s.add("oxygen", new T.Mesh(sphereAt(u[6], 0.062), red), g);
    return g;
  });
  const bridges = Array.from({ length: 4 }, (_, i) => {
    const active = i === 2,
      r = active ? 0.045 : 0.033;
    return s.add(
      active ? "link" : "oxygen",
      new T.Mesh(new T.CylinderGeometry(r, r, 1, 12), active ? center : linker),
      i < 3 ? left : right,
    );
  });
  const start = units[2][0],
    end = units[3][6];
  s.add("link", new T.Mesh(sphereAt(end, 0.08), center), groups[3]);
  const droplet = new T.Group();
  groups[2].add(droplet);
  const wet = spot(0x55d4f5, 0.36),
    white = spot(0xe1f7ff, 0.2);
  const water = s.add("water", new T.Mesh(sphereAt(v3(), 0.083), wet), droplet);
  const a = v3(0.086, 0.043, 0),
    b = v3(-0.066, 0.075, 0);
  s.add("water", new T.Mesh(combined([sphereAt(b, 0.044), strut(v3(), b, 0.028)]), white), droplet);
  const hydrogen = s.add("water", new T.Mesh(sphereAt(v3(), 0.044), white), right);
  const entry = start.clone().add(v3(0.2, -0.47, 0.56)),
    finish = start.clone().add(v3(-0.048, -0.092, 0.098));
  const attached = s.add("water", new T.Mesh(strut(start, finish, 0.034), wet), groups[2]);
  const gain = end.clone().add(v3(-0.02, -0.081, 0.052));
  const root = entry.clone();
  const coord = v3();
  return (q: ReturnType<typeof starchAt>) => {
    parent.position.copy(q.center);
    parent.rotation.copy(q.turn);
    left.position.set(-0.32 * q.split, 0.193 * q.split, 0.04 * q.split);
    right.position.set(0.31 * q.split, -0.14 * q.split, 0.12 * q.split);
    left.rotation.set(0.03 * q.split, 0.11 * q.split, 0.17 * q.split);
    right.rotation.set(-0.07 * q.split, -0.175 * q.split, -0.17 * q.split);
    second.color.copy(first.color).lerp(paired, q.cut);
    center.emissiveIntensity = 0.28 + 1.8 * sin(pi * smooth(0.21, 0.625, q.phase)) ** 2;
    const pose = poseRings(q.binding + q.leave);
    groups.forEach((g, i) => {
      g.position.copy(pose.delta[i]);
      g.quaternion.copy(pose.rot[i]);
    });
    bridges.forEach((m, i) => {
      const a = pose.read(i, 0),
        b = pose.read(i + 1, 6),
        d = b.clone().sub(a);
      m.visible = i !== 2 || q.cut < 0.62;
      m.position.copy(a).lerp(b, 0.5);
      m.scale.y = d.length();
      m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
    });
    const approach = smooth(0.13, 0.48, q.phase);
    root.copy(entry).lerp(finish.clone().add(v3(-0.04, -0.154, 0.192)), approach);
    root.y += 0.05 * cos(16 * q.phase) * (1 - approach);
    droplet.position.copy(root).lerp(finish, q.cut);
    coord.copy(a).add(root).applyQuaternion(pose.rot[2]).add(pose.delta[2]);
    hydrogen.position.copy(coord).lerp(gain.clone().applyQuaternion(pose.rot[3]).add(pose.delta[3]), q.cut);
    attached.visible = q.cut > 0.65;
    water.scale.setScalar(1 - 0.185 * q.cut);
  };
}
