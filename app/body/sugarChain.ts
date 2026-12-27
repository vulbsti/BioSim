import * as T from "three";
import data from "./glycogenFold.json" with { type: "json" };
import { combined, ring, sphereAt, strut } from "./starch";
import { spot, type Section } from "./cells";
import { cos, sin, v3 } from "./tissue";

const coordinates = (a: number[][]) => a.map((p) => v3().fromArray(p).multiplyScalar(0.01));
export const unit = coordinates(data.sugar);
export const ligand = coordinates(data.carrier);
const first = unit[0],
  fourth = unit[6],
  sixth = unit[8];
const anchor = ligand[data.names.indexOf("O3B")];
const xAxis = v3(1, 0, 0);
const tipRotation = new T.Quaternion().setFromAxisAngle(xAxis, -0.51);
export const terminal = first.clone().applyQuaternion(tipRotation);
export const attachedO = terminal.clone().add(v3(0.144, 0, 0));

function ringGeometry() {
  return combined([ring(unit), strut(unit[7], sixth, 0.036)]);
}
function oxygens() {
  return combined([5, 6, 8].map((i) => sphereAt(unit[i], i === 5 ? 0.066 : 0.058)));
}

// Short, opened-out fragment. Incoming glucose reaches the non-reducing
// end at the left of the main axis. Show a lateral branch through O6.
// All sugars use the same rigid ring. The torsion angles are illustrative.
export function glycogenFragment(scene: Section) {
  const carbon = ringGeometry(),
    oxygen = oxygens();
  const base = spot(0xb5807b, 0.11),
    red = spot(0xe25f55, 0.16),
    branch = spot(0xb58ece, 0.15),
    connection = spot(0xd6a688, 0.08),
    marked = spot(0xeac1f7, 0.16);
  const links: T.BufferGeometry[] = [];
  function add(q: T.Quaternion, delta: T.Vector3, arm = false) {
    const c = scene.add(arm ? "branch" : "glycogen", new T.Mesh(carbon, arm ? branch : base));
    const o = scene.add(arm ? "branch" : "glycogen", new T.Mesh(oxygen, arm ? marked : red));
    for (const m of [c, o]) {
      m.position.copy(delta);
      m.quaternion.copy(q);
    }
    return (point: T.Vector3) => point.clone().applyQuaternion(q).add(delta);
  }
  let next = attachedO.clone();
  const twigs: T.BufferGeometry[] = [];
  for (let i = 0; i < 11; i++) {
    const q = new T.Quaternion().setFromEuler(
      new T.Euler(
        -0.16 + 0.69 * sin(1.53 * i),
        0.12 + 0.63 * sin(0.8 * i),
        0.49 * sin(0.94 * i) - 0.18,
        "ZYX",
      ),
    );
    const p = add(q, next.clone().sub(fourth.clone().applyQuaternion(q)));
    const start = p(first);
    next = start.clone().add(xAxis.clone().applyQuaternion(q).multiplyScalar(0.144));
    if (i < 10) links.push(strut(start, next, 0.041));
    if (i !== 3) continue;
    // A branch grows from the C6 arm of an existing residue.
    let pivot = p(sixth);
    for (let j = 0; j < 7; j++) {
      const angle = 2.54 - 0.22 * j + 0.12 * sin(1.5 * j);
      const axis = v3(cos(angle), sin(angle), -0.3 - 0.19 * cos(j * 0.84)).normalize();
      const side = new T.Quaternion().setFromUnitVectors(xAxis, axis.clone().negate());
      side.multiply(new T.Quaternion().setFromAxisAngle(xAxis, 0.5 * sin(j + 1)));
      const c1 = pivot.clone().addScaledVector(axis, 0.143);
      twigs.push(strut(pivot, c1, 0.039));
      const sidePoint = add(side, c1.clone().sub(first.clone().applyQuaternion(side)), true);
      pivot = sidePoint(fourth);
    }
  }
  scene.add("glycogen", new T.Mesh(combined(links), connection));
  scene.add("branch", new T.Mesh(combined(twigs), spot(0xd9b3f5, 0.17)));
  return { carbon, oxygen };
}

// A nucleotide carrier, and a separate free phosphate for the catabolic
// reaction. The phosphate placement is chosen for legibility.
export function travellingUnit(scene: Section, body: ReturnType<typeof glycogenFragment>) {
  const sugar = new T.Group(),
    carrier = new T.Group(),
    phosphate = new T.Group();
  scene.group.add(sugar, carrier, phosphate);
  const bright = spot(0xffc343, 0.57),
    cherry = spot(0xff714e, 0.39);
  scene.add("unit", new T.Mesh(body.carbon, bright), sugar);
  scene.add("unit", new T.Mesh(body.oxygen, cherry), sugar);
  const udp = spot(0x4abda8, 0.28),
    p = spot(0x99d4ff, 0.36),
    violet = spot(0xb6bafa, 0.18);
  const nucleus: T.BufferGeometry[] = [],
    ends: T.BufferGeometry[] = [];
  for (let i = 0; i < ligand.length; i++) {
    const pos = ligand[i],
      name = data.names[i];
    (name.includes("P") ? ends : nucleus).push(sphereAt(pos, name.includes("P") ? 0.09 : 0.059));
  }
  for (const [i, j] of data.links) nucleus.push(strut(ligand[i], ligand[j], 0.03));
  scene.add("partner", new T.Mesh(combined(nucleus), udp), carrier);
  scene.add("partner", new T.Mesh(combined(ends), p), carrier);
  const mid = ligand[data.names.indexOf("PB")];
  const pieces: T.BufferGeometry[] = [];
  for (const name of ["O1B", "O2B", "O3B", "O3A"]) {
    const at = ligand[data.names.indexOf(name)];
    pieces.push(strut(mid, at, 0.032), sphereAt(at, 0.062));
  }
  scene.add("partner", new T.Mesh(combined(pieces), violet), phosphate);
  scene.add("partner", new T.Mesh(sphereAt(mid, 0.091), p), phosphate);
  const link = scene.add("link", new T.Mesh(new T.CylinderGeometry(1, 1, 1, 16), spot(0xfff19b, 0.62)));
  const toPartner = scene.add("partner", new T.Mesh(link.geometry, spot(0x9cfcda, 0.41)));
  function bridge(m: T.Mesh, a: T.Vector3, b: T.Vector3, r: number) {
    m.visible = r > 0.0001;
    if (!m.visible) return;
    m.position.lerpVectors(a, b, 0.5);
    m.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize());
    m.scale.set(r, a.distanceTo(b), r);
  }
  return function place(
    reverse: boolean,
    position: T.Vector3,
    free: T.Vector3,
    joined: number,
    paired: number,
    turn: number,
  ) {
    phosphate.visible = reverse;
    carrier.visible = !reverse;
    for (const part of [phosphate, carrier]) for (const m of part.children) m.visible = part.visible;
    const partner = reverse ? phosphate : carrier;
    sugar.position.copy(position);
    partner.position.copy(free);
    sugar.quaternion.setFromEuler(new T.Euler(0.22 * turn, 0.31 * turn, -0.27 * turn)).multiply(tipRotation);
    partner.quaternion.copy(sugar.quaternion);
    const c1 = first.clone().applyQuaternion(sugar.quaternion).add(position);
    const oxygen = anchor.clone().applyQuaternion(partner.quaternion).add(free);
    bridge(link, c1, attachedO, 0.06 * joined);
    bridge(toPartner, c1, oxygen, 0.044 * paired);
  };
}
