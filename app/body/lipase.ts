import * as T from "three";
import { diorama, v3, smooth, type InteriorScene } from "./tissue";
import { spot } from "./cells";
import { traceProtein } from "./ferroportin";
import { envelope } from "./amylase";
import { sphereAt, strut, combined } from "./starch";
import data from "./lipase.json" with { type: "json" };

// Two successful attacks on outer ester links, greatly simplified. Show the
// same real pocket twice. This is independent of total digestion in the gut.
export function lipaseAt(t: number) {
  const turn = smooth(0.41, 0.59, t);
  return {
    arrival: 1 - smooth(0.025, 0.205, t),
    shift: 0.46 - 0.92 * turn,
    lift: Math.sin(Math.PI * turn),
    left: smooth(0.32, 0.53, t),
    right: smooth(0.7, 0.94, t),
    away: smooth(0.73, 1, t),
    joined: [t < 0.32, t < 0.7],
  };
}

// Schematic chains with a wider spacing at the backbone for readability.
// The middle chain follows the backbone throughout both hydrolyses.
function chain(side: number) {
  const shapes: T.BufferGeometry[] = [];
  let previous = v3(0, 0, 0);
  for (let i = 0; i < 15; i++) {
    const pt = v3(
      side * 0.014 * i + (i % 2) * 0.077,
      -0.111 * i,
      0.053 * i + 0.082 * Math.sin(i * 0.42 + side),
    );
    shapes.push(sphereAt(pt, 0.092));
    if (i) shapes.push(strut(previous, pt, 0.051));
    previous = pt;
  }
  return combined(shapes);
}
export function lipaseScene(): InteriorScene {
  const room = diorama();
  for (const [name, fold, tone, wash] of [
    ["enzyme", data.enzyme, 0x228f8b, 0x6cddda],
    ["anchor", data.anchor, 0x965ed3, 0xc7a7ed],
  ] as const) {
    room.add(name, new T.Mesh(traceProtein(fold, 1.05), spot(tone, 0.081)));
    const coat = spot(wash, 0.056);
    coat.transparent = true;
    coat.depthWrite = false;
    coat.opacity = 0.188;
    room.add(name, envelope(fold, coat, 6.14, 1.12)).renderOrder = 1;
  }
  // 1LPB side chains of Ser152, Asp176 and His263. Preserve the branch
  // on Asp and close the histidine ring.
  const residues: T.BufferGeometry[] = [];
  data.active.forEach((points, index) => {
    const pts = points.map((a) => v3().fromArray(a).multiplyScalar(0.01));
    pts.forEach((p, i) => {
      residues.push(sphereAt(p, 0.079));
      if (i) residues.push(strut(pts[index === 1 && i === 4 ? 2 : i - 1], p, 0.052));
    });
    if (index === 2) residues.push(strut(pts[6], pts[2], 0.052));
  });
  room.add("site", new T.Mesh(combined(residues), spot(0xff6e28, 0.32)));

  const base = new T.Group();
  room.group.add(base);
  const ends = [-0.46, 0, 0.46].map((x) => v3(x, 0, 0));
  const glycerol = [...ends.map((p) => sphereAt(p, 0.116)), strut(ends[0], ends[2], 0.072)];
  room.add("core", new T.Mesh(combined(glycerol), spot(0xff72b0, 0.28)), base);
  const chains = [-1, 0, 1].map((side) => {
    const name = side ? "outer" : "core",
      offset = 0.46 * side;
    const link = room.add(
      name,
      new T.Mesh(
        strut(v3(offset, 0, 0), v3(offset, -0.34, 0.092), 0.064),
        spot(side ? 0xe91324 : 0xde5486, 0.37),
      ),
      base,
    );
    const tail = room.add(name, new T.Mesh(chain(side), spot(0xff961b, 0.16)));
    return { side, link, tail, offset };
  });
  const orange = new T.Color(0xfa8d0c),
    cream = new T.Color(0xffeda4);
  const update: InteriorScene["update"] = (_f, _dt, _breath, target, _opening, t = 0.26) => {
    const { arrival, shift, lift, left, right, away, joined } = lipaseAt(t);
    base.position.set(
      shift + 0.47 * arrival + 0.35 * away,
      -0.034 + 0.59 * arrival + 0.28 * lift + 0.58 * away,
      0.55 + 0.86 * lift + 0.88 * arrival + 1.32 * away,
    );
    for (const { side, tail, link, offset } of chains) {
      const separate = side !== 0 && !joined[side < 0 ? 0 : 1];
      const distance = side < 0 ? left : side ? right : 0;
      link.visible = !separate;
      if (!separate) tail.position.copy(base.position).add(v3(offset, -0.34, 0.092));
      else tail.position.set(side * 1.24 * distance, -0.374 - 0.18 * distance, 0.642 + 0.98 * distance);
      tail.rotation.z = side * (0.08 + 0.22 * distance);
      tail.material.color.copy(orange).lerp(cream, Math.min(1, distance * 3));
      tail.material.emissive.copy(tail.material.color);
    }
    room.focus(target);
  };
  return { ...room, update };
}
