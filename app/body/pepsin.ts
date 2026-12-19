import * as T from "three";
import { diorama, v3, cos, sin, smooth, sat, noise, type InteriorScene } from "./tissue";
import { spot } from "./cells";
import { traceProtein } from "./ferroportin";
import { envelope } from "./amylase";
import { sphereAt, strut, combined } from "./starch";
import data from "./pepsin.json" with { type: "json" };

// Native human fold in nm. The short substrate and relative motion are
// a teaching sketch. The same successful encounter plays at either pH.
// Meal totals come from the stomach pools, independently of this clip.
export function cutAt(t: number) {
  const phase = sat(t),
    leaving = smooth(0.49, 0.94, phase);
  const arrival = 1 - smooth(0.024, 0.38, phase);
  return { arrival, leaving, joined: phase < 0.5, water: smooth(0.26, 0.5, phase) };
}
const p = (a: number[]) => v3().fromArray(a).multiplyScalar(0.01);

function fragment(side: number) {
  const geometries: T.BufferGeometry[] = [];
  let last = v3(side * 0.108, 0, 0.36);
  for (let i = 0; i < 8; i++) {
    const j = i + 0.13 * side;
    const center = v3(
      side * (0.25 + 0.352 * i),
      0.055 * sin(i * 1.74) + side * (0.034 + 0.12 * sin(i * 0.94)),
      0.37 + 1.19 * smooth(0, 3.02, i) + 0.12 * cos(j * 1.45),
    );
    if (!i) center.z = 0.444;
    const tip = center
      .clone()
      .add(
        v3(
          0.063 * sin(j),
          (0.15 + 0.078 * noise(i + 61)) * (i % 2 === 0 ? side : -side),
          0.06 + 0.07 * sin(j),
        ),
      );
    geometries.push(
      strut(last, center, 0.058),
      sphereAt(center, 0.13 + 0.044 * noise(j)),
      strut(center, tip, 0.057),
      sphereAt(tip, 0.085 + 0.043 * noise(j + 10)),
    );
    if (i % 3 === 2) {
      const branch = tip.clone().add(v3(-0.092 * side, 0.1 * side, 0.1));
      geometries.push(strut(tip, branch, 0.047), sphereAt(branch, 0.08));
    }
    last = center;
  }
  return combined(geometries);
}

export function pepsinScene(): InteriorScene {
  const room = diorama();
  room.add("enzyme", new T.Mesh(traceProtein(data.enzyme, 1.05), spot(0x2c889d, 0.107)));
  const coat = spot(0x68afbe, 0.09);
  coat.transparent = true;
  coat.depthWrite = false;
  coat.opacity = 0.225;
  const shell = room.add("enzyme", envelope(data.enzyme, coat, 3.91, 0.38));
  shell.renderOrder = 1;
  for (const points of data.pair) {
    const v = points.map(p);
    const tips: T.BufferGeometry[] = [],
      arms: T.BufferGeometry[] = [];
    v.forEach((point, i) => {
      (i >= 3 ? tips : arms).push(sphereAt(point, i >= 3 ? 0.09 : 0.079));
      if (i) arms.push(strut(v[i === 4 ? 2 : i - 1], point, 0.049));
    });
    room.add("site", new T.Mesh(combined(arms), spot(0xfd8e19, 0.26)));
    room.add("site", new T.Mesh(combined(tips), spot(0xffde63, 0.54)));
  }
  const sides = [-1, 1].map((side) => {
    const group = new T.Group();
    room.group.add(group);
    const chain = room.add("chain", new T.Mesh(fragment(side), spot(0xfe7964, 0.16)), group);
    const end = room.add(
      "bond",
      new T.Mesh(sphereAt(v3(0.108 * side, 0, 0.36), 0.082), spot(0xe7081e, 0.43)),
      group,
    );
    return { group, chain, side, end };
  });
  const link = room.add(
    "bond",
    new T.Mesh(strut(v3(-0.11, 0, 0.36), v3(0.11, 0, 0.36), 0.066), spot(0xea0821, 0.63)),
  );
  const oxygen = room.add("water", new T.Mesh(new T.SphereGeometry(0.079, 18, 14), spot(0x35ccff, 0.49)));
  const hydrogen = [-1, 1].map(() =>
    room.add("water", new T.Mesh(new T.SphereGeometry(0.046, 14, 9), spot(0xc8f6ff, 0.51))),
  );
  const pink = new T.Color(0xffadce),
    gold = new T.Color(0xffc950);
  const up = v3(0.1, 0.14, 0.37);
  // Reduce the envelope at the two small groups when the visitor
  // explicitly asks for them. They sit inside the cleft.
  const near = new Set<T.Material>([oxygen.material, ...hydrogen.map((m) => m.material)]);
  const update: InteriorScene["update"] = (f, _dt, _breath, target, _opening, t = 0.4) => {
    const { arrival: a, leaving: d, joined, water } = cutAt(t);
    const present = f.stomachProtein > 0.001;
    const lift = 0.74 * a + 0.32 * d;
    for (const { group, chain, side, end } of sides) {
      chain.visible = end.visible = present;
      chain.material.color.copy(pink).lerp(gold, smooth(0.5, 0.63, t));
      chain.material.emissive.copy(chain.material.color);
      group.position.set(-0.46 * a + side * 0.75 * d, 0.61 * a - side * 0.59 * d, lift);
      group.rotation.set(0.1 * a, 0.13 * a + 0.17 * side * d, -0.15 * a - 0.27 * d);
    }
    link.visible = joined && present;
    link.position.copy(sides[0].group.position);
    link.rotation.copy(sides[0].group.rotation);
    oxygen.position.set(
      -0.06 * (1 - water),
      -0.39 * (1 - water) - 0.028 * water,
      0.32 * (1 - water) + 0.205 * water,
    );
    hydrogen[0].position.copy(oxygen.position).add(v3(-0.077, -0.046, 0.032));
    hydrogen[1].position.copy(oxygen.position).add(v3(0.085, -0.03, 0.04));
    if (!joined && present) {
      // OH remains on one side and H on the other. Intermediates and
      // the remaining solvent are deliberately omitted.
      up.set(-0.114, -0.116, 0.35);
      oxygen.position.copy(up).applyEuler(sides[0].group.rotation).add(sides[0].group.position);
      hydrogen[0].position.copy(oxygen.position).add(v3(-0.069, -0.048, 0.028));
      hydrogen[1].position
        .set(0.118, -0.095, 0.382)
        .applyEuler(sides[1].group.rotation)
        .add(sides[1].group.position);
    }
    room.focus(target, target === "bond" ? near : undefined);
  };
  return { ...room, update };
}
