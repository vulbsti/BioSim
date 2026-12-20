import * as T from "three";
import { v3 } from "./tissue";
import { prepareTouch } from "./touchPath";
import { legPart, legTimes } from "./plantarSignal";
import { wires } from "./nerveStudy";

type Network = Record<string, number[][]>;
let tracks: Network | undefined;
export const nervesReady = () => !!tracks;
export async function prepareNerves() {
  if (tracks) return;
  const [paths] = await Promise.all([import("./nerveTracks.json"), prepareTouch()]);
  tracks = paths.default;
}
const coord = (p: number[], i: number) => v3(p[i] / 10, p[i + 1] / 10, p[i + 2] / 10);
// Source endpoints at the top of the sciatic and along the nerve roots.
// A small unmodeled join between the two is filled only in the illustration.
export function plantarRoot(sign: number) {
  const paths = tracks!["cauda-equina"];
  const offset = sign === 1 ? 9 : 0;
  const sciatic = tracks![(sign === 1 ? "left" : "right") + "-sciatic-nerve"][0];
  const exit = coord(paths[offset + 2], 10);
  const roots = [5, 4, 3, 2, 1, 0].map((i) => coord(paths[offset], i * 10));
  return [coord(sciatic, 0), exit, ...roots];
}
const settings: Record<string, number[]> = {
  "nerve-body": [0, 858, 0, 1850, 830, 0.11, 0.015, 1],
  "nerve-sole": [101, 25, 36, 238, 279, -0.115, -0.984, 0.142],
  "nerve-calf": [86, 294, -25, 619, 302, 0.42, 0.02, -0.9],
  "nerve-hip": [62, 866, -44, 507, 440, -0.24, 0.08, -1],
  "nerve-chest": [0, 1245, -36, 508, 577, 0.4, 0.06, -1],
  "nerve-hand": [276, 812, 42, 226, 180, 0.29, 0.05, 1],
  "nerve-roots": [0, 1052, -39, 267, 192, 0.19, 0.12, -1],
  "nerve-cross": [-0.7, 1565, -32, 71, 88, -0.056, 0.11, 1],
  "nerve-cortex": [-0.7, 1653, -42, 152, 214, -0.16, 0.42, -0.92],
  "nerve-head": [0, 1553, -6, 393, 342, 0.65, 0.04, 1],
};
export const nerveZones = Object.keys(settings);
const zoomId = (zone: string) => (zone.startsWith("nerve-on-") ? zone.slice(9) : "");
export const validZone = (zone = "") =>
  Object.hasOwn(settings, zone) ||
  Object.hasOwn(wires, zoomId(zone)) ||
  ["cord", "brain", "crossing", "relay", "cortex"].includes(zoomId(zone))
    ? zone
    : "nerve-body";
export function frameNerves(zone: string, side: string) {
  const sign = side === "right" ? -1 : 1;
  const name = zoomId(zone);
  const info = settings[zone] ?? settings["nerve-body"];
  if (name === "crossing") return frameNerves("nerve-cross", side);
  if (name === "relay") return { center: v3(-0.7, 1631, -22), h: 72, w: 109, dir: v3(-0.16, 0.27, -1) };
  if (name === "cortex") return frameNerves("nerve-cortex", side);
  if (name === "cord") return { center: v3(0, 1330, -48), h: 520, w: 239, dir: v3(0.25, 0.11, -1) };
  if (name === "brain") return { center: v3(0, 1640, -23), h: 208, w: 256, dir: v3(-0.56, 0.21, 1) };
  const curves = tracks?.[name];
  if (curves) {
    const bounds = new T.Box3();
    for (const path of curves) for (let i = 0; i < path.length; i += 10) bounds.expandByPoint(coord(path, i));
    const size = bounds.getSize(v3());
    const group = wires[name].group;
    const dir = name.includes("plantar")
      ? v3(0.15, -0.94, 0.35)
      : group === "head"
        ? v3(wires[name].side === "right" ? -0.84 : 0.84, 0.176, 0.52)
        : group === "leg" || group === "trunk"
          ? v3(-0.22, 0.18, -1)
          : v3(0.18, 0.14, 1);
    const extent = Math.max(55, size.length() * 1.24 + 18);
    return { center: bounds.getCenter(v3()), h: extent, w: extent * 0.94, dir };
  }
  const mirror = ["nerve-sole", "nerve-calf", "nerve-hip", "nerve-hand"].includes(zone) ? sign : 1;
  return {
    center: v3(info[0] * mirror, info[1], info[2]),
    h: info[3],
    w: info[4],
    dir: v3(info[5] * mirror, info[6], info[7]),
  };
}

