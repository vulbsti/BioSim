import * as T from "three";
import { fallPosition, arrivalPoint, receiving, batches, biteId } from "./receiving";
import { softEdge, looseCrumb, roundCrumb, wetBite } from "./softCrumb";
import { portions, gatheredFood } from "./bite";
import { noise, smooth, sin, cos, pi, sat, tissue, v3, type diorama } from "./tissue";
import type { gastricState } from "./gastric";

type Load = ReturnType<typeof gastricState>;
// A representative set of bites built from the same 19 surfaces as Chew.
// Coarse pieces carry back toward the body at closure. Smaller particles
// travel with the separate outlet stream. No particle represents a gram.
const packed = [
  // distance from the outlet, across the pool, initial bulk, first separating
  [30, 0.06, 4.3, 0.01],
  [43, -0.56, 5.5, 0.16],
  [47, 0.46, 6, 0.29],
  [59, -0.17, 7.4, 0.21],
  [66, 0.52, 5.5, 0.115],
  [60, -0.64, 6, 0.33],
  [78, 0.13, 6.7, 0.44],
  [83, -0.4, 7.2, 0.34],
  [88, 0.56, 6.2, 0.53],
  [94, -0.6, 4.4, 0.47],
  [101, 0.0, 8, 0.58],
  [110, 0.61, 6.8, 0.61],
];
export const mouthfuls = packed.length;
// Start in the body of the stomach. As new mouthfuls come in,
// settle some closer to the outlet. Each uses its normal seat at t=0.
const arrivalOrder = [11, 9, 8, 6, 1, 5, 0, 4, 2, 10, 3, 7];
export function mouthfulAt(i: number, load: Load, phase: number) {
  const [start, across, size, when] = packed[i];
  const t = 2 * pi * (phase - 0.714 + noise(i + 32) * 0.038) + 0.017 * (start - 27);
  const drive = smooth(0.18, 0.82, load.fill);
  const away = (1 - cos(t)) * 0.5;
  const z = start + (away - 0.5) * (i === 0 ? 31 : 22) + 1.44 * sin(2 * t + i);
  const u = across + 0.16 * sin(t + i * 0.7) + 0.05 * cos(2 * t + 2 * i);
  const spread = smooth(when, when + 0.35, load.broken);
  const mass = sat((load.fill * 1.25 - 0.09 - i * 0.017) * 1.19);
  const scale =
    load.water || !load.amountVisible
      ? 0
      : size *
        mass *
        (1 - 0.45 * load.broken) *
        (0.63 + 0.37 * drive) *
        (1 - 0.26 * spread) *
        (0.52 + 0.48 * smooth(12, 32, z)) *
        (0.95 + 0.14 * noise(33 + i));
  return { z, u, spread, scale, spin: t, away };
}
export function biteAnchor(id: number, load: Load, phase: number) {
  return mouthfulAt(Math.max(0, arrivalOrder.indexOf(id - 1)), load, phase);
}
export function biteSlot(id: number) {
  return arrivalOrder.indexOf(id - 1);
}
export function biteState(load: Load, id: number) {
  const slot = biteSlot(id);
  if (slot < 0 || !load.amountVisible || load.water) return;
  const b = mouthfulAt(slot, load, 0);
  if (b.scale < 0.39) return;
  if (b.scale < 0.96 && b.spread > 0.94) return "traces";
  return b.spread < 0.06 ? "together" : b.spread < 0.94 ? "separating" : "apart";
}
// Find a recognisable cluster on this frame. Prefer one coming apart
// now, then the largest remaining example, at a fixed contraction phase
// so a passing wave cannot change the choice under the pointer.
export function findBite(load: Load) {
  let pick: number | undefined,
    size = 0,
    splitting = false;
  for (let id = 1; id <= batches; id++) {
    const state = biteState(load, id);
    if (!state || state === "traces") continue;
    const active = state === "separating";
    const { scale } = biteAnchor(id, load, 0);
    if (splitting && !active) continue;
    if (active === splitting && scale <= size) continue;
    pick = id;
    size = scale;
    splitting = active;
  }
  return pick;
}
export type Mouthful = ReturnType<typeof mouthfulAt>;
type Project = (bite: Mouthful, k: number, out: T.Vector3) => number;
// A torn corner in the dry bread becomes a rounded, wet edge. Relax
// adjacent vertices of each closed piece without changing its grain,
// the fracture ordering or the vertex used to release each small flake.
// The two cameras face different sides of the same load. Their surfaces
// are fitted separately. Longitudinal order, mixing and phase are shared.
// Before it reaches the stomach, keep one group of pieces out of
// the pool and let its owner press the same geometry into the tube.
export type TravellingBite = {
  rank: number;
  carry: (
    index: number,
    source: T.InstancedMesh,
    pose: T.Matrix4,
    site: T.Vector3,
    size: number,
    colour: T.Color,
  ) => void;
};
export function boluses(
  scene: ReturnType<typeof diorama>,
  inside: boolean,
  project: Project,
  contactLayer?: {
    wake?: T.Vector4;
    spots?: T.Vector4[];
    pickedEdge?: T.Vector4;
    height: (p: T.Vector3) => number;
    floats?: (i: number) => boolean;
    touch?: (p: T.Vector3, r: number) => void;
    release?: (p: T.Vector3, r: number, id: number, j: number, split: number) => void;
  },
) {
  const wake = contactLayer?.wake,
    center = v3();
  const { paint, age, level } = gatheredFood();
  const loose = inside ? looseCrumb(scene, project) : undefined;
  const follow = loose ? new Set<T.Material>([loose.coat]) : undefined;
  const spots = contactLayer?.spots ?? Array.from({ length: 19 }, () => new T.Vector4());
  const { lit, reset, wet, isolated, neighbours } = wetBite(paint, spots, contactLayer?.pickedEdge);
  // Keep selected, soaked fragments readable against the darker folds.
  lit.emissive.setHex(0x663012);
  lit.emissiveIntensity = 0.46;
  const slots: number[] = [];
  const transform = new T.Matrix4(),
    tint = new T.Color();
  let selected = 0,
    part = 0;
  // The organ-scale lens renders these surfaces and their liquid with
  // the same lights. Keep the normal camera and picking on layer 0.
  if (!inside) for (const child of scene.group.children) if (child instanceof T.Light) child.layers.enable(1);
  const pieces = portions().map(({ g, p }, j) => {
    g.translate(-p.x, -p.y, -p.z);
    const pos = g.getAttribute("position");
    g.setAttribute("morsel", new T.BufferAttribute(new Float32Array(pos.count).fill(j), 1));
    // Round the chewed edges and roughen the exposed faces.
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const f =
        0.84 +
        0.082 / Math.max(0.22, Math.hypot(x, y, z)) -
        0.29 * Math.hypot(x, y, z) +
        0.072 * sin(17 * x + 9 * z) * cos(13 * y - 11 * z) +
        0.061 * sin(22 * y + 13 * z);
      pos.setXYZ(i, f * x, f * y + 0.033 * sin(13 * x + 5 * z), f * z);
    }
    roundCrumb(g);
    const soften = softEdge(g, j);
    const waterline = new T.InstancedBufferAttribute(new Float32Array(4 * packed.length), 4);
    g.setAttribute("poolPlane", waterline);
    const core = new T.InstancedBufferAttribute(new Float32Array(4 * packed.length), 4);
    g.setAttribute("crumbCore", core);
    const m = scene.add("meal", new T.InstancedMesh(g, paint, packed.length));
    m.userData.crumb = j + 1;
    if (j === 0 && !inside) m.userData.biteIds = slots;
    const sample = scene.add("chosen-bite", new T.InstancedMesh(g, lit, 1));
    sample.userData.piece = j + 1;
    if (!inside) sample.layers.enable(1);
    sample.visible = false;
    return { p, m, j, sample, soften, waterline, core };
  });
  const motion = new T.Object3D(),
    site = v3(),
    axis = v3(),
    pitch = new T.Quaternion(),
    drag = new T.Quaternion();
  // Crust and a pale interior. A few darker folded inclusions distinguish
  // the synthetic mixed meal. Their size does not report peptide length.
  const dry = [0xffdaa3, 0xffdaa3, 0xffcf90, 0xffdba4, 0xffdea5].map((k) => new T.Color(k));
  const inclusion = new T.Color(0xcd713a),
    hydrated = new T.Color(0xd69144),
    color = new T.Color();
  // The selected pieces share their position, scale and spin with
  // the meal. They keep their opacity while surrounding material fades.
  function isolate() {
    const slot = slots.indexOf(selected);
    neighbours.value = part ? slot : -1;
    for (const { m, sample, j } of pieces) {
      if (inside) m.renderOrder = part ? 2 : 0;
      sample.visible = slot >= 0 && (!part || part === j + 1);
      if (!sample.visible) continue;
      m.getMatrixAt(slot, transform);
      m.getColorAt(slot, tint);
      sample.setMatrixAt(0, transform);
      sample.setColorAt(0, tint);
      sample.instanceMatrix.needsUpdate = true;
      sample.instanceColor!.needsUpdate = true;
      sample.boundingSphere = null;
    }
    // The first saved frame has no slots until draw() positions the
    // pieces. Only focus once the chosen bite and its flakes are present.
    // Otherwise the shared focus cache keeps the flakes translucent.
    scene.focus(selected ? (slot >= 0 ? "chosen-bite" : "") : active, slot >= 0 ? follow : undefined);
    if (slot >= 0) {
      // Nineteen touching solids would otherwise stack to almost full
      // opacity when seen through the transparent wall.
      isolated.value = part ? 1 : 0;
      paint.opacity = part ? 0.13 : inside ? 0.055 : 0.106;
      if (!inside) {
        const inCavity = !scene.group.matrixAutoUpdate;
        for (const part of scene.group.children) {
          if (!(part instanceof T.Mesh) || part instanceof T.InstancedMesh) continue;
          if (part.name === "lining") part.material.opacity = inCavity ? 0.36 : 0.135;
          else if (part.name === "meal" && !part.userData.intake)
            part.material.opacity = inCavity ? 0.32 : 0.135;
        }
      } else
        for (const part of scene.group.children) {
          if (
            part instanceof T.Mesh &&
            ["wall", "lining", "gate", "duodenum", "meal"].includes(part.name) &&
            !part.userData.crumb
          ) {
            part.material.opacity =
              part.name === "meal" ? (part instanceof T.InstancedMesh ? 0.064 : 0.54) : 0.64;
          }
        }
    }
  }
  let active = "";
  function focus(target: string, piece = 0) {
    if (target === active && piece === part) return false;
    part = piece;
    active = target;
    selected = biteId(target);
    isolate();
    return true;
  }
  function pick(ray: T.Raycaster, wall?: (uv: T.Vector2) => string | undefined, tracking = 0) {
    const hits = scene.hits(ray);
    // The selected piece remains solid even through the clear layer.
    // A ghost face in front of it should not take the second tap.
    const hit =
      tracking === selected && part
        ? (hits.find((h) => h.object.name === "chosen-bite") ?? hits[0])
        : hits[0];
    if (!hit) return;
    if (hit.object.name === "lining" && hit.uv && wall) return wall(hit.uv) ?? "lining";
    if (hit.object.userData.mouth && hit.instanceId !== undefined) return "pit-" + (hit.instanceId + 1);
    if (hit.object.userData.pitNumber) return "pit-" + hit.object.userData.pitNumber;
    // The opaque sample and its translucent original share a surface.
    // Either can be first in the ray result. Other bites stay selectable.
    if (selected && tracking === selected && hit.instanceId !== undefined) {
      const part =
        hit.object.name === "loose-crumb"
          ? hit.object.userData.parents[hit.instanceId]
          : hit.object.name === "chosen-bite"
            ? hit.object.userData.piece
            : slots[hit.instanceId] === selected
              ? hit.object.userData.crumb
              : 0;
      if (part) return "piece-" + part;
    }
    if (hit.object.name === "chosen-bite" || hit.object.name === "loose-crumb") return "bite-" + selected;
    if (hit.object.userData.pulpFrom && hit.instanceId !== undefined)
      return "bite-" + hit.object.userData.pulpFrom[hit.instanceId];
    if (hit.object.userData.crumb && hit.instanceId !== undefined) {
      const id = slots[hit.instanceId];
      if (id) return "bite-" + id;
    }
    return hit.object.name;
  }
  function draw(
    load: Load,
    phase: number,
    arrival?: number,
    seat?: (index: number, rank: number, pos: T.Vector3, size: number, attitude: T.Quaternion) => number,
    travelling?: TravellingBite,
  ) {
    slots.length = 0;
    loose?.start();
    reset();
    if (wake) wake.w = 0;
    // Start as wet as the final frame on the tongue. Gastric breakup still starts at zero.
    age.value = 0.18 + 0.82 * load.broken;
    lit.emissiveIntensity = 0.18 + 1.42 * load.broken;
    level.value = inside ? -1000 : -63 + 52 * load.fill;
    for (const { soften } of pieces) soften(load.broken);
    let count = 0;
    const intake = arrival === undefined || load.water ? null : receiving(arrival);
    for (let i = 0; i < packed.length; i++) {
      const rank = arrivalOrder[i];
      if (intake && rank > intake.batch + 1) continue;
      const incoming = intake && rank === intake.batch + 1 ? intake.through : undefined;
      const b = mouthfulAt(i, load, phase);
      // A squeeze compresses the food as it approaches the gate.
      // Visibility follows meal time, independent of that temporary
      // compression, just like the timeline and description.
      const visible = mouthfulAt(i, load, 0).scale >= 0.39;
      if (!visible && !intake) continue;
      let size = project(b, i, site) * b.scale;
      if (seat) size = seat(i, rank, site, size, pitch.identity());
      else if (intake) {
        const fresh = 1 - smooth(0.1, 0.82, intake.landed / (batches - 1));
        const y = -63 + 52 * load.fill;
        site.x *= 1 - 0.51 * fresh;
        site.y += (y + 1.76 - site.y) * fresh * 0.68;
        site.z += fresh * 3.8;
        size += (8.4 + 1.3 * sin(i * 1.24) - size) * fresh;
        if (!visible) size *= 1 - smooth(0.85, 0.99, intake.landed / (batches - 1));
      }
      if (!seat && incoming !== undefined && incoming < 1) {
        // Take this same group of nineteen pieces from the open inlet
        // down to its seat in the pool, where digestion will continue.
        const y = -63 + 52 * load.fill;
        const landing = smooth(0.74, 1, incoming);
        arrivalPoint(axis, fallPosition(incoming, false), y - 1.4);
        site.lerp(axis, 1 - landing);
        const inletSize = (4.68 + 1.92 * smooth(0.26, 0.44, incoming)) * smooth(0, 0.094, incoming);
        size = size * landing + inletSize * (1 - landing);
      }
      if ((intake && size < 0.17) || size <= 0) continue;
      // Unwind as the mouthful leaves the ring. The lowest fragments
      // meet the fluid first, fan out and settle into the ordinary
      // meal pose. A body projection supplies its own transport.
      const falling = !seat && incoming !== undefined ? incoming : 1;
      const turn = (1 - smooth(0.16, 0.84, falling)) * (0.72 + 0.47 * noise(i + 944));
      const spin = b.spin + turn,
        spread = b.spread;
      drag.setFromEuler(
        motion.rotation.set(
          0.22 * sin(spin + i) + 0.57 * turn,
          0.66 * sin(spin) + i * 0.93,
          0.39 * cos(spin) + i * 0.67 - 0.84 * turn,
        ),
      );
      const contact = smooth(32, 14, b.z);
      if (selected === rank + 1 && wake && (!contactLayer?.floats || contactLayer.floats(i)))
        wake.set(site.x, site.y, site.z, size);
      for (const { p, m, j, waterline, core } of pieces) {
        const seed = j + 19 * i;
        const split = spread * smooth(0.0, 0.74, load.broken + 0.17 * noise(seed + 33));
        // Pieces pull apart along their shared fracture planes. Add a
        // return current near the outlet without letting large bits escape.
        const tilt = 0.29 + 1.67 * split;
        const chip = load.protein > 0 && noise(seed + 401) < (0.68 * load.protein) / load.amount;
        // Mouthful scale already falls with the remaining load. Preserve
        // broad fracture faces as they come apart, then lose the softer edges.
        const shrink = size * (1.23 - split * (0.1 + 0.28 * noise(seed + 76)));
        const looseness = 0.61 + 0.13 * noise(seed + 63) + split * (0.85 + 0.56 * noise(seed * 3));
        axis.copy(p).multiplyScalar(looseness).applyQuaternion(drag);
        axis.x += 0.21 * split * sin(2 * spin + seed);
        axis.y *= 0.79 - 0.24 * contact;
        axis.z *= 0.8 + 0.22 * split;
        // Both pools use y for height. Keep the same fracture layout in
        // their x,z planes. Only the seat and local liquid level differ.
        axis.set(axis.z, axis.x, axis.y);
        if (seat) axis.applyQuaternion(pitch);
        if (falling < 1) {
          const contactAt = 0.665 + 0.077 * axis.y + 0.022 * noise(seed + 711);
          const flatten =
            smooth(contactAt - 0.027, contactAt + 0.049, falling) * (1 - smooth(0.76, 1, falling));
          const slip = smooth(0.29, 0.62, falling) * (1 - smooth(0.68, 0.9, falling));
          axis.x *= 1 + 0.49 * flatten;
          axis.z *= 1 + 0.3 * flatten;
          axis.y *= 1 + 0.29 * slip - 0.34 * flatten;
          axis.y += 0.18 * slip * (noise(seed + 716) - 0.5);
        }
        motion.position.copy(site).addScaledVector(axis, size);
        motion.rotation.set(
          tilt * sin(seed + spin),
          tilt * cos(seed * 19 + spin),
          tilt * sin(seed * 9 - spin),
        );
        motion.quaternion.premultiply(drag);
        if (seat) motion.quaternion.premultiply(pitch);
        motion.scale.set(shrink, shrink * (chip ? 0.5 : 0.88), shrink * (1.18 - 0.2 * contact));
        motion.updateMatrix();
        // As the cluster loses cohesion, settle each piece on the
        // surface at its own location. This also runs before selection.
        if (contactLayer && (!contactLayer.floats || contactLayer.floats(i))) {
          const g = m.geometry;
          if (!g.boundingSphere) g.computeBoundingSphere();
          const r = g.boundingSphere!.radius * shrink;
          center.copy(g.boundingSphere!.center).applyMatrix4(motion.matrix);
          // Body-scale transport already seats the piece in its own
          // atlas coordinates. Only fit the film to that position.
          if (!seat) {
            const level = split > 0 ? contactLayer.height(center) : center.y;
            const dy =
              (level + 0.11 * r - center.y) * smooth(0.12, 0.86, split) -
              (inside ? 0.072 : 0) * size * (1 - split);
            motion.position.y += dy;
            motion.updateMatrix();
            center.y += dy;
          }
          const chosen = selected === rank + 1;
          if (chosen) spots[j].set(center.x, center.y, center.z, r);
          const plane = wet(j, center, contactLayer.height, chosen);
          waterline.setXYZW(count, plane.x, plane.y, plane.z, plane.w);
          contactLayer.touch?.(center, r);
          contactLayer.release?.(center, r, rank + 1, j, split);
        } else waterline.setXYZW(count, 0, 1, 0, -level.value);
        if (selected === rank + 1 && loose)
          loose.release(b, i, j, load.broken, size, m.geometry, motion.matrix, part);
        color
          .copy(chip ? inclusion : dry[(j + i) % dry.length])
          .lerp(hydrated, load.broken * (chip ? 0.37 : 0.54));
        color.multiplyScalar((inside ? 0.89 : 1.08) * (0.86 + 0.2 * noise(seed + 51)));
        if (travelling?.rank === rank) {
          travelling.carry(j, m, motion.matrix, site, size, color);
          continue;
        }
        core.setXYZW(count, site.x, site.y, site.z, 1 / size);
        m.setMatrixAt(count, motion.matrix);
        m.setColorAt(count, color);
      }
      if (travelling?.rank === rank) continue;
      slots.push(rank + 1);
      count++;
    }
    for (const { m, waterline, core } of pieces) {
      core.needsUpdate = true;
      waterline.needsUpdate = true;
      m.visible = !!count;
      m.count = count;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.boundingSphere = null;
    }
    loose?.finish();
    if (selected) isolate();
  }
  // At body scale the atlas fixes the landing positions. Sample the
  // pool *after* focus, including a new pick on an already paused frame.
  // Shade the same faces without settling them a second time.
  function wetSelected(height: (at: T.Vector3) => number) {
    for (const { sample, j } of pieces) {
      if (!sample.visible) continue;
      const g = sample.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      sample.getMatrixAt(0, transform);
      center.copy(g.boundingSphere!.center).applyMatrix4(transform);
      const r = g.boundingSphere!.radius * transform.getMaxScaleOnAxis();
      spots[j].set(center.x, center.y, center.z, r);
      wet(j, center, height);
    }
  }
  return Object.assign(draw, { pick, focus, wetSelected });
}

