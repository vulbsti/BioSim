import * as T from "three";
import { diorama, type InteriorScene, sin, cos, smooth, noise, v3, tissue, pi } from "./tissue";
import { instancedEnd } from "./intestine";
import type { Frame } from "./model";

import { portionNumber, splitAt, samples, cutShare } from "./glandStudy";
const steps = 18;

function center(t: number, i: number) {
  const drift = t * 0.86 + i * 2.27;
  return v3(
    -104 + 19 * i + 1.4 * sin(drift),
    61 + 3.7 * sin(i * 3.81) + 1.92 * sin(drift + 0.8),
    2 + 6 * cos(i + drift * 0.63),
  );
}
export function sampleLens(t: number, i: number, group: T.Group, compare: boolean) {
  const local = center(t, i);
  const point = local.clone().applyMatrix4(group.matrixWorld).toArray();
  const spec = {
    key: "coil2",
    kind: "coil2",
    point,
    center: local,
    axis: v3(0.038, 0.023, 1),
    scale: 23.4,
    below: true,
  } as const;
  return compare ? [spec, { ...spec, key: "coil4", kind: "coil4" } as const] : [spec];
}
// Reuse the same posed stream for either condition. The other strands
// stay in the main scene while the selected one fills the lens.
export function isolatedCoil(): InteriorScene {
  const s = diorama();
  const draw = foodProtein(s, true);
  return { ...s, update: (f, _dt, _b, target, _c, t = 0) => draw(t, f, target) };
}
// A long folded strand or its two shorter pieces. Each part retains
// its units and source number on both sides of a cut.
export function foodProtein(s: ReturnType<typeof diorama>, isolated = false) {
  const ball = new T.SphereGeometry(1, 12, 8);
  const link = new T.CylinderGeometry(1, 1, 1, 10);
  const colors = [new T.Color(0xff866f), new T.Color(0xffc758)];
  const tint = new T.Color(),
    part = new T.Object3D(),
    previous = v3(),
    p = v3(),
    direction = v3(),
    up = v3(0, 1, 0);
  const slots = (name: string, n: number) => {
    const surface = tissue(0xffe6de, "fluid", 0.31, 2.5);
    const joint = tissue(0xfff9ed, "fluid", 0.32, 1.8);
    const ends = s.add(name, new T.InstancedMesh(ball, surface, steps * n));
    const links = s.add(name, new T.InstancedMesh(link, joint, steps * n));
    ends.userData.coils = new Uint8Array(n * steps);
    links.userData.coils = new Uint8Array(n * steps);
    return { ends, links, count: 0, bonds: 0 };
  };
  const pool = slots("protein", isolated ? 1 : samples),
    selected = slots("one-coil", 1);
  function update(t: number, f: Frame, target: string) {
    const pick = portionNumber(target);
    const weight = Math.sqrt(Math.min(1, f.stomachProtein / 24));
    const split = cutShare(f);
    pool.count = pool.bonds = selected.count = selected.bonds = 0;
    for (let i = 1; f.stomachProtein > 0.025 && i <= samples; i++) {
      if (isolated && i !== pick) continue;
      const slot = pick === i ? selected : pool;
      const { ends, links } = slot;
      const cut = splitAt(split, i);
      const opening = cut ? smooth(0, 0.44, split * samples - (samples - i + 0.5)) : 0;
      const drift = t * 0.86 + i * 2.27;
      const size = 0.81 + 0.19 * weight;
      const { x: cx, y: cy, z: cz } = center(t, i);
      const roll = 0.61 * cos(i + 0.94 * t);
      for (let j = 0; j < steps; j++) {
        const u = j / (steps - 1) - 0.5,
          side = j < steps / 2 ? -1 : 1;
        const a = (6.27 * u + drift * 0.12) * pi;
        const reach = 1.52 + 0.74 * sin(i + u * 8);
        const turn = 0.24 * sin(i * 3) + 0.12 * sin(drift) + 0.44 * opening * side;
        const x = 14 * u + side * opening * 0.96;
        const y = reach * sin(a) + 1.63 * cos(6 * u + i) + opening * side * 4.6;
        p.set(
          cx + size * (cos(turn) * x - sin(turn) * y),
          cy + size * (sin(turn) * x + cos(turn) * y),
          cz + size * (reach * cos(a) + 1.93 * sin(u * 5 + roll) + side * opening * 1.6),
        );
        const r = size * (1.13 + 0.47 * noise(199 * i + j));
        const brokenTip = cut && (j === steps / 2 || j === steps / 2 - 1);
        part.position.copy(p);
        part.rotation.set(a, 0.32 * sin(i), roll);
        part.scale.set(r, r * 1.12, r * 0.94);
        part.updateMatrix();
        tint
          .copy(colors[cut ? 1 : 0])
          .multiplyScalar(brokenTip ? 1.35 : 0.75 + 0.37 * noise(i * 3 + j * 173));
        ends.setColorAt(slot.count, tint);
        ends.userData.coils[slot.count] = i;
        ends.setMatrixAt(slot.count++, part.matrix);
        if (j > 0 && !(cut && j === steps / 2)) {
          direction.copy(p).sub(previous);
          part.position.copy(previous).lerp(p, 0.5);
          part.scale.set(1.05 * size, direction.length(), 1.05 * size);
          part.quaternion.setFromUnitVectors(up, direction.normalize());
          part.updateMatrix();
          links.setColorAt(slot.bonds, tint);
          links.userData.coils[slot.bonds] = i;
          links.setMatrixAt(slot.bonds++, part.matrix);
        }
        previous.copy(p);
      }
    }
    for (const { ends, links, count, bonds } of [pool, selected]) {
      if (ends.instanceColor) ends.instanceColor.needsUpdate = true;
      if (links.instanceColor) links.instanceColor.needsUpdate = true;
      instancedEnd(ends, count);
      instancedEnd(links, bonds);
      ends.boundingSphere = links.boundingSphere = null;
    }
  }
  return update;
}
