import * as T from "three";
import data from "./glycogenFold.json" with { type: "json" };
import liver from "./liverStorageFolds.json" with { type: "json" };
import { combined } from "./starch";
import { ribbon } from "./hemoglobin";
import { smooth, v3, sin, diorama, type InteriorScene } from "./tissue";
import { glycogenFragment, travellingUnit } from "./sugarChain";

// In the anabolic example approach with UDP-glucose, transfer the
// glucosyl group and release UDP. In the catabolic example phosphate
// arrives independently and leaves with the terminal glucose.
export function branchEvent(t: number, split: boolean) {
  const unit = v3(),
    other = v3();
  if (split) {
    const arrival = 1 - smooth(0.042, 0.408, t);
    const leave = smooth(0.61, 0.936, t);
    unit.set(-1.78 * leave, 0.55 * leave, 0.47 * leave + 0.31 * sin(Math.PI * leave));
    const waiting = 0.22 * (1 - smooth(0.426, 0.517, t));
    other.copy(unit).add(v3(-0.87 * arrival, -1.01 * arrival - waiting, 0.57 * arrival));
    return {
      unit,
      other,
      turn: -leave,
      paired: smooth(0.505, 0.583, t),
      joined: 1 - smooth(0.435, 0.507, t),
    };
  }
  const arrival = 1 - smooth(0.061, 0.43, t),
    leave = smooth(0.6, 0.934, t);
  const gap = 0.21 * (1 - smooth(0.432, 0.515, t));
  unit.set(-1.59 * arrival - gap, 0.29 * arrival + 0.38 * sin(Math.PI * arrival), 0.36 * arrival);
  other.copy(unit).add(v3(-1.44 * leave, -0.93 * leave - 0.2 * smooth(0.475, 0.575, t), 0.63 * leave));
  return { unit, other, turn: arrival, paired: 1 - smooth(0.435, 0.505, t), joined: smooth(0.505, 0.581, t) };
}
export function referenceFold(shape: typeof data.synthase, color: number, scale: number) {
  const g = combined(
    shape.map(({ trace, helices }) =>
      ribbon(
        trace.map((p) => v3().fromArray(p).multiplyScalar(0.1)),
        helices,
        3,
        7,
        1.32,
      ),
    ),
  );
  g.scale(scale, scale, scale);
  g.computeBoundingBox();
  const material = new T.MeshStandardMaterial({
    color,
    roughness: 0.47,
    metalness: 0.12,
    side: T.DoubleSide,
  });
  return new T.Mesh(g, material);
}
export function branchTipScene(): InteriorScene {
  const scene = diorama(),
    { group, focus, pick, dispose } = scene;
  const draw = travellingUnit(scene, glycogenFragment(scene));
  // Shared reference folds for a close look at a single reaction.
  // The enlarged glycogen end and moving substrates sit in front, so
  // that the arrival and departure can be seen through the full cycle.
  const synthase = scene.add("enzyme", referenceFold(data.synthase, 0x397b84, 0.079));
  const liverSynthase = scene.add("enzyme", referenceFold(liver.synthase, 0x26817b, 0.072));
  const phosphorylase = scene.add("enzyme", referenceFold(data.phosphorylase, 0x645587, 0.072));
  const follow = v3();
  return {
    group,
    pick,
    dispose,
    follow,
    update(_f, _dt, _breath, target, _cut, t = 0.52, _delay, d) {
      const split = !!d?.glycogen?.split;
      const enzyme = split ? phosphorylase : d?.glycogen?.muscle ? synthase : liverSynthase;
      synthase.visible = enzyme === synthase;
      liverSynthase.visible = enzyme === liverSynthase;
      phosphorylase.visible = split;
      const approach = smooth(0.07, 0.39, t) * (1 - smooth(0.66, 0.96, t));
      enzyme.position.set(
        -0.37 + 0.22 * approach,
        -0.15 + 0.07 * approach,
        -(split ? 3.31 : enzyme === liverSynthase ? 3.85 : 2.45) - 0.49 * (1 - approach),
      );
      enzyme.rotation.set(0.073 * approach, -0.12 * (1 - approach), 0.06 * approach);
      const a = branchEvent(t, split);
      draw(split, a.unit, a.other, a.joined, a.paired, a.turn);
      follow.copy(a.unit);
      focus(target);
    },
  };
}