// The mouthful seated beneath the fold breaks up early. Point at the
// same solid fragment throughout the wave. Its siblings drift apart,
// so their average position would eventually mark bare liquid.
// Rows are packed again at every meal minute as other bites disappear.
export const poolMouthful = arrivalOrder[3] + 1;
export function atMouthful(group: T.Group, camera: T.PerspectiveCamera, height: number) {
  const m = group.children.find((o) => o.userData.biteIds);
  if (!(m instanceof T.InstancedMesh) || !m.visible) return;
  const slot = m.userData.biteIds.indexOf(poolMouthful);
  if (slot < 0 || slot >= m.count) return;
  const matrix = new T.Matrix4();
  m.getMatrixAt(slot, matrix);
  matrix.premultiply(m.matrixWorld);
  if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
  const bounds = m.geometry.boundingSphere!;
  const p = bounds.center.clone().applyMatrix4(matrix).applyMatrix4(camera.matrixWorldInverse);
  // Retire the cue as the last visible flakes become specks.
  const radius =
    0.5 * height * camera.projectionMatrix.elements[5] * bounds.radius * matrix.getMaxScaleOnAxis();
  if (p.z >= -camera.near || radius < -5 * p.z) return;
  p.applyMatrix4(camera.projectionMatrix);
  if (Math.abs(p.x) < 0.84 && p.y > -0.49 && p.y < 0.38 && Math.abs(p.z) <= 1) return p;
}

