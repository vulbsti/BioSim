import * as T from "three";
import { v3, smooth } from "./tissue";
import { scatter, type Section, spot } from "./cells";
import { place } from "./lipidPatch";
import type { Membrane } from "./recruitment";

// A coarse clathrin basket. Each triangle meets three neighbours, so
// joining their centres gives a cage made of hexagons and pentagons.
function basket() {
  const sphere = new T.IcosahedronGeometry(1, 2),
    pos = sphere.getAttribute("position");
  const corners = new Map<string, number>();
  const points: { u: number; angle: number; p: T.Vector3; growth: number }[] = [];
  const sides = new Map<string, number>(),
    edges: [number, number][] = [];
  const pt = v3(),
    mid = v3();
  for (let i = 0; i < pos.count; i += 3) {
    const triangle: number[] = [];
    mid.setScalar(0);
    for (let j = 0; j < 3; j++) {
      pt.fromBufferAttribute(pos, i + j);
      const key = pt
        .toArray()
        .map((k) => Math.round(10000 * k))
        .join(",");
      if (!corners.has(key)) corners.set(key, corners.size);
      triangle.push(corners.get(key)!);
      mid.add(pt);
    }
    mid.normalize();
    const u = Math.sqrt(0.5 * (1 + mid.y));
    // Open near the cut face, with room around the cytosolic tails
    // and the neck of the bud.
    if (mid.z > 0.19 || u > 0.97 || u < 0.15) continue;
    const id = points.length;
    points.push({ u, angle: Math.atan2(mid.x, -mid.z), p: v3(), growth: 0 });
    for (let j = 0; j < 3; j++) {
      const a = triangle[j],
        b = triangle[(j + 1) % 3];
      const key = a < b ? a + "/" + b : b + "/" + a;
      const neighbour = sides.get(key);
      if (neighbour === undefined) sides.set(key, id);
      else edges.push([neighbour, id]);
    }
  }
  sphere.dispose();
  return { points, edges };
}
export function coat(scene: Section) {
  const { points, edges } = basket();
  const joints = scatter(scene, "coat", new T.IcosahedronGeometry(1, 1), spot(0xffc762, 0.34), points.length);
  const ribs = scatter(
    scene,
    "coat",
    new T.CylinderGeometry(0.27, 0.27, 1, 8),
    spot(0xed8e36, 0.28),
    edges.length,
  ).mesh;
  const o = new T.Object3D(),
    n = v3(),
    up = v3(0, 1, 0);
  return (m: Membrane, coverage: number) => {
    for (const node of points) {
      const h = (node.growth = smooth(node.u - 0.15, node.u, coverage));
      if (h <= 0.001) continue;
      place(m.cap(node.u), node.angle, -3.65 - (1 - h) * 1.55, node.p, n);
      const { x, y, z } = node.p;
      joints.put(x, y, z, h * 0.68);
    }
    joints.end();
    ribs.count = 0;
    for (const [i, j] of edges) {
      const a = points[i],
        b = points[j],
        w = Math.min(a.growth, b.growth);
      if (w <= 0.001) continue;
      n.subVectors(a.p, b.p);
      o.position.lerpVectors(a.p, b.p, 0.5);
      o.scale.set(w, n.length(), w);
      o.quaternion.setFromUnitVectors(up, n.normalize());
      o.updateMatrix();
      ribs.setMatrixAt(ribs.count++, o.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
    ribs.boundingSphere = null;
  };
}
