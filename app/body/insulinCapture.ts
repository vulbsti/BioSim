import * as T from "three";
import { diorama, smooth, v3, noise, sin, type InteriorScene } from "./tissue";
import { dock, membraneProfile } from "./recruitment";
import { lipidPatch } from "./lipidPatch";
import { protein, strands } from "./muscleProteins";
import { spot } from "./cells";
import { coat } from "./endocyticCoat";

// A representative inward bud. Its labelled lipid patch goes from flat to
// spherical, holding area constant. The receptor never swaps leaflets.
export function captureAt(t: number) {
  const membrane = membraneProfile(
    { advance: 1 - smooth(0.66, 0.93, t), opened: t < 0.66, spread: 1 - smooth(0.225, 0.66, t) },
    19,
  );
  return {
    membrane,
    y: membrane.cap(0).y,
    binding: smooth(0.008, 0.176, t),
    signal: smooth(0.115, 0.24, t),
    coverage: smooth(0.147, 0.54, t) * (1 - smooth(0.77, 0.948, t)),
  };
}
export function captureScene(): InteriorScene {
  const scene = diorama(),
    receptor = new T.Group(),
    follow = v3();
  scene.group.add(receptor);
  const bind = strands(scene, receptor, 0, 0),
    patch = lipidPatch(scene),
    assemble = coat(scene);
  // Muted unbound copies in extracellular fluid show relative availability.
  // The four occupied sites in the foreground come from the reference pose.
  const tracer = protein("D", true),
    paint = spot(0x129484, 0.19);
  paint.side = T.DoubleSide;
  const free = Array.from({ length: 16 }, (_, i) => {
    const hormone = scene.add("insulin", new T.Mesh(tracer, paint));
    return {
      hormone,
      side: i % 2 ? 1 : -1,
      x: 15 + 33 * noise(i * 13 + 9),
      y: 6 + 22 * noise(i * 11 + 8),
      z: -5 - 22 * noise(19 * i + 2),
    };
  });
  tracer.computeBoundingBox();
  const origin = tracer.boundingBox!.getCenter(v3());
  const moved = v3();
  let previous = -1;
  return {
    ...scene,
    follow,
    update(f, _seconds, _breath, target, _opening, t = 0) {
      const state = captureAt(t);
      receptor.position.set(dock, state.y, -0.33);
      follow.copy(receptor.position);
      follow.y += 5;
      bind(state.binding, state.signal, true);
      for (const [i, { hormone, side, x, y, z }] of free.entries()) {
        hormone.visible = i < Math.min(16, Math.round(1 + f.liverIn * 1.15));
        if (!hormone.visible) continue;
        hormone.rotation.set(i + 1.8 * t, 3 * t + i, -2 * i + t);
        hormone.position
          .set(dock + side * x + 3.7 * sin(5 * t + i), y + 1.5 * sin(i * 2 + 4 * t), z)
          .sub(moved.copy(origin).applyQuaternion(hormone.quaternion));
      }
      if (t !== previous) {
        patch(state.membrane, [receptor.position]);
        assemble(state.membrane, state.coverage);
        previous = t;
      }
      scene.focus(target);
    },
  };
}
