import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { v3 } from "./tissue";
import fold from "./lipase.json" with { type: "json" };

// A small solid silhouette of the same pair opened by Open lipase.
// The origin is the exposed serine oxygen of the crystallographic
// trace. The pair is enlarged independently of the oil interface.
export function lipasePair() {
  const positions: number[] = [],
    normals: number[] = [],
    colors: number[] = [];
  const material = new T.MeshStandardMaterial();
  const grid = new MarchingCubes(21, material, false, false, 8000);
  grid.isolation = 66;
  for (const [chain, color] of [
    [fold.enzyme, 0x63f1df],
    [fold.anchor, 0xcb8bf5],
  ] as const) {
    const tint = new T.Color(color);
    grid.reset();
    for (const part of chain)
      for (const [x, y, z] of part.trace) {
        grid.addBall(
          0.5 + (x * 0.01 - 1.42) / 11,
          0.5 + (y * 0.01) / 11,
          0.5 + (z * 0.01 + 1.1) / 11,
          98 * (0.49 / 11) ** 2,
          32,
        );
      }
    grid.update();
    const n = grid.geometry.getAttribute("normal");
    for (let i = 0; i < grid.count; i++) {
      positions.push(
        grid.positionArray[3 * i] * 5.5 + 1.42,
        grid.positionArray[3 * i + 1] * 5.5,
        grid.positionArray[3 * i + 2] * 5.5 - 1.1,
      );
      normals.push(n.getX(i), n.getY(i), n.getZ(i));
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  material.dispose();
  grid.geometry.dispose();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.normalizeNormals();
  return g;
}

// Marching cubes remeshes between frames. A vertex number or a point on
// an ideal sphere can float off the oil, especially as the drop shrinks.
// Cast out from the same lobe, in its local undeformed coordinates.
export function surfaceProbe(pool: MarchingCubes, extent: number) {
  const ray = new T.Ray(),
    a = v3(),
    b = v3(),
    c = v3(),
    hit = v3();
  return (center: T.Vector3, direction: T.Vector3, position: T.Vector3) => {
    ray.origin.copy(center).divideScalar(extent);
    ray.direction.copy(direction);
    const xyz = pool.positionArray;
    // A triangle fits in one grid cell. Only test it when its first
    // vertex is within a cell diagonal of the ray.
    const maxDist2 = 12.001 / (pool.size * pool.size);
    const ox = ray.origin.x,
      oy = ray.origin.y,
      oz = ray.origin.z;
    let near = Infinity;
    for (let i = 0; i < 3 * pool.count; i += 9) {
      const x = xyz[i] - ox,
        y = xyz[i + 1] - oy,
        z = xyz[i + 2] - oz;
      const t = x * direction.x + y * direction.y + z * direction.z;
      if (t < -Math.sqrt(maxDist2) || x * x + y * y + z * z - t * t > maxDist2) continue;
      a.fromArray(xyz, i);
      b.fromArray(xyz, i + 3);
      c.fromArray(xyz, i + 6);
      if (!ray.intersectTriangle(a, b, c, false, hit)) continue;
      const d = ray.origin.distanceToSquared(hit);
      if (d < near) {
        near = d;
        position.copy(hit);
      }
    }
    if (!Number.isFinite(near)) return false;
    position.multiply(pool.scale).add(pool.position);
    return true;
  };
}
