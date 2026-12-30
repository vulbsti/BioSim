import * as T from "three";
import { smooth, v3, sin, cos, noise } from "./tissue";
import { combined, sphereAt, strut } from "./starch";
import { spot, type Section } from "./cells";

// One set of symbols across a selected villus and its enlarged section.
// Sizes change between compartments. The micelle ends on the fluid side,
// the products enter separately, and a different package leaves the cell.
function tail() {
  const pieces: T.BufferGeometry[] = [];
  let last = v3();
  for (let i = 0; i < 8; i++) {
    const p = v3((i % 2) * 0.11, -0.197 * i, 0.041 * sin(i));
    pieces.push(sphereAt(p, 0.14 - i * 0.003));
    if (i) pieces.push(strut(last, p, 0.086));
    last = p;
  }
  return combined(pieces);
}
export function lipidCoat(n: number, r: number, bile = false) {
  const pieces: T.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const y = ((i + 0.5) * 2) / n - 1,
      theta = i * 2.39996,
      d = Math.sqrt(1 - y * y);
    const p = v3(d * cos(theta), y, d * sin(theta));
    if (bile && p.z > 0.33) continue; // open the front to show the contents
    const bump = new T.SphereGeometry(1, 10, 7);
    if (bile) bump.scale(0.29, 0.21, 0.084);
    else bump.scale(0.121, 0.113, 0.092);
    bump.rotateZ(6 * noise(i * 5));
    bump.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0, 0, 1), p));
    p.multiplyScalar(r * (0.98 + 0.04 * noise(i + 14)));
    bump.translate(p.x, p.y, p.z);
    pieces.push(bump);
  }
  return combined(pieces);
}
export function fatParcel(room: Section, holder: T.Group, part: string, selectable = false) {
  const active = new T.Group(),
    cargo = new T.Group(),
    salts = new T.Group(),
    packet = new T.Group();
  holder.add(active);
  active.add(cargo, salts, packet);
  active.name = "dietary-lipid";
  cargo.name = "lipid-products";
  packet.name = "chylomicron";
  salts.name = "bile-salts";
  function add(parent: T.Group, g: T.BufferGeometry, color: number, order = 7, opacity = 1) {
    const paint = spot(color, 0.16);
    // Both the passage and the open villus paint lymph walls last.
    // Write its depth so the near face can cover it only once inside.
    const depth = parent === packet;
    paint.depthTest = depth;
    if (depth) paint.depthFunc = T.AlwaysDepth;
    paint.transparent = true;
    paint.depthWrite = depth;
    paint.opacity = opacity;
    const o = room.add(part, new T.Mesh(g, paint), parent);
    // The larger villus exposes these meshes as touch targets. The tunnel
    // handles touches at the level of a whole villus. A hidden parent
    // must never leave an invisible salt or jacket in the picking list.
    const cast = o.raycast;
    o.raycast = selectable
      ? (ray, hits) => {
          if (active.visible && parent.visible && paint.opacity > 0.05) cast.call(o, ray, hits);
        }
      : () => {};
    o.renderOrder = order;
    return o;
  }
  const ribbons = add(salts, lipidCoat(43, 1.05, true), 0x69cd6b, 6);
  const side = tail(),
    chains = [-1, 0, 1].map((i) => add(cargo, side, i ? 0xffdf88 : 0xe6780e, 8));
  const backbone = add(
    cargo,
    combined([
      strut(v3(-0.37, 0, 0), v3(0.37, 0, 0), 0.104),
      ...[-0.37, 0, 0.37].map((x) => sphereAt(v3(x, 0, 0), 0.146)),
    ]),
    0xf45b9b,
    9,
  );
  const core = add(packet, new T.SphereGeometry(0.856, 24, 20), 0xe88424, 9, 0.9);
  const jacket = add(packet, lipidCoat(112, 0.92), 0xffda74, 10);
  // The release point is sampled from the trajectory, not the last frame.
  // This also works if the visitor scrubs backward or jumps directly inside.
  const offset = v3(),
    upright = new T.Quaternion();
  active.visible = false;
  return (
    t: number | undefined,
    p: T.Vector3,
    release: T.Vector3,
    r: number,
    releaseRadius: number,
    faded = false,
  ) => {
    if (t === undefined || r < 0.0001) {
      active.visible = false;
      return;
    }
    active.visible = true;
    if (!selectable) {
      const alpha = faded ? 0.22 : 1;
      backbone.material.opacity = jacket.material.opacity = alpha;
      for (const chain of chains) chain.material.opacity = alpha;
    }
    // Express the enlarged symbols in the same local plane at either tip.
    // The body orbits independently and the cell keeps its native transform.
    active.getWorldQuaternion(upright).invert();
    const unload = smooth(0.115, 0.205, t),
      rebuild = selectable ? smooth(0.249, 0.304, t) : smooth(0.27, 0.335, t),
      pack = selectable ? smooth(0.301, 0.373, t) : smooth(0.321, 0.373, t);
    const drift = smooth(0.165, 0.29, t);
    const free = unload * (1 - rebuild);
    salts.visible = t < 0.29;
    if (salts.visible) {
      salts.position.copy(t < 0.165 ? p : release);
      offset.copy(release).sub(p);
      if (t > 0.165) salts.position.addScaledVector(offset, 0.4 * drift);
      salts.position.y -= releaseRadius * 0.64 * drift;
      salts.rotation.set(-0.22 + drift, -0.25 * sin(t * 22), 0.32 + t * 3);
      salts.quaternion.premultiply(upright);
      salts.scale.setScalar((t < 0.165 ? r : releaseRadius) * (1 + 0.25 * drift));
      ribbons.material.opacity = (1 - smooth(0.219, 0.29, t)) * backbone.material.opacity;
    }
    cargo.visible = pack < 1;
    cargo.scale.setScalar(r * (0.95 + 0.12 * free) * (1 - 0.76 * pack * pack));
    cargo.position.copy(p);
    cargo.rotation.set(0.11 * sin(19 * t), 0.17 * cos(17 * t), 0.16 - 0.61 * t);
    cargo.quaternion.premultiply(upright);
    backbone.position.set(0, 0.86, 0.02);
    for (let i = 0; i < 3; i++) {
      const arm = chains[i],
        s = i - 1;
      arm.position.set(
        s * (0.37 + 0.35 * free),
        0.65 - (0.22 + 0.24 * free) * Math.abs(s) * (1 - rebuild),
        s * 0.09,
      );
      arm.rotation.z = s * (0.095 + 0.218 * free);
    }
    packet.visible = pack > 0;
    if (packet.visible) {
      packet.position.copy(p);
      packet.scale.setScalar(1.17 * r * pack);
      // The coat builds up from one side of the particle in the ER,
      // including the smaller section on a selected villus.
      const g = jacket.geometry;
      const count = g.index?.count ?? g.getAttribute("position").count;
      g.setDrawRange(0, (count / 112) * Math.round(112 * smooth(0.309, 0.372, t)));
      core.material.opacity = (0.74 + 0.24 * pack) * jacket.material.opacity;
      jacket.rotation.set(-0.32, 6 * t, 0.37);
    }
  };
}
