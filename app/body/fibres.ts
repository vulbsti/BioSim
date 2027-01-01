import * as T from "three";
import { organelles } from "./fibreMembranes";
import { diorama, tissue, sin, cos, pi, sat, type InteriorScene } from "./tissue";
import { axis, nearby, sheath, contractile } from "./myofibrils";
import { capillary } from "./fibreCapillary";
import type { Section } from "./cells";

// One slow illustrative shortening when the exercise input is active.
// The model estimates aggregate oxygen use. It has no motor-unit timing.
// Preserve volume for a representative cylindrical fibre.
export function shortening(effort: number, phase: number) {
  const wave = Math.pow(Math.max(0, sin(2 * pi * phase)), 2);
  const long = 1 - (effort > 0 ? 0.142 : 0) * wave;
  return { long, width: 1 / Math.sqrt(long) };
}
function contents(scene: Section) {
  const pores = tissue(0x704467, "vessel", 0.39, 7, 0.035);
  const grain = new T.SphereGeometry(1, 24, 16);
  for (let i = 0; i < 4; i++) {
    const x = [-3.9, 2.76, 4, -1.84][i],
      a = [1.35, -1.17, 0.52, -1.23][i];
    const nucleus = scene.add("nucleus", new T.Mesh(grain, pores));
    nucleus.position.set(x, axis(x) + 1.5 * sin(a), 1.5 * cos(a));
    nucleus.scale.set(0.56, 0.125, 0.145);
    nucleus.rotation.z = 0.05;
  }
  return organelles(scene, axis);
}
export function fibreScene(): InteriorScene {
  const scene = diorama();
  nearby(scene);
  const extend = contractile(scene);
  const open = sheath(scene),
    { sites, receivers, work } = contents(scene);
  const blood = capillary(scene, sites, receivers, work);
  const follow = new T.Vector3();
  const { group, dispose } = scene;
  let clock = 0;
  return {
    group,
    pick: blood.pick,
    oxygenSample: blood.sample,
    follow,
    dispose,
    update(f, dt, _breath, target, opening, passage, _delay, study) {
      clock = passage === undefined ? (clock + dt / 3.1) % 1 : (passage * 2) % 1;
      const { long, width } = shortening(f.time > 0 ? f.exercise : 0, clock);
      group.scale.set(long, width, width);
      const following = !!study?.followingMuscleCell;
      extend(following);
      open(sat(opening), following);
      blood.update(f, dt, target, passage, study?.muscleSeat, following, study?.release === "receiver");
      follow.copy(blood.follow).multiply(group.scale);
      if (target.startsWith("carrier-")) {
        blood.sample.center.multiply(group.scale);
        blood.sample.receiver.multiply(group.scale);
      }
    },
  };
}
