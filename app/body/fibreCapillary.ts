import * as T from "three";
import { cellGeometry, oxygenSites } from "./micro";
import {
  destinations,
  carrierId,
  leavingAt,
  stagger,
  transferSpan,
  perWindow,
  samples,
  transitFraction,
  passageSeconds,
  oxygenShares,
} from "./fibreExchange";
import { scatter, smallBall, type Section } from "./cells";
import { v3, sin, cos, pi, sat, smooth, tissue } from "./tissue";
import { axis } from "./myofibrils";
import type { Frame } from "./model";

const at = (x: number) => v3(x, axis(x) + 2.15 + 0.066 * sin(x * 2.4), 0.41 + 0.23 * cos(x * 1.13));
const track = (path: (x: number) => T.Vector3) =>
  new T.CatmullRomCurve3(Array.from({ length: 55 }, (_, i) => path(-5.48 + (10.96 * i) / 54)));
function channels(scene: Section, profile: T.CatmullRomCurve3) {
  const inner = tissue(0x8f3040, "vessel", 0.39, 6, 0.009);
  const wall = new T.TubeGeometry(profile, 96, 0.43, 43);
  // Retain the wall behind the red cells and a small part of its rim.
  const opened = wall.toNonIndexed();
  wall.dispose();
  const idx: number[] = [];
  const n = opened.getAttribute("normal");
  for (let i = 0; i < n.count; i += 3) if (n.getZ(i) < 0.19) idx.push(i, i + 1, i + 2);
  opened.setIndex(idx);
  scene.add("vessel", new T.Mesh(opened, inner));
  const lip = tissue(0xf59c86, "vessel", 0.45, 6, 0.009);
  const nucleus = tissue(0x693a5e, "vessel", 0.45, 6, 0.036);
  const form = new T.SphereGeometry(1, 18, 12);
  for (const sign of [-1, 1]) {
    const seam = track((x) => at(x).add(v3(0, 0.41 * sign, 0.071)));
    scene.add("vessel", new T.Mesh(new T.TubeGeometry(seam, 95, 0.035, 9), lip));
    for (let k = 0; k < 5; k++) {
      const p = scene.add("vessel", new T.Mesh(form, nucleus));
      p.scale.set(0.244, 0.043, 0.053);
      p.position.copy(seam.getPointAt(0.11 + k * 0.18 + 0.036 * sign));
      p.position.z += 0.026;
      p.rotation.z = 0.1 * cos(k * 27);
    }
  }
  const gauze = new T.MeshPhongMaterial({
    color: 0xe89e8b,
    transparent: true,
    depthWrite: false,
    opacity: 0.106,
    shininess: 30,
  });
  scene.add("", new T.Mesh(new T.TubeGeometry(profile, 82, 0.432, 20), gauze));
  const border = tissue(0xa33746, "vessel", 0.4, 6, 0.036);
  for (const side of [-1, 1]) {
    const extra = track((x) =>
      v3(x, axis(x) + side * (1.89 + 0.17 * sin(x * 2.3)), -0.77 - 0.33 * cos(1.7 * x)),
    );
    scene.add("vessel", new T.Mesh(new T.TubeGeometry(extra, 95, 0.143, 12), border));
  }
  const lower = track((x) => v3(x, axis(x) - 1.85 + 0.094 * sin(x * 3.37), 0.39 + 0.29 * cos(1.3 * x)));
  scene.add("vessel", new T.Mesh(new T.TubeGeometry(lower, 142, 0.143, 14), border));
}
export function capillary(scene: Section, sites: T.Vector3[], receivers: Set<T.Material>[]) {
  const channel = track(at);
  channels(scene, channel);
  const form = cellGeometry();
  const onFace = oxygenSites(form),
    turnAtRelease = new T.Euler();
  function orientation(rot: T.Euler, t: number, lane: number) {
    return rot.set(
      0.97 + 0.26 * sin(t * 21 + lane),
      0.31 * sin(t * 17 + 2 * lane),
      -0.36 + 0.48 * cos(lane * 5 + t * 17),
    );
  }
  const warm = new T.Color(0xb71e23),
    dark = new T.Color(0x4f1023);
  const cells = Array.from({ length: samples }, () =>
    scene.add("cells", new T.Mesh(form, tissue(0xb51819, "vessel", 0.427, 12, 0.00145))),
  );
  const perCell = 6; // up to five units, with a possible split
  function stream(scale: number, light: number, shade: number, glow: number) {
    const gas = scatter(
      scene,
      "oxygen",
      new T.SphereGeometry(1, 14, 11),
      new T.MeshBasicMaterial({ color: light }),
      scale * perCell * 2,
    );
    const ring = scatter(
      scene,
      "oxygen",
      smallBall(),
      new T.MeshBasicMaterial({ color: shade, side: T.BackSide }),
      scale * perCell * 2,
    );
    const blur = scatter(
      scene,
      "oxygen",
      smallBall(),
      new T.MeshBasicMaterial({
        color: glow,
        transparent: true,
        opacity: 0.065,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      scale * perCell,
    );
    function pair(p: T.Vector3, r: number, angle: number, free: number) {
      const x = 0.033 * r * cos(angle),
        y = 0.033 * r * sin(angle);
      for (const s of [-1, 1]) {
        gas.put(p.x + s * x, p.y + s * y, p.z, 0.037 * r);
        ring.put(p.x + s * x, p.y + s * y, p.z, 0.047 * r);
      }
      blur.put(p.x, p.y, p.z, r * (0.087 + 0.052 * free));
    }
    return {
      pair,
      meshes: [gas.mesh, ring.mesh, blur.mesh],
      end: () => {
        gas.end();
        ring.end();
        blur.end();
      },
    };
  }
  const ordinary = stream(samples, 0xacefff, 0x0c7a9a, 0x3deaff),
    retained = stream(1, 0xacefff, 0x0c7a9a, 0x3deaff),
    delivered = stream(1, 0xffea9f, 0xa44b16, 0xffbb33);
  const lit = [...retained.meshes, ...delivered.meshes].map((m) => m.material as T.Material);
  const chosen = cells.map((cell, i) => new Set([cell.material, ...lit, ...receivers[i % perWindow]]));
  const follow = v3();
  const owners: number[] = [];
  let selected = 0;
  function pick(ray: T.Raycaster) {
    const hit = scene.firstHit(ray);
    if (!hit) return;
    const id = cells.indexOf(hit.object as (typeof cells)[number]) + 1;
    if (id) return "carrier-" + id;
    if (hit.object.name === "oxygen" && hit.instanceId !== undefined) {
      const ix = ordinary.meshes.findIndex((m) => m === hit.object);
      const from = ix < 0 ? selected : owners[ix === 2 ? hit.instanceId : Math.floor(hit.instanceId / 2)];
      if (from) return "carrier-" + from;
    }
    return hit.object.name;
  }
  const p = v3(),
    offset = v3();
  let fallback = 0.46;
  function update(f: Frame, dt: number, target: string, phase?: number) {
    selected = carrierId(target);
    scene.focus(target, chosen[selected - 1]);
    owners.length = 0;
    fallback = phase ?? (fallback + dt / passageSeconds(f.muscleFlow)) % 1;
    const { bound, offload, step } = oxygenShares(f);
    const count = bound.length + offload.length;
    const focus = target === "oxygen" ? 1.22 : 1;
    for (const [i, m] of cells.entries()) {
      const t = transitFraction(fallback, i);
      const lane = i % perWindow;
      const goal = sites[destinations[lane]];
      const release = leavingAt(lane);
      const active = selected === i + 1;
      m.position.copy(channel.getPointAt(t));
      if (active) {
        // On a deliberate ride keep both the cell and its landing site in sight.
        follow.copy(m.position);
        const near =
          smooth(release - 0.1, release + 0.04, t) * (1 - smooth(release + 0.24, release + 0.37, t));
        follow.x += (goal.x - follow.x) * 0.46 * near;
        follow.y -= 0.67;
        follow.z = 0.94;
      }
      const edge = smooth(0, 0.038, Math.min(t, 1 - t));
      m.scale.setScalar(0.765 * edge);
      orientation(m.rotation, t, lane);
      let remaining = f.content;
      for (let j = 0; j < count; j++) {
        const free = j - bound.length;
        const factor = free >= 0 ? offload[free] : bound[j];
        const packet = !active ? ordinary : free < 0 ? retained : delivered;
        const radius = (active ? 1.02 : 0.818) * Math.cbrt(factor) * focus * edge;
        const turn = 1.202 * lane + (j * 2 * pi) / count;
        const spin = turn + t * 13;
        onFace(m, j, offset);
        const start = release + Math.max(0, free) * stagger;
        const q = (t - start) / transferSpan;
        if (free < 0 || q <= 0) {
          offset.multiply(m.scale).applyQuaternion(m.quaternion);
          if (!active) owners.push(i + 1);
          packet.pair(p.copy(m.position).add(offset), 0.91 * radius, spin, 0);
          continue;
        }
        remaining -= factor * step * smooth(0, 0.35, q);
        if (q >= 1) continue;
        // Leave the position the cell occupied at release. Later cell
        // movement must not drag already released oxygen down the vessel.
        offset.multiplyScalar(0.765).applyEuler(orientation(turnAtRelease, start, lane));
        p.copy(channel.getPointAt(start))
          .add(offset)
          .lerp(goal, smooth(0, 1, q));
        const through = sin(pi * q);
        p.x += through * (0.071 * sin(q * 13 + lane) + 0.18 * (free - 0.46));
        p.y += through * 0.045 * cos(q * 13 + 5 * lane);
        p.z += through * (0.28 + 0.084 * cos(q * 11 + lane));
        if (!active) owners.push(i + 1);
        packet.pair(p, radius * (0.91 + 0.44 * through) * (1 - smooth(0.88, 1, q)), spin + q * 4, through);
      }
      m.material.color.copy(dark).lerp(warm, sat(remaining / Math.max(0.01, f.capacity)) ** 1.7);
    }
    ordinary.end();
    retained.end();
    delivered.end();
  }
  return { update, pick, follow };
}
