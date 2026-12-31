import * as T from "three";
import { diorama, v3, cos, sin, smooth, type InteriorScene } from "./tissue";
import { spot } from "./cells";
import { glucoseSection } from "./glucoseSection";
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
import { strands } from "./muscleProteins";
import { glucose } from "./glucoseMolecule";
import { carrierRibbon, carrierStep, turnCarrier, passRing } from "./glutCycle";

export function uptakeScene(): InteriorScene {
  const scene = diorama(),
    { group, add, focus, firstHit, dispose } = scene;
  const membrane = lipidPatch(scene);
  const fullPatch = group.children.filter((p) => p instanceof T.Mesh);
  let section: ReturnType<typeof glucoseSection> | undefined;
  const bind = strands(scene),
    relay = insulinRelay(scene),
    edge = muscleCortex(scene);
  const q = carrierRibbon();
  const paint = spot(0xffffff);
  paint.vertexColors = true;
  paint.emissive.setHex(0x541cb2);
  paint.emissiveIntensity = 0.41;
  paint.side = T.DoubleSide;
  const sugar = new T.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    emissive: 0xffb121,
    emissiveIntensity: 0.27,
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
    m.rotation.y = x === -18 ? -Math.PI / 2 : 0.1 * x;
    return m;
  });
  const basal = add("glucose", new T.Mesh(ring, sugar));
  basal.position.set(-18, 9, 0);
  // A whole-body lens isolates a working pair. Inside, visitors
  // can still pick the two partners separately.
  const bindingPair = new Set<T.Material>(),
    entryPair = new Set<T.Material>();
  group.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    if (o.name === "insulin" || o.name === "receptor") bindingPair.add(o.material);
    if (o.name === "glucose" || o.name === "carrier") entryPair.add(o.material);
  });
  const centers = [
    // The pore and gaps between helices are part of the transporter.
    // Include the constitutive carriers as well as the recruited ones.
    ...baseline.map((molecule) => ({ id: "carrier", molecule, r: 1.32 })),
    { id: "glucose", molecule: basal, r: 1.28 },
    ...cargo.map(({ id, molecule }) => ({ id, molecule, r: 1.28 })),
    ...cargo.map(({ id, channel }) => ({ id, molecule: channel, r: 1.32 })),
    ...relay.proteins.map((molecule) => ({
      id: molecule.name,
      molecule,
      r: molecule.name === "rab" ? 1.52 : 1.95,
    })),
  ];
  // On the wall a missing carrier should leave a visible stretch of
  // membrane. Keep its phospholipid heads and tails as context.
  const rim = group.children.filter(
    (mesh): mesh is T.InstancedMesh<T.BufferGeometry, T.Material> =>
      mesh instanceof T.InstancedMesh && (mesh.name === "vesicle" || mesh.name === "membrane"),
  );
  let previous = -1;
  const follow = v3(),
    aim = v3(),
    receptor = v3(-26, -5, -1.4),
    vesicle = v3(12, -23, 0),
    surface = v3(12, -1.3, -0.4);
  return {
    group,
    follow,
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
    update(f, _dt, _breath, target, _open, elapsed = 0, _delay, study) {
      const phase = Math.min(1, elapsed / deliverySeconds);
      const state = recruitment(f, phase);
      const m = membraneProfile(state);

      edge(f);
      bind(state.signal, state.response, state.active);
      relay.update(m, phase, state.active);
      // Basal traffic remains possible even with no meal response.
      const base = carrierStep(smooth(0.1, 0.64, phase));
      turnCarrier(baseline[1], base, 1);
      passRing(basal, base, 9, -9);
      basal.rotation.z = phase * 4;
      for (const item of baseline) item.material.emissiveIntensity = 0.1 + 0.1 * cos(phase * 6);
      const selected = cargo.find((c) => c.id === target);
      for (const { channel, molecule, direction, t, angle, index: i, x, z } of cargo) {
        channel.visible = i < state.recruited;
        // The same sample is present in both runs. A missing carrier
        // leaves its ring in the extracellular fluid throughout this pass.
        molecule.visible = state.sugar;
        molecule.renderOrder = 0;
        molecule.material.depthTest = true;
        if (channel.visible) {
          place(m.cap(t), angle, 0, channel.position, direction);
          channel.quaternion.setFromUnitVectors(y, direction);
          // Face the cleft toward the viewing plane of this section.
          channel.rotateY(((i % 2 ? -1 : 1) * Math.PI) / 2 + 0.075 * cos(i));
        }
        const ready = state.sugar && channel.visible;
        const time = sugarTravel(i, phase);
        const step = carrierStep(ready ? time : 0);
        turnCarrier(channel, step, ready ? smooth(0.705, 0.802, phase) : 0);
        const approach = 1 - smooth(0.28, 0.81, phase);
        molecule.position.set(x + 3 * cos(phase * 7 + i) * approach, 0, z);
        passRing(molecule, step, 8 + approach * (4 + 3 * sin(i * 32 + phase * 2)), -10 - 2 * cos(i));
        if (!ready && state.sugar)
          molecule.position.y -= 3.85 * smooth(0.005, 0.34, time) * (1 - smooth(0.69, 1, time));
        molecule.rotation.set(0.5 * sin(i + phase * 5), 0.58 * cos(i * 3 + phase * 4), i + phase * 4.8);
      }
      // Only the explicit Follow signal lens uses this moving centre.
      // Travel from the receptor past the three inner proteins to the
      // delivering vesicle. Keep the open patch and sugar in view.
      if (!study?.ridingGlucose) {
        follow.set(-26, 4.7, -1.4);
        if (state.active) {
          const [akt, tbc, rab] = relay.proteins;
          // Follow their locations without copying their quick turns
          // or carrying the camera all the way up against a protein.
          aim.copy(akt.position).lerp(receptor, 0.27);
          follow.lerp(aim, smooth(0.077, 0.166, phase));
          aim.copy(tbc.position).lerp(rab.position, 0.24);
          follow.lerp(aim, smooth(0.146, 0.224, phase));
          aim.copy(rab.position).lerp(vesicle, 0.41);
          follow.lerp(aim, smooth(0.2, 0.285, phase));
          const centre = m.cap(0.65);
          aim.set(12, centre.y * 0.84 - 1, 0);
          follow.lerp(aim, smooth(0.26, 0.444, phase));
          follow.lerp(surface, smooth(0.485, 0.774, phase));
        }
      }
      const site = study?.ridingGlucose ? cargo.find((c) => c.id === study.ridingGlucose) : undefined;
      if (study?.ridingGlucose) {
        if (site) {
          // The viewer travels only partway. The ring still crosses the
          // frame and the membrane stays visible on the opposite side.
          follow.set(site.x, site.molecule.visible ? site.molecule.position.y * 0.57 : 0, site.z);
        }
      }
      const version = state.advance + Number(state.opened) + state.spread + 4 * state.recruited;
      // Only deliberate magnification cuts the patch farther back.
      // A tap on the full membrane never moves the cut or the camera.
      const cut = phase >= 0.76 ? site : undefined;
      const proteins = [...baseline, ...cargo.filter((c) => c.channel.visible).map((c) => c.channel)].map(
        (c) => c.position,
      );
      if (cut) {
        section ??= glucoseSection(scene);
        for (const mesh of fullPatch) mesh.visible = false;
        previous = -1;
      } else if (version !== previous) {
        membrane(m, proteins);
        previous = version;
      }
      const plane = cut ? cut.z + 0.45 : Infinity;
      for (const c of baseline) c.visible = c.position.z <= plane;
      basal.visible = basal.position.z <= plane;
      if (cut) {
        for (const c of cargo) {
          if (c === cut) continue;
          if (c.channel.position.z > plane) c.channel.visible = false;
          if (c.molecule.position.z > plane) c.molecule.visible = false;
        }
      }
      focus(
        target,
        target === "pair-receptor"
          ? bindingPair
          : target === "pair-carrier"
            ? entryPair
            : target === "signal"
              ? relay.paint
              : selected?.materials,
      );
      section?.(cut, m, proteins, !!target && target !== "membrane");
      if (selected) {
        for (const mesh of rim) mesh.material.opacity = 0.44;
        // Keep the selected ring visible within the two moving bundles.
        const { channel, molecule } = selected;
        const opacity = molecule.visible ? 0.64 + 0.36 * smooth(1, 4.5, Math.abs(molecule.position.y)) : 1;
        const reveal = channel.visible && opacity < 1;
        molecule.renderOrder = reveal ? 4 : 0;
        molecule.material.transparent = reveal;
        molecule.material.depthTest = !reveal;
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