// Share the viewing direction between the moving magnifier and the
// close-up. Only deliberate orbiting should turn the food in the frame.
export const biteSight = () => v3(0.25, 0.87, 0.44);

// Look down onto the selected food, even when the surface appears
// edge-on in the section. Fit its actual bounds with a fixed lower
// limit so the pieces visibly dwindle on the experiment clock.
export function biteWindow(group: T.Group) {
  const bounds = new T.Box3();
  const inside = !group.matrixAutoUpdate;
  for (const part of group.children) {
    if (!part.visible || part.name !== "chosen-bite" || !(part instanceof T.InstancedMesh)) continue;
    if (!part.boundingSphere) part.computeBoundingSphere();
    bounds.union(
      part.boundingSphere!.getBoundingBox(new T.Box3()).applyMatrix4(inside ? part.matrix : part.matrixWorld),
    );
  }
  if (bounds.isEmpty()) return;
  const center = bounds.getCenter(v3());
  if (inside) center.applyMatrix4(group.matrixWorld);
  // Dim only the liquid between the lens and the selected pieces.
  // Restore the waterline before the next draw of the main scene.
  const layer = inside ? group.children.find((p) => p.userData.mealSurface) : undefined;
  const context =
    layer instanceof T.Mesh
      ? (draw: () => void) => {
          const before = layer.material.opacity;
          try {
            layer.material.opacity = 0.22;
            draw();
          } finally {
            layer.material.opacity = before;
          }
        }
      : undefined;
  return {
    kind: "cutaway",
    key: "bite",
    scale: inside
      ? Math.max(11, bounds.getSize(v3()).length() * 0.88)
      : Math.max(15, bounds.getSize(v3()).length()),
    context,
    point: center.toArray(),
    center,
    // The cavity rotates the organ around its moving observer. Keep
    // looking down from above the food throughout the ride.
    axis: biteSight().transformDirection(group.matrixWorld),
  } as const;
}

