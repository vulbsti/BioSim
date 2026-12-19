import * as T from "three";
import { fourChamberNormal } from "./section";

// Representative trabeculae carneae, fitted to the *actual* ventricular
// cavity surfaces. These small ridges are absent from the smooth casts.
// Longitudinal bundles taper into the lining and give off shorter side
// branches. Keep the inflow valves and outflow tracts clear.
export function trabeculae(source: T.BufferGeometry, side: "lv" | "rv") {
  const left = side === "lv";
  const root = left ? new T.Vector3(8, -27, -18) : new T.Vector3(-20, -29, 10);
  const axis = (left ? new T.Vector3(29, -24, 32) : new T.Vector3(32, -16, 31)).normalize();
  const across = axis.clone().cross(fourChamberNormal).normalize();
  const up = across.clone().cross(axis).normalize();
  const material = new T.MeshBasicMaterial({ side: T.BackSide });
  const space = new T.Mesh(source, material),
    ray = new T.Raycaster();
  // Offset the long axis as the asymmetric apex turns toward the septum.
  function trace(z: number, a: number) {
    const center = root
      .clone()
      .addScaledVector(axis, z)
      .addScaledVector(across, left ? Math.max(0, z - 39) * 0.19 : 3 - Math.max(0, z - 30) * 0.47)
      .addScaledVector(up, left ? 0 : -Math.max(0, z - 35) * 0.49);
    const dir = across.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
    ray.set(center, dir);
    const hit = ray.intersectObject(space, false)[0];
    if (!hit || !hit.face || hit.distance < 1.4 || hit.distance > 44) return;
    return { p: hit.point, n: hit.face.normal.clone().lerp(dir, 0.23).normalize() };
  }
  const vertices: number[] = [],
    indices: number[] = [],
    joins: number[] = [];
  let seed = left ? 178 : 733;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ring = 9;
  function ridge(z0: number, z1: number, angle: number, splay: number, width: number) {
    const steps = Math.ceil(Math.hypot(z1 - z0, splay * 18) / 2.9);
    const trail: { p: T.Vector3; n: T.Vector3 }[] = [];
    const bend = random() * 6.28;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const sample = trace(
        z0 + t * (z1 - z0),
        angle + t * splay + 0.061 * Math.sin(t * 5.6 + bend) + 0.023 * Math.sin(t * 10),
      );
      if (!sample || (j > 0 && sample.p.distanceTo(trail[j - 1].p) > 7.5)) return;
      trail.push(sample);
    }
    const offset = vertices.length / 3;
    for (let j = 0; j <= steps; j++) {
      const prev = trail[Math.max(0, j - 1)],
        next = trail[Math.min(j + 1, steps)];
      const tangent = next.p.clone().sub(prev.p).normalize();
      const normal = trail[j].n.clone().multiplyScalar(0.6).add(prev.n).add(next.n).normalize();
      const transverse = tangent.clone().cross(normal).normalize();
      normal.crossVectors(transverse, tangent).normalize();
      const t = j / steps,
        wave = Math.pow(Math.sin(Math.PI * t), 0.63);
      const r = width * (0.48 + 0.65 * wave) * (0.88 + 0.115 * Math.sin(t * 14 + bend));
      const lift = (0.61 - 1.14 * wave) * width;
      for (let k = 0; k < ring; k++) {
        const a = (k * 2 * Math.PI) / ring;
        const v = trail[j].p
          .clone()
          .addScaledVector(normal, lift + r * 0.96 * Math.cos(a))
          .addScaledVector(transverse, 1.17 * r * Math.sin(a));
        vertices.push(v.x, v.y, v.z);
        joins.push(wave);
        if (j) {
          const h = offset + j * ring + k,
            b = offset + j * ring + ((k + 1) % ring);
          indices.push(h - ring, b - ring, h, b - ring, b, h);
        }
      }
    }
    const end = offset + steps * ring;
    for (let j = 1; j < ring - 1; j++) {
      indices.push(offset, offset + j + 1, offset + j, end, end + j, end + j + 1);
    }
  }
  const count = left ? 23 : 16;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.78 * random()) * 2 * Math.PI) / count;
    const z0 = 18 + random() * 19;
    const z1 = (left ? 66 : 61) - random() * 6;
    const splay = (random() - 0.5) * 1.14;
    const size = (left ? 1.19 : 1.98) * (0.8 + random() * 0.46);
    ridge(z0, z1, a, splay, size);
    for (let k = 0; k < (left ? 3 : 2); k++) {
      const t = 0.1 + 0.57 * random();
      const start = z0 + (z1 - z0) * t;
      const sign = k % 2 === 0 ? -1 : 1;
      ridge(
        start,
        Math.min(z1 + 1, start + 6 + random() * 13),
        a + t * splay,
        sign * (0.31 + 0.6 * random()),
        size * (0.46 + 0.42 * random()),
      );
    }
  }
  material.dispose();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute("kind", new T.Float32BufferAttribute(new Float32Array(vertices.length / 3), 1));
  g.setAttribute("attachment", new T.Float32BufferAttribute(joins, 1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
