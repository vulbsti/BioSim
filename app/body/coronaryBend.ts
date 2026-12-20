import * as T from "three";
import type { VesselGraph } from "../physical/vessel-flow";
import { supplyMap, supplyPoints } from "./coronarySurface";

// Keep the exact branch and distance used by the exterior leader. Rotate
// the short curved reach into a lengthwise view, with the origin on the
// left. The graph supplies the curve and a local scale, not the lumen or
// microscopic contours. These are enlarged representative layers.
export function coronaryBend(graph: VesselGraph, id: string) {
  const branch = supplyMap.find((s) => s.id === id);
  if (!branch) return;
  const { path, radii } = supplyPoints(graph, branch);
  if (path.length < 3) return;
  const cumulative = [0];
  for (let i = 1; i < path.length; i++) cumulative.push(cumulative[i - 1] + path[i].distanceTo(path[i - 1]));
  const total = cumulative[path.length - 1],
    station = total * branch.at;
  const radius = radii[cumulative.findIndex((l) => l >= station)];
  if (!radius || !(total > 0)) return;
  const span = Math.min(total, radius * 10.6);
  const a = Math.max(0, Math.min(station - span / 2, total - span));
  const scale = 104 / span;
  const origin = new T.CatmullRomCurve3(path);
  origin.arcLengthDivisions = 600;
  const actual = (t: number) => origin.getPointAt((a + span * t) / total);
  const head = actual(0),
    tail = actual(1),
    center = head.clone().lerp(tail, 0.5);
  const x = tail.clone().sub(head).normalize();
  const project = (t: number) => {
    const p = actual(t).sub(center);
    return p.addScaledVector(x, -x.dot(p));
  };
  let bulge = project(0.5);
  for (let i = 1; i < 11; i++) {
    const p = project(i / 11);
    if (p.lengthSq() > bulge.lengthSq()) bulge = p;
  }
  if (bulge.lengthSq() < 0.0001)
    bulge = new T.Vector3().crossVectors(
      x,
      Math.abs(x.y) < 0.8 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0),
    );
  const z = new T.Vector3().crossVectors(x, bulge).normalize();
  const y = new T.Vector3().crossVectors(z, x).normalize();
  const curve = Array.from({ length: 101 }, (_, i) => {
    const p = actual(i / 100).sub(center);
    return new T.Vector3(x.dot(p), y.dot(p) - bulge.length() * 0.5, z.dot(p)).multiplyScalar(scale);
  });
  const line = new T.CatmullRomCurve3(curve);
  const sample = Array.from({ length: 129 }, (_, i) => {
    const u = i / 128,
      t = line.getTangentAt(u);
    const up = new T.Vector3().crossVectors(new T.Vector3(0, 0, 1), t).normalize();
    const front = new T.Vector3().crossVectors(t, up);
    return { p: line.getPointAt(u), up, front };
  });
  // Interpolate the frame for moving cells as well as for the wall.
  const at = (u: number) => {
    const v = T.MathUtils.clamp(u, 0, 1) * 128,
      i = Math.min(127, Math.floor(v)),
      j = v - i;
    const a = sample[i],
      b = sample[i + 1];
    return {
      p: a.p.clone().lerp(b.p, j),
      up: a.up.clone().lerp(b.up, j).normalize(),
      front: a.front.clone().lerp(b.front, j).normalize(),
    };
  };
  return {
    id,
    at,
    curve,
    station: (station - a) / span,
    span,
    radius: Math.min(15, radius * scale),
    right: id === "right-coronary",
  };
}
export type Bend = NonNullable<ReturnType<typeof coronaryBend>>;