// Pigment stays in passage coordinates. A surge toward the ring, a wider
// return current and streaks of oil make the motion of the surface visible.
export function mixingPool(inside: boolean, wallTracks?: T.Vector4[]) {
  const state = new T.Vector4(),
    wake = new T.Vector4(),
    spots = Array.from({ length: 19 }, () => new T.Vector4()),
    outlet = [new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0)];
  function mixturePaint(tracks?: T.Vector4[]) {
    const surface = !!tracks;
    const coat = tissue(
      surface ? 0xaf803e : inside ? 0xc39857 : 0xca782f,
      "chyme",
      surface ? 0.16 : 0.254,
      surface ? 1.27 : inside ? 0.72 : 1.04,
      surface ? 0.052 : inside ? 0.045 : 0.108,
    );
    const compile = coat.onBeforeCompile;
    coat.customProgramCacheKey = () =>
      surface ? (inside ? "antrum-liquid" : "gastric-liquid") : "food-pool-" + Number(inside);
    coat.onBeforeCompile = function (sh, r) {
      compile.call(this, sh, r);
      sh.uniforms.mixture = { value: state };
      sh.uniforms.biteWake = { value: wake };
      sh.uniforms.flakes = { value: spots };
      if (inside || !surface) sh.uniforms.inStream = { value: outlet };
      if (tracks) sh.uniforms.wash = { value: tracks };
      sh.fragmentShader =
        (tracks
          ? `#define POOL_TOP\n#define WASH_POINTS ${tracks.length}\nuniform vec4 wash[WASH_POINTS];\n`
          : "") +
        (inside || !surface ? "uniform vec4 inStream[2];\n" : "") +
        "uniform vec4 mixture,biteWake,flakes[19];\n" +
        sh.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
       float t=6.2831853*mixture.x;
       float along=${inside ? "1.-" : ""}surfaceUV.x;
       float side=surfaceUV.y-.5;
       float h=2.9*along+cos(side*12.);
       float sway=sin(t-2.1*h);
       float layer=cos(t-1.17*along+.66*sin(side*8.)+1.6);
       float eddy=layer*layer*sin(side*17.+4.3*along)*.061;
       float lane=side+.026*sway+.13*sin(3.7*along)+eddy;
       float shift=(.047+.033*mixture.w)*layer+.019*sin(t+lane*6.);
       vec3 sampleAt=vec3(21.*(along-shift),14.*lane,1.1+.34*sway);
       float ribbons=tissueField(sampleAt+.38*tissueField(2.4*sampleAt));
       float froth=smoothstep(.32,.82,tissueField(2.3*sampleAt+ribbons));
       float oil=mixture.z*smoothstep(.62,.93,.71*ribbons+.29*froth+.058*medium);
       float swirl=.52*ribbons+.48*froth;
${
  surface && !inside
    ? `
// Follow the same tissue-space current as the torn faces. The
// tapering UVs at the end of the pool used to stretch into stripes.
vec2 curlAt=posLocal.xz;
vec2 eddyAt=curlAt-vec2(3.4*sin(t+.07*curlAt.y),2.6*cos(t+.135*curlAt.x));
vec3 flowAt=vec3(.16*eddyAt,.42*cos(t+.1*eddyAt.x));
swirl=tissueField(flowAt+.6*tissueField(flowAt*2.2));
froth=tissueField(flowAt*3.7+.61*swirl);
oil=mixture.z*smoothstep(.61,.87,.7*swirl+.3*froth);
`
    : ""
}
       vec3 sauce=diffuseColor.rgb*(.57+.59*swirl+.22*mixture.y);
       vec3 pale=vec3(.31,.165,.066)*froth*smoothstep(.54,.79,ribbons);
       diffuseColor.rgb=mix(sauce+pale,vec3(1.,.56,.059)*(.59+.63*swirl),.64*oil);
       bumpHeight=.25*medium+.29*pores+.14*speck+1.04*swirl+.52*oil;
${
  !inside && !surface
    ? `// Stretch the visible pulp with the return current on the cut face.
       // The same texture coordinates move backward around the edges and
       // forward in the middle. Let the larger soft islands break up first.
       vec2 trail=vec2(14.7*along,6.2*side);
       float bend=tissueField(vec3(trail*.48,.32));
       float swirlBack=tissueField(vec3(trail*.56,4.27));
       vec3 torn=vec3(trail+vec2(bend,swirlBack)*1.64,1.274);
       float grain=tissueField(3.84*torn);
       float grit=tissueField(8.51*torn);
       float tornEdge=tissueField(torn+.57*grain-.18*grit);
       float pulp=.64*tornEdge+.25*grain+.11*grit;
       float mixed=smoothstep(.16,1.,mixture.y);
       float wet=smoothstep(.29,.87,pulp+.23*swirl);
       float shreds=smoothstep(.59,.78,grain*.6+grit*.4+.075*tornEdge);
       float husk=smoothstep(.59,.76,bend+.16*grain)*mixture.z;
       float edge=.565+.044*mixed+.15*smoothstep(.81,1.1,along);
       float pad=smoothstep(edge-.05,edge,pulp);
       float lump=smoothstep(edge,edge+.041,pulp);
       float shade=(1.-.79*mixed)*(pad-lump);
       float soft=(1.-.97*mixed*mixed*mixed)*lump;
       vec3 broth=mix(vec3(.155,.048,.016),vec3(.98,.444,.125),wet*(.41+.59*wet));
       broth=mix(broth,vec3(.59,.234,.074)*(.46+.83*wet),.64*mixed*mixed);
       vec3 bread=mix(vec3(1.,.734,.38),vec3(.66,.103,.018),husk);
       vec3 crumb=bread*(.36+1.16*grain+.3*grit);
       vec3 liquid=mix(broth*(1.-.44*shade),crumb,soft);
       vec3 flecks=vec3(.56,.37,.196)*(1.-.64*mixed)*shreds;
       diffuseColor.rgb=(.69+.31*sin(3.14159*surfaceUV.y))*(liquid+flecks+.19*oil*vec3(1.,.61,.09));
       bumpHeight=.18*medium+.36*grit+.22*wet+.56*swirl+.27*shreds+1.17*soft+.28*pad-.55*shade;
`
    : ""
}

       #include <roughnessmap_fragment>
       roughnessFactor=mix(roughnessFactor,.124,oil);
       #ifdef POOL_TOP
         // Work in organ units. UV spacing contracts near the outlet and
         // would make the crests look like fixed longitudinal ridges.
         vec2 p=posLocal.xz;
         float pulse=sin(t-.084*p.x+.09*p.y);
         vec2 stir=p${inside ? "+" : "-"}vec2(3.4*sin(t+.07*p.y),2.6*cos(t+.135*p.x));
          ${
            surface && !inside
              ? `
          // A held squeeze still leaves the observer able to compare
          // different minutes. Twist the fine suspension with the
          // same breakdown signal that separates the larger pieces.
          float loosen=mixture.y;
          vec2 driftOfMeal=vec2(sin(.092*p.y+2.4*loosen),cos(.081*p.x+.061*p.y+2.*loosen));
          stir+=loosen*(4.35*driftOfMeal+1.37*vec2(pulse,sway));
          `
              : ""
          }
          // The visible juice has just run down the fold. Pull meal
          // pigment forward in its wake and push the two banks aside.
          // Each track records the lip, midpoint and front on this sheet.
          float foam=0., crest=0.;
          for(int j=0;j<WASH_POINTS;j+=2) {
            vec4 control=wash[j+1];
            if(control.z*control.w<.0001) continue;
            vec4 ends=wash[j];
            vec2 axis=ends.zw-ends.xy;
            float extent=max(.01,length(axis));
            vec2 forward=axis/extent, across=vec2(-forward.y,forward.x);
            vec2 delta=p-ends.xy;
            float span=dot(delta,forward);
            float u=clamp(span/extent,0.,1.);
            vec2 bend=control.xy-mix(ends.xy,ends.zw,.5);
            float crossFlow=dot(delta-bend*(4.*u*(1.-u)),across);
            float scale=.99+min(extent*.24,5.4)*(.35+.65*u);
            float left=crossFlow/scale;
            if(abs(left)>2.5 || span< -4. || span>extent+4.)continue;
            float strength=smoothstep(.06,1.9,extent)*control.w;
            float s=span-.6*extent;
            float curl=left+.14*sin(.75*s+t)+.1*cos(s+3.7*left);
            float cone=length(vec2(curl,(span-u*extent)*.54));
            float edge=1.-smoothstep(.07,1.63,cone);
            float head=length((p-ends.zw)*vec2(.68,1.))+.32*sin(crossFlow*1.8+s);
            float bow=exp(-.35*head*head);
            float roll=sin(9.1*cone-1.45*s+1.75*cos(2.*curl-.8*s)+.73*sin(3.*left+.8*s)+.56*swirl);
            float pull=clamp(2.1*edge+.5*roll*edge+.74*bow,0.,3.);
            stir-=strength*(pull*forward+across*(2.67*edge*curl+1.8*bow*curl));
            crest+=strength*(1.17*edge*roll+.78*sin(4.7*head)*bow-1.46*bow);
            foam+=strength*(edge*(.6+.4*roll)+.51*bow);
          }
         vec3 drift=vec3(stir*.137,.41*pulse);
         float stain=tissueField(drift+vec3(0.56*tissueField(2.2*drift)));
         float fine=tissueField(4.4*drift+.22*stain);
         float plume=smoothstep(.38,.74,.75*stain+.25*fine);
         float grain=smoothstep(.61,.9,fine)*(.34+.66*(1.-mixture.y));
         vec3 ochre=mix(vec3(.17,.055,.015),vec3(.68,.335,.088),plume);
         vec3 milk=mix(vec3(.192,.065,.021),vec3(.97,.566,.207),.77*stain+.23*swirl);
         vec3 broth=mix(ochre,milk,.72*mixture.y);
         float shade=${surface && !inside ? "clamp(vColor.r,.19,1.)" : "clamp(diffuseColor.r*2.6,.32,1.11)"};
         diffuseColor.rgb=shade*(broth+grain*vec3(.36,.25,.123)+.12*oil*vec3(1.,.68,.04));
         float breaking=clamp(foam*(.53+.74*fine+.64*grain),0.,1.);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.80,.53)*shade,.67*breaking);
         bumpHeight=crest+.36*stain+.21*fine+.30*swirl+.22*grain+.19*sin(1.8*stir.x+1.33*stir.y+3.*fine);
         roughnessFactor=.13+.10*grain+.036*fine;
