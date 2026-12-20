import * as T from "three";
import { v3, smooth } from "./tissue";
import type { BodyMeshes } from "./anatomy";

// Approximate the long axis running from the ulnar head at the wrist
// to the radial head at the elbow, in the local arm coordinates (mm).
const head = (side: number) => v3(side * 5, -18, 16.7);
const line = (side: number) =>
  head(side)
    .sub(v3(side * 52, -229, -20))
    .normalize();
export function rotateRadius(lower: T.Group, side: number, rad: number) {
  const pivot = head(side);
  lower.quaternion.setFromAxisAngle(line(side), side * rad);
  lower.position.copy(pivot).applyQuaternion(lower.quaternion).multiplyScalar(-1).add(pivot);
}

// Keep the atlas membrane and the deep muscles connected while the
// radius turns under them. Estimate weights once from both bone surfaces.
export function turningTissue(body: BodyMeshes | undefined, basis: T.Matrix4, left: boolean) {
  const side = left ? -1 : 1,
    pivot = head(side),
    axis = line(side);
  const samples = (id: string) => {
    const attr = body?.structures.get(id)?.getAttribute("position");
    const points: T.Vector3[] = [];
    if (attr)
      for (let i = 0; i < attr.count; i++) points.push(v3().fromBufferAttribute(attr, i).applyMatrix4(basis));
    return (p: T.Vector3) => {
      let distance = 1e6;
      for (const q of points) distance = Math.min(distance, p.distanceToSquared(q));
      return Math.sqrt(distance);
    };
  };
  const toR = samples(left ? "FJ3277" : "FJ3349"),
    toU = samples(left ? "FJ3286" : "FJ3391");
  return (g: T.BufferGeometry, id: string) => {
    const pos = g.getAttribute("position") as T.BufferAttribute;
    const base = pos.clone(),
      weights = new Float32Array(pos.count),
      p = v3();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(base, i);
      const dr = toR(p),
        du = toU(p);
      const ratio = du / Math.max(0.01, du + dr);
      weights[i] =
        id === "pronators"
          ? smooth(-17, -116, p.y)
          : id === "supinator"
            ? smooth(8, -90, p.y) * smooth(0.14, 0.74, ratio)
            : smooth(0.12, 0.85, ratio);
    }
    return (angle: number) => {
      for (let i = 0; i < base.count; i++) {
        p.fromBufferAttribute(base, i)
          .sub(pivot)
          .applyAxisAngle(axis, angle * side * weights[i])
          .add(pivot);
        pos.setXYZ(i, p.x, p.y, p.z);
      }
      pos.needsUpdate = true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
    };
  };
}
