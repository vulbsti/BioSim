import * as T from "three";
import { flexibleCell, cellInStream, oxygenOnCup } from "./capillaryCell";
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
  releasedOxygen,
  muscleActivity,
} from "./fibreExchange";
import { scatter, smallBall, type Section } from "./cells";
import { v3, sin, cos, pi, sat, smooth, tissue } from "./tissue";
import { axis } from "./myofibrils";
import { muscleStream, muscleVessel, rideInMuscle } from "./muscleCapillary";
import type { Frame } from "./model";

const track = (path: (x: number) => T.Vector3) =>
  new T.CatmullRomCurve3(Array.from({ length: 55 }, (_, i) => path(-5.48 + (10.96 * i) / 54)));
function channels(scene: Section) {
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
export function capillary(
  scene: Section,
  sites: T.Vector3[],
  receivers: Set<T.Material>[],
  work: T.Vector3[],
) {
  const channel = track(muscleStream);
  const cover = muscleVessel(scene),
    ride = rideInMuscle(scene.group, channel);
  channels(scene);
  const form = flexibleCell(),
    onFace = oxygenOnCup(form),
    position = cellInStream(channel);
  const warm = new T.Color(0xb71e23),
    dark = new T.Color(0x4f1023);
  const cells = Array.from({ length: samples }, () =>
    scene.add("cells", new T.Mesh(form, tissue(0xb51819, "vessel", 0.346, 41, 0.0021))),
  );
  const perCell = 6; // up to five units, with a possible split
  // Cache the material point where each possible pair leaves. The phase
  // of a detached pair must never depend on the cell's later movement.
  const releaseCell = new T.Mesh(form, cells[0].material);
  releaseCell.scale.setScalar(0.765);
  const releases = Array.from({ length: perWindow }, (_, lane) =>
    Array.from({ length: perCell }, (_, free) => {
      position(releaseCell, leavingAt(lane) + free * stagger, lane);
      return Array.from({ length: perCell }, (_, j) => onFace(releaseCell, j, v3()));
    }),
  );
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
      const span = 0.033 * r * cos(angle),
        x = inBlood ? 0 : span,
        z = inBlood ? span : 0,
        y = 0.033 * r * sin(angle);
      for (const s of [-1, 1]) {
        gas.put(p.x + s * x, p.y + s * y, p.z + s * z, 0.037 * r);
        ring.put(p.x + s * x, p.y + s * y, p.z + s * z, 0.047 * r);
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
  const sample = { center: v3(), receiver: v3(), transit: 0 };
  const owners: number[] = [];
  const isolated = receivers.map(
    (set) => new Set([...set, ...delivered.meshes.map((m) => m.material as T.Material)]),
  );
  let selected = 0,
    inBlood = false;
  function pick(ray: T.Raycaster) {
    const hits = scene.hits(ray);
    // Taps go through the translucent sheath to the one bright receiver.
    // Keep the red cell identity, including for another cell in this lane.
    if (
      selected &&
      !inBlood &&
      hits.some((h) => h.object.userData.receiver === 1 + ((selected - 1) % perWindow))
    )
      return "receiver";
    const hit = hits[0];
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
  const p = v3();
  let fallback = 0.46;
  function update(
    f: Frame,
    dt: number,
    target: string,
    phase?: number,
    seat = 0,
    following = false,
    receiving = false,
  ) {
    selected = carrierId(target);
    if (receiving && selected && !seat) scene.focus("receiver", isolated[(selected - 1) % perWindow]);
    else scene.focus(target, chosen[selected - 1]);
    owners.length = 0;
    fallback = phase ?? (fallback + dt / passageSeconds(f.muscleFlow)) % 1;
    inBlood = !!seat;
    cover(inBlood, target, following);
    ride(seat ? transitFraction(fallback, seat - 1) : undefined);
    const shares = oxygenShares(f);
    const { bound, offload } = shares;
    const count = bound.length + offload.length;
    const use = muscleActivity(f.muscleUse);
    for (const w of work) w.set(use, 0, 0);
    const focus = target === "oxygen" ? 1.22 : 1;
    for (const [i, m] of cells.entries()) {
      const t = transitFraction(fallback, i);
      const lane = i % perWindow;
      const goal = sites[destinations[lane]];
      const release = leavingAt(lane);
      const active = selected === i + 1;
      if (offload.length && use > 0 && (!selected || active)) {
        // A new cell reaches this lane only after the previous handoff
        // has faded. Recompute directly on a backwards seek.
        const q = (t - release) / transferSpan;
        if (q > 0.85 && q < 1.54) {
          const arriving = smooth(0.85, 1, q) * (1 - smooth(1.29, 1.54, q));
          work[1 + lane].set(use, (q - 0.89) * 1.85, arriving * Math.min(1, offload[0]));
        }
      }
      position(m, t, lane);
      if (active) {
        // On a deliberate ride keep both the cell and its landing site in sight.
        sample.center.copy(m.position);
        sample.receiver.copy(goal);
        sample.transit = (t - release) / transferSpan;
        follow.copy(m.position);
        const near =
          smooth(release - 0.1, release + 0.04, t) * (1 - smooth(release + 0.24, release + 0.37, t));
        follow.x += (goal.x - follow.x) * 0.46 * near;
        follow.y -= 0.67;
        follow.z = 0.94;
      }
      const edge = smooth(0, 0.038, Math.min(t, 1 - t));
      m.scale.setScalar(0.765 * edge);
      const remaining = f.content - releasedOxygen(shares, lane, t);
      for (let j = 0; j < count; j++) {
        const free = j - bound.length;
        const factor = free >= 0 ? offload[free] : bound[j];
        const packet = !active ? ordinary : free < 0 ? retained : delivered;
        const radius = (seat ? 0.396 : active ? 1.1 : 0.96) * Math.cbrt(factor) * focus * edge;
        const turn = 1.202 * lane + (j * 2 * pi) / count;
        const spin = turn + t * 13;
        const start = release + Math.max(0, free) * stagger;
        const q = (t - start) / transferSpan;
        if (free < 0 || q <= 0) {
          if (!active) owners.push(i + 1);
          packet.pair(onFace(m, j, p), 0.91 * radius, spin, 0);
          continue;
        }
        if (q >= 1) continue;
        // Leave the position the cell occupied at release. Later cell
        // movement must not drag already released oxygen down the vessel.
        p.copy(releases[lane][free][j]).lerp(goal, smooth(0, 1, q));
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
  return { update, pick, follow, sample };
}