${
  surface && !inside
    ? `
// Suspended fragments break the mirror-like reflection of the
// lining. Later, smaller islands are carried in the swirl.
float softMeal=smoothstep(.08,.81,mixture.y);
float fleck=tissueField(vec3(3.13*drift.x,5.24*drift.y,drift.z)+.51*swirl);
float film=smoothstep(.35,.76,.55*stain+.28*fleck+.17*fine);
float fibres=smoothstep(.64,.82,.59*fine+.27*fleck+.14*swirl);
vec3 slurry=mix(vec3(.121,.029,.009),vec3(.84,.355,.094),film);
slurry+=fibres*vec3(.65,.42,.206);
diffuseColor.rgb=mix(diffuseColor.rgb,slurry*shade,.64*softMeal*(1.-breaking));
roughnessFactor+=.137+.117*film+.108*softMeal;
bumpHeight+=.52*film+.38*fibres+.17*fleck;
// Keep the suspended pulp visible in the glancing reflection of
// the wall. Pale fibres and dark grains advect with this surface.
vec3 swept=vec3(.83*stir.x,.96*stir.y,.29*pulse)+vec3(.51*fine,.83*stain,.62*fleck);
float pulp=tissueField(swept);
float grit=tissueField(swept*3.09+.92*pulp);
float clump=.51*pulp+.32*grit+.17*fleck;
float flakesInFilm=smoothstep(.67,.81,clump);
float dark=(1.-smoothstep(.19,.39,clump));
float density=smoothstep(.015,.59,loosen);
float wetEdge=(1.-.78*breaking)*shade;
diffuseColor.rgb*=1.-(.18+.49*density)*dark+.14*(grit-.5);
diffuseColor.rgb+=vec3(.74,.41,.18)*wetEdge*(.13*fibres+(.27+.89*density)*flakesInFilm);
bumpHeight+=.11*pulp+.069*grit+.32*flakesInFilm;
roughnessFactor+=.087*grit;

`
    : ""
}
         ${
           inside
             ? `
         // At eye level the reflected lining hides the mixing edge.
         // Coarser islands of pulp separate into streaks in its wake.
         float pulp=tissueField(1.47*drift+vec3(.39*grain,.87*stain,.23*fine));
         float island=smoothstep(.34,.73,.63*pulp+.37*fine);
         diffuseColor.rgb*=.68+.51*island+.18*oil;
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.55,.24)*(.61+.42*island),.84*breaking);
         roughnessFactor+=.13*island;
         bumpHeight+=.37*island+.21*fine;
         // Give fine meal pulp its own scale in the close view. It moves
         // with the current, stretching into threads beside each flake.
         vec2 curl=vec2(sin(.33*p.y+.72*sway),cos(.25*p.x+1.41*pulse));
         vec3 filaments=vec3((stir+.82*curl+.34*pulp)*vec2(1.38,.92),.56*pulse);
         float strand=tissueField(filaments+.61*island);
         float grains=tissueField(3.2*filaments+.68*strand);
         float textureMix=.48*strand+.32*grains+.20*pulp;
         float dust=smoothstep(.615,.80,textureMix);
         float darkSpeck=1.-smoothstep(.146,.38,textureMix);
         float grainStrength=(.32+.68*smoothstep(.03,.64,mixture.y))*(1.-breaking);
         diffuseColor.rgb*=1.+grainStrength*(.31*(grains-.5)-.56*darkSpeck);
         diffuseColor.rgb+=vec3(.55,.33,.12)*dust*grainStrength;
         bumpHeight+=grainStrength*(.15*strand+.09*grains+.34*dust);
         roughnessFactor+=grainStrength*(.057*grains+.093*dust);
         `
             : ""
         }
       #endif
      ${
        inside || !surface
          ? `
         // Carry the contact shadow and wet edge from the pool to the
         // outlet. Both sheets share the same organ coordinates.
         for(int i=0;i<2;i++){
           vec4 part=inStream[i];
           if(part.w<.02) continue;
           vec3 local=(posLocal-part.xyz)/part.w;
           if(dot(local,local)>6.25)continue;
           float radius=length(local*vec3(.9,1.12,1.18))+.14*(pores-.5);
           float film=1.-smoothstep(.67,1.78,radius);
           float rim=exp(-16.*(radius-1.17)*(radius-1.17));
           diffuseColor.rgb*=1.-.74*film;
           diffuseColor.rgb+=vec3(.29,.155,.07)*rim*froth;
           bumpHeight+=.49*rim-.6*film;
           roughnessFactor=mix(roughnessFactor,.128,.84*rim);
         }`
          : ""
      }
         if(biteWake.w>0.){
        vec2 wake=(posLocal.xz-biteWake.xz)/max(.88,biteWake.w);
        float r=length(wake*vec2(.97,.86));
        // A surface ripple must not draw a bright column through the cut face below it.
        ${inside ? "" : "r=length(vec2(r,(posLocal.y-biteWake.y)/max(.88,biteWake.w)));"}
        float nearBite=1.-smoothstep(1.55,4.3,r+.36*swirl);
        float closest=7.;
        if(nearBite>0.){
          for(int j=0;j<19;j++){
            vec3 d=(posLocal-flakes[j].xyz)/max(.06,flakes[j].w);
            // The pool darkens under the piece as well as right at
            // its edge. The cast shadow follows the moving scope.
            ${inside ? "d.xz+=vec2(.32,-.26)*min(0.,d.y);d.y*=.64;" : ""}
            closest=min(closest,dot(d,d));
          }
        }
        float contact=sqrt(closest)+.12*(pores-.5);
        float shade=1.-smoothstep(.56,1.71,contact);
        float wet=contact-.78;
        float lip=exp(-wet*wet*17.);
        float ripple=sin(6.*r+2.*swirl-t*2.);
        diffuseColor.a=mix(diffuseColor.a,${inside ? ".965" : ".65"},nearBite);
        diffuseColor.rgb=diffuseColor.rgb*(.87-.74*shade+.056*ripple*nearBite)+vec3(.23,.145,.073)*nearBite*froth*lip;
        bumpHeight+=nearBite*(.22*ripple+.79*lip-.5*shade);
        roughnessFactor=mix(roughnessFactor,${inside ? ".29-.064*lip" : ".144"},nearBite*(.53+.44*lip));
      }`,
        );
      if (surface)
        sh.fragmentShader = sh.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        vec3 gaze=normalize(vViewPosition);
        vec3 bounce=reflect(-gaze,normal);
        float fresnel=pow(1.-clamp(dot(gaze,normal),0.,1.),3.);
        float strip=smoothstep(.58,.99,dot(bounce,normalize(vec3(-.24,.63,-.64))));
${
  inside
    ? ""
    : `