// Use a parallel-transported frame through the original cubic path. One
// indexed mesh per selectable part, even for a fan of dozens of branches.
type Strand = { pts: T.Vector3[]; radius: number[] };
const around = 9;
export function nerveGeometry(id: string, curves = tracks![id]) {
  const data: number[] = [],
    surface: number[] = [],
    cells: number[] = [],
    arrival: number[] = [];
  const paths: Strand[] = [];
  const part = legPart(id);
  for (const [branch, curve] of curves.entries()) {
    const pts: T.Vector3[] = [],
      radius: number[] = [],
      distance: number[] = [];
    let length = 0;
    for (let i = 0; i < curve.length - 10; i += 10) {
      const path = new T.CubicBezierCurve3(
        coord(curve, i),
        coord(curve, i + 6),
        coord(curve, i + 13),
        coord(curve, i + 10),
      );
      const span = path.v0.distanceTo(path.v1) + path.v1.distanceTo(path.v2) + path.v2.distanceTo(path.v3);
      const n = Math.min(85, Math.max(3, Math.ceil(span / 4)));
      for (let j = i ? 1 : 0; j <= n; j++) {
        const u = j / n;
        const p = path.getPoint(u);
        const d = pts.length ? p.distanceTo(pts[pts.length - 1]) : 0;
        if (pts.length && d < 0.002) continue;
        pts.push(p);
        radius.push(Math.max(0.115, (curve[i + 9] * (1 - u) + curve[i + 19] * u) / 100));
        distance.push((length += d));
      }
    }
    if (pts.length < 2) continue;
    paths.push({ pts, radius });
    const radial = v3(),
      normal = v3(),
      binormal = v3(),
      axis = v3(),
      prior = v3();
    const turn = new T.Quaternion();
    for (let j = 0; j < pts.length; j++) {
      axis.subVectors(pts[Math.min(j + 1, pts.length - 1)], pts[Math.max(j - 1, 0)]).normalize();
      if (!axis.lengthSq()) axis.copy(prior);
      if (!j) normal.crossVectors(axis, Math.abs(axis.z) < 0.9 ? v3(0, 0, 1) : v3(1, 0, 0)).normalize();
      else normal.applyQuaternion(turn.setFromUnitVectors(prior, axis));
      binormal.crossVectors(axis, normal).normalize();
      prior.copy(axis);
      const start = data.length / 3;
      const at =
        part >= 0 && !branch
          ? T.MathUtils.lerp(legTimes[part + 1], legTimes[part], distance[j] / length)
          : -1;
      for (let k = 0; k < around; k++) {
        const a = (k * 2 * Math.PI) / around;
        radial.copy(normal).multiplyScalar(Math.cos(a)).addScaledVector(binormal, Math.sin(a));
        surface.push(radial.x, radial.y, radial.z);
        radial.multiplyScalar(radius[j]).add(pts[j]);
        data.push(radial.x, radial.y, radial.z);
        arrival.push(at);
        if (!j) continue;
        const p = start + k,
          q = start + ((k + 1) % around);
        cells.push(p - around, q - around, p, p, q - around, q);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(surface, 3));
  g.setAttribute("arrival", new T.Float32BufferAttribute(arrival, 1));
  g.setIndex(cells);
  g.userData.strands = paths;
  g.computeBoundingSphere();
  return g;
}

// The stroke grows in the vertex shader. Use its displayed width and
// the distance to the continuous centreline, including between samples.
// All atlas nerve paths are in the scene's untransformed millimetres.
export function closestNerve(
  ray: T.Raycaster,
  meshes: readonly T.Mesh<T.BufferGeometry, T.ShaderMaterial>[],
  sole: number,
) {
  const point = v3(),
    eye = v3();
  let best = Infinity,
    front = Infinity,
    key: string | undefined;
  for (const mesh of meshes) {
    if (!mesh.visible) continue;
    const paths: Strand[] | undefined = mesh.geometry.userData.strands;
    if (!paths) continue;
    const scale = mesh.material.uniforms.enlarge.value;
    for (const { pts, radius } of paths)
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1],
          b = pts[i];
        const dist = Math.sqrt(ray.ray.distanceSqToSegment(a, b, undefined, point));
        if (sole && (point.y >= 136 || point.x * sole <= 16)) continue;
        const depth = ray.camera
          ? -eye.copy(point).applyMatrix4(ray.camera.matrixWorldInverse).z
          : ray.ray.origin.distanceTo(point);
        if (depth <= 0) continue;
        const r = radius[i - 1] + (radius[i] - radius[i - 1]) * (point.distanceTo(a) / b.distanceTo(a));
        const edge = Math.max(0, dist - r - Math.min(3.8, depth * 0.00115) * scale) / depth;
        if (edge > 0.005 || edge > best || (edge === best && depth >= front)) continue;
        best = edge;
        front = depth;
        key = mesh.name;
      }
  }
  return key;
}
