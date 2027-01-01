import { inhaleShare, inspiration } from "../simulation/smallAirway";
import { extendTree } from "./arbor";
import * as T from "three";
import { refine } from "../pulse/refine";
import type { Frame } from "./model";
import { smooth, sin, pi, sat } from "./tissue";

// One illustrative breath. Integrating positive flow over the cycle
// returns exactly the tidal volume in the current model frame. The time
// split is an illustration, independent of the respiratory controller.
export function breathAt(f: Pick<Frame, "tidal" | "breaths">, phase: number) {
  const p = sat(phase);
  const inhaling = p < inhaleShare;
  const duration = inhaling ? inhaleShare : 1 - inhaleShare;
  const angle = (pi * (inhaling ? p : 1 - p)) / duration;
  const full = inspiration(p);
  const air = full * f.tidal;
  const flow = ((inhaling ? 1 : -1) * sin(angle) * f.tidal * pi * f.breaths) / (120000 * duration);
  return {
    full,
    air,
    flow,
    phase: p,
    label:
      Math.abs(flow) < 0.001 ? (full < 0.5 ? "End exhale" : "End inhale") : inhaling ? "Inhale" : "Exhale",
  };
}
// The camera makes one slow approach. Leave some inhalation to
// inspect the flow into the two bronchi at the fork.
export function inhalationAt(position: number, branch = false) {
  const u = sat(position / 100);
  // The chosen branch picks up at the same fork and ends just before
  // the turn of the breath. Camera time is an illustrative slowdown.
  return inhaleShare * (branch ? 0.885 + 0.1 * u : 0.035 + 0.85 * u);
}
// A free visit can replay either half of a breath along one branch.
// The camera travels on the airway centreline. Its position does not
// measure how far an individual parcel of air has moved.
export function branchPhase(at: number, out: boolean) {
  const position = sat(at / 100);
  return out ? inhaleShare + (1 - inhaleShare) * (1 - position) : inhaleShare * position;
}
export function rideOut(at: number, phase: number, entry: number) {
  if (at <= 0) return false;
  if (at >= 100) return true;
  // Continue the same leg after a pause or a saved view. At a fresh
  // entrance near the tip head back towards the fork.
  if (Math.abs(branchPhase(at, true) - phase) < 0.0001) return true;
  return at >= entry && Math.abs(branchPhase(at, false) - phase) > 0.0001;
}
export type Breath = ReturnType<typeof breathAt>;

export function airwaySurface(raw: T.BufferGeometry, id: string) {
  const g = extendTree(refine(raw, 1), id);
  const points = g.getAttribute("position");
  // Keep the travel coordinate and selection mask on the same vertices.
  const distance = new Float32Array(2 * points.count);
  // A continuous travel coordinate on the airway wall. The atlas has
  // distinct trees without a single measured centreline. Reference the
  // windpipe, main bifurcation and approximate hilar regions in atlas mm.
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i);
    if (id === "FJ2541") {
      distance[2 * i] = 1474 - y;
      continue;
    }
    const left = x > 0;
    const hx = left ? 42 : -31,
      hy = left ? 1346 : 1347,
      hz = left ? -20 : -16;
    const root = 105 + Math.hypot(x, y - 1369, z + 13);
    const hilum = 105 + Math.hypot(hx, hy - 1369, hz + 13);
    const branch = hilum + Math.hypot(x - hx, y - hy, z - hz);
    const weight = id === "FJ2450" || id === "FJ2539" ? smooth(hilum - 4, hilum + 21, root) : 1;
    distance[2 * i] = root * (1 - weight) + weight * branch;
  }
  g.setAttribute("airPath", new T.BufferAttribute(distance, 2));
  return g;
}

// Keep a click and its label on the structure at its *displayed* pose.
// This follows the expansion term in anatomy.ts, with lobe weight zero.
export function respiratoryPose(p: T.Vector3, scale: number, diaphragm = false, underRibs = false) {
  const w = diaphragm ? smooth(1070, 1235, p.y) : 1 - smooth(1200, 1430, p.y);
  const wide = 1 + (0.014 + 0.032 * w) * scale * (1 - smooth(1370, 1450, p.y));
  p.x *= wide;
  p.z *= wide;
  p.y -= 16 * w * scale;
  if (underRibs) {
    const apex = smooth(1300, 1412, p.y),
      shrink = 0.893 - 0.062 * apex;
    p.x *= shrink;
    p.z *= shrink;
    p.z -= apex * 21 * smooth(-46, 24, p.z);
    p.z += apex * 4 * (1 - smooth(-29, 8, p.z));
  }
  return p;
}
export function respiratoryHits(ray: T.Raycaster, objects: T.Mesh[], slop = 0) {
  let nearby: T.Intersection | undefined;
  const hits = objects
    .flatMap((m) => {
      if (
        !(m.material instanceof T.ShaderMaterial) ||
        !["bronchi", "diaphragm", "airway", "lungs"].includes(m.name)
      )
        return ray.intersectObject(m);
      const scale = m.material.uniforms.breath.value;
      const wall = !!m.material.uniforms.underRibs?.value;
      if (!scale && !slop && !wall) return ray.intersectObject(m);
      const g = new T.BufferGeometry(),
        a = m.geometry.getAttribute("position"),
        xyz = new Float32Array(a.count * 3);
      const v = new T.Vector3();
      const lobe = m.name === "lungs" ? m.geometry.getAttribute("lobe") : undefined;
      let best = slop * slop,
        closest = -1;
      for (let i = 0; i < a.count; i++) {
        respiratoryPose(
          v.fromBufferAttribute(a, i),
          lobe ? scale * (1 + lobe.getX(i) * 0.054) : scale,
          m.name === "diaphragm",
          wall,
        ).toArray(xyz, i * 3);
        if (slop && m.name === "bronchi") {
          // The posed buffer stays in object space for triangle tests.
          // The fallback ray and its returned point are in world space,
          // including the torso transform during a moving stride.
          v.applyMatrix4(m.matrixWorld);
          const distance = ray.ray.distanceSqToPoint(v) / ray.ray.origin.distanceToSquared(v);
          if (distance < best) {
            best = distance;
            closest = i;
          }
        }
      }
      g.setAttribute("position", new T.BufferAttribute(xyz, 3));
      g.setIndex(m.geometry.index);
      const posed = new T.Mesh(g, m.material);
      posed.matrixWorld.copy(m.matrixWorld);
      const hits = ray.intersectObject(posed).map((h) => ({ ...h, object: m }));
      // A narrow, visible terminal can be less than a pixel wide. If the
      // exact ray misses everything, allow a small screen-space hit margin.
      if (!hits.length && closest >= 0 && g.index) {
        const entry = g.index.array.indexOf(closest);
        const point = v.fromArray(xyz, closest * 3).applyMatrix4(m.matrixWorld);
        if (entry >= 0)
          nearby = {
            distance: ray.ray.origin.distanceTo(point),
            point,
            object: m,
            faceIndex: Math.floor(entry / 3),
          };
      }
      g.dispose();
      return hits;
    })
    .sort((a, b) => a.distance - b.distance);
  return nearby && !hits.length ? [nearby] : hits;
}