strip*=.9-.41*film;
outgoingLight*=.82+.28*fine;
`
}
        float secondary=smoothstep(.60,1.,dot(bounce,normalize(vec3(.82,.39,-.22))));
        vec3 reflection=vec3(.52,.18,.087)*(.3+.67*fresnel)+vec3(1.,.82,.63)*(.55*strip*strip+.3*secondary);
        float light=pow(max(0.,dot(bounce,normalize(vec3(.07,.94,.36)))),39.);
          outgoingLight+=reflection*(${inside ? ".12+.36*fresnel" : ".12+.49*fresnel"})+vec3(1.,.83,.61)*(.31+.47*breaking)*light${inside ? "" : "*mix(.77,.24,softMeal)"};
        ${
          inside
            ? `
        float breakingEdge=smoothstep(.03,.6,foam);
        vec3 mixed=vec3(.27,.113,.04)+vec3(.79,.53,.24)*smoothstep(.09,.72,breaking+.17*island);
        outgoingLight=mix(outgoingLight, mixed*(.72+.85*fine)+.5*light, .76*breakingEdge);
         // Preserve the warm film at grazing angles without clipping the
         // reflection of the moving light to a white ring.
         float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
         float spare=max(0.,peak-.32);
         outgoingLight*=(min(.32,peak)+.76*spare/(.76+spare))/max(.0001,peak);
        `
            : ""
        }
        #include <opaque_fragment>
      `,
        );
    };
    return coat;
  }
  return {
    coat: mixturePaint(wallTracks),
    topCoat: (tracks: T.Vector4[]) => mixturePaint(tracks),
    wake,
    spots,
    outlet,
    move: (q: Load, phase: number) =>
      state.set(phase, q.broken, q.fat ? sat((q.fat * 4.9) / q.amount) : 0, q.out),
  };
}
