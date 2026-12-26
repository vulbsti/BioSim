import * as T from "three";
import { diorama, v3, cos, sin, smooth, type InteriorScene } from "./tissue";
import { spot } from "./cells";
import { muscleCortex } from "./muscleCortex";
import { lipidPatch, place } from "./lipidPatch";
import { dock, deliverySeconds, recruitment, membraneProfile } from "./recruitment";
import { glucose, protein, strands } from "./muscleProteins";

export function uptakeScene(): InteriorScene {
  const scene = diorama(),
    { group, add, focus, pick, dispose } = scene;
  const membrane = lipidPatch(scene),
    bind = strands(scene),
    edge = muscleCortex(scene);
  const q = protein("glut");
  const paint = spot(0xad79ff, 0.34);
  paint.side = T.DoubleSide;
  const sugar = new T.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    emissive: 0xffb121,
    emissiveIntensity: 0.49,
    roughness: 0.32,
  });
  const ring = glucose(),
    y = v3(0, 1, 0);
  const spots = [
    [0.19, -Math.PI / 2],
    [0.54, Math.PI / 2],
    [0.87, -Math.PI / 2],
    [0.87, Math.PI / 2],
    [0.51, -0.13],
    [0.19, Math.PI / 2],
    [0.54, -Math.PI / 2],
    [0.82, -0.48],
    [0.8, 0.37],
    [0.36, 0.73],
  ];
  const cargo = spots.map(([t, angle], i) => {
    const channel = add("carrier", new T.Mesh(q, paint));
    const molecule = add("glucose", new T.Mesh(ring, sugar));
    const direction = v3();
    return { channel, molecule, direction, t, angle, i };
  });
  const baseline = [-41, -18, 46].map((x) => {
    const m = add("carrier", new T.Mesh(q, spot(0x726fbb, 0.14)));
    m.material.side = T.DoubleSide;
    m.position.set(x, 0, -0.04);
    m.rotation.y = 0.1 * x;
    return m;
  });
  const basal = add("glucose", new T.Mesh(ring, sugar));
  basal.position.set(-18, 9, 0);
  let previous = -1;
  return {
    group,
    pick,
    dispose,
    update(f, _dt, _breath, target, _open, elapsed = 0) {
      const phase = Math.min(1, elapsed / deliverySeconds);
      const state = recruitment(f, phase);
      const m = membraneProfile(state);

      edge(f);
      bind(state.signal, state.response, state.active);
      // Basal traffic remains possible even with no meal response.
      basal.position.y = 9 - 18 * smooth(0.1, 0.64, phase);
      basal.rotation.z = phase * 4;
      for (const item of baseline) item.material.emissiveIntensity = 0.1 + 0.1 * cos(phase * 6);
      for (const { channel, molecule, direction, t, angle, i } of cargo) {
        channel.visible = i < state.recruited;
        molecule.visible = channel.visible && state.sugar;
        if (!channel.visible) continue;
        place(m.cap(t), angle, 0, channel.position, direction);
        channel.quaternion.setFromUnitVectors(y, direction);
        channel.rotateY(i * 0.93);
        const time = smooth(0.785 + 0.018 * (i % 4), 0.937 + 0.018 * (i % 4), phase);
        const approach = 1 - smooth(0.28, 0.81, phase);
        molecule.position.set(
          dock + 26 * t * sin(angle) + 3 * cos(phase * 7 + i) * approach,
          8 + approach * (4 + 3 * sin(i * 32 + phase * 2)) - time * (18 + 2 * cos(i)),
          -26 * t * cos(angle),
        );
        molecule.rotation.set(i, 0.5 * i, phase * 4.8);
      }
      const version = state.advance + Number(state.opened) + state.spread + 4 * state.recruited;
      if (version !== previous) {
        membrane(
          m,
          [...baseline, ...cargo.filter((c) => c.channel.visible).map((c) => c.channel)].map(
            (c) => c.position,
          ),
        );
        previous = version;
      }
      focus(target);
    },
  };
}
