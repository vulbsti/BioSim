import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, pi, sin, cos } from "./tissue";

// Low detail for the surrounding pool. Only the tracked glucose
// uses the complete set of non-hydrogen atoms in the close view.
export function solute(amino: boolean) {
  const components: T.BufferGeometry[] = [];
  if (!amino) {
    const points = Array.from({ length: 6 }, (_, i) =>
      v3(0.84 * cos((i * pi) / 3), 0.84 * sin((i * pi) / 3), i % 2 ? 0.094 : -0.094),
    );
    for (const [i, p] of points.entries()) {
      const next = points[(i + 1) % points.length];
      components.push(new T.TubeGeometry(new T.LineCurve3(p, next), 1, 0.159, 10, false));
      components.push(new T.IcosahedronGeometry(i === 1 ? 0.289 : 0.206, 1).translate(p.x, p.y, p.z));
    }
    components.push(new T.CapsuleGeometry(0.125, 0.43, 4, 8).rotateZ(0.72).translate(-0.65, 1.01, -0.05));
  } else {
    for (const [x, y, z, r] of [
      [-0.52, 0.29, -0.13, 0.52],
      [0.15, 0.015, 0.02, 0.56],
      [0.56, -0.59, 0.21, 0.39],
      [0.91, 0.32, -0.17, 0.38],
      [-0.12, -0.44, -0.19, 0.27],
    ])
      components.push(new T.IcosahedronGeometry(r, 2).translate(x, y, z));
  }
  const geometries = components.map((g) => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(geometries);
  for (const g of new Set([...geometries, ...components])) g.dispose();
  return merged;
}

// Treat a tap through the ring as a tap on the molecule. Report the
// real depth to the picker so nearer tissue can still intercept it.
export function includeRingCenter(mesh: T.Mesh) {
  const center = new T.Sphere();
  const point = v3();
  const surface = mesh.raycast;
  mesh.raycast = function (ray, hits) {
    const before = hits.length;
    surface.call(this, ray, hits);
    if (before !== hits.length) return;
    const site = this.geometry.userData.ringCenter;
    if (site) center.center.fromArray(site).applyMatrix4(this.matrixWorld);
    else center.center.setFromMatrixPosition(this.matrixWorld);
    center.radius = (site ? 0.32 : 0.44) * this.matrixWorld.getMaxScaleOnAxis();
    if (!ray.ray.intersectSphere(center, point)) return;
    const distance = ray.ray.origin.distanceTo(point);
    if (distance >= ray.near && distance <= ray.far)
      hits.push({ point: point.clone(), distance, object: this });
  };
}
