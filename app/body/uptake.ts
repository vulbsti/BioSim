import * as T from "three";
import { diorama, v3, cos, sin, smooth, type InteriorScene } from "./tissue";
import { spot } from "./cells";
import { muscleCortex } from "./muscleCortex";
import { insulinRelay } from "./insulinRelay";
import { lipidPatch, place } from "./lipidPatch";
import {
  finalSite,
  glucoseSamples,
  sugarTravel,
  deliverySeconds,
  recruitment,
  membraneProfile,
} from "./recruitment";
import { glucose, protein, strands } from "./muscleProteins";

export function uptakeScene(): InteriorScene {
  const scene = diorama(),
    { group, add, focus, firstHit, dispose } = scene;
  const membrane = lipidPatch(scene),
    bind = strands(scene),
    relay = insulinRelay(scene),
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
  const cargo = glucoseSamples.map((sample) => {
    const channel = add("carrier", new T.Mesh(q, sample.index ? paint.clone() : paint));
    const molecule = add("glucose", new T.Mesh(ring, sugar.clone()));
    channel.userData.sample = molecule.userData.sample = sample.id;
    return {
      ...sample,
      ...finalSite(sample),
      channel,
      molecule,
      direction: v3(),
      materials: new Set<T.Material>([channel.material, molecule.material]),
    };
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
  const centers = [
    ...cargo.map(({ id, molecule }) => ({ id, molecule, r: 1.28 })),
    ...relay.proteins.map((molecule) => ({
      id: molecule.name,
      molecule,
      r: molecule.name === "rab" ? 1.52 : 1.95,
    })),
  ];
  let previous = -1;
  return {
    group,
    pick(ray) {
      const hit = firstHit(ray);
      // A ray straight through a sugar ring or a gap in a folded
      // protein still belongs to that molecule unless something is closer.
      let depth = hit?.distance ?? Infinity;
      let name = hit?.object.userData.sample ?? hit?.object.name;
      const pos = v3();
      for (const { id, molecule, r } of centers) {
        if (!molecule.visible) continue;
        molecule.getWorldPosition(pos);
        if (ray.ray.distanceSqToPoint(pos) > r * r) continue;
        const distance = ray.ray.origin.distanceTo(pos);
        if (distance < depth) {
          name = id;
          depth = distance;
        }
      }
      return name;
    },
    dispose,
    update(f, _dt, _breath, target, _open, elapsed = 0) {
      const phase = Math.min(1, elapsed / deliverySeconds);
      const state = recruitment(f, phase);
      const m = membraneProfile(state);

      edge(f);
      bind(state.signal, state.response, state.active);
      relay.update(m, phase, state.active);
      // Basal traffic remains possible even with no meal response.
      basal.position.y = 9 - 18 * smooth(0.1, 0.64, phase);
      basal.rotation.z = phase * 4;
      for (const item of baseline) item.material.emissiveIntensity = 0.1 + 0.1 * cos(phase * 6);
      const selected = cargo.find((c) => c.id === target);
      for (const { channel, molecule, direction, t, angle, index: i, x, z } of cargo) {
        channel.visible = i < state.recruited;
        // The same sample is present in both runs. A missing carrier
        // leaves its ring in the extracellular fluid throughout this pass.
        molecule.visible = state.sugar;
        if (channel.visible) {
          place(m.cap(t), angle, 0, channel.position, direction);
          channel.quaternion.setFromUnitVectors(y, direction);
          channel.rotateY(i * 0.93);
        }
        const time = channel.visible ? sugarTravel(i, phase) : 0;
        const approach = 1 - smooth(0.28, 0.81, phase);
        molecule.position.set(
          x + 3 * cos(phase * 7 + i) * approach,
          8 + approach * (4 + 3 * sin(i * 32 + phase * 2)) - time * (18 + 2 * cos(i)),
          z,
        );
        molecule.rotation.set(0.5 * sin(i + phase * 5), 0.58 * cos(i * 3 + phase * 4), i + phase * 4.8);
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
      focus(target, target === "signal" ? relay.paint : selected?.materials);
      if (selected) {
        // Fade the recorded protein shape to reveal the illustrative
        // transfer. This is a cutaway, not a molecular dynamics trajectory.
        const { channel, molecule } = selected;
        const opacity = molecule.visible ? 0.22 + 0.78 * smooth(1, 5, Math.abs(molecule.position.y)) : 1;
        channel.material.opacity = opacity;
        if (channel.material.transparent !== opacity < 1) {
          channel.material.transparent = opacity < 1;
          channel.material.depthWrite = opacity >= 1;
          channel.material.needsUpdate = true;
        }
      }
    },
  };
}
