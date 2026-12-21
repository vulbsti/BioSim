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
    joins: number[] = [],
    exposure: number[] = [];
  let seed = left ? 178 : 733;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ring = 16;
  function ridge(z0: number, z1: number, angle: number, splay: number, width: number) {
    const stations = Math.ceil(Math.hypot(z1 - z0, splay * 18) / 2.1);
    const trail: { p: T.Vector3; n: T.Vector3 }[] = [];
    const bend = random() * 6.28;
    for (let j = 0; j <= stations; j++) {
      const t = j / stations;
      const sample = trace(
        z0 + t * (z1 - z0),
        angle + t * splay + 0.061 * Math.sin(t * 5.6 + bend) + 0.023 * Math.sin(t * 10),
      );
      if (!sample || (j > 0 && sample.p.distanceTo(trail[j - 1].p) > 7.5)) return;
      trail.push(sample);
    }
    // Interpolate the sparse casts. Broad, flattened feet return into
    // the wall at each end. Roll the intervening crest along its length.
    const path = new T.CatmullRomCurve3(trail.map((p) => p.p)),
      steps = stations * 2;
    const offset = vertices.length / 3;
    const v = new T.Vector3();
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const point = path.getPoint(t),
        tangent = path.getTangent(t);
      const s = Math.min(stations - 1, Math.floor(t * stations));
      const normal = trail[s].n
        .clone()
        .lerp(trail[s + 1].n, t * stations - s)
        .normalize();
      const transverse = tangent.clone().cross(normal).normalize();
      normal.crossVectors(transverse, tangent).normalize();
      const wave = Math.pow(Math.sin(Math.PI * t), 0.56);
      const roll = bend + 1.5 * t + 0.27 * Math.sin(7 * t + bend);
      const r =
        width *
        (0.67 + 0.36 * wave) *
        (0.96 + 0.09 * Math.sin(14 * t + bend) + 0.041 * Math.cos(27 * t - roll));
      const lift = width * (1.33 - 1.24 * wave);
      for (let k = 0; k < ring; k++) {
        const a = (2 * Math.PI * k) / ring;
        const flank = Math.sin(a),
          reach = -Math.cos(a);
        const twist = 1 + 0.063 * Math.sin(3 * a + roll) + 0.049 * Math.cos(4 * a + roll);
        const h = reach * r * twist * (0.58 + 0.43 * wave);
        v.copy(point)
          .addScaledVector(normal, lift - h)
          .addScaledVector(
            transverse,
            flank * r * twist * (1.73 - 0.71 * reach + 0.23 * (1 - wave)) + 0.066 * width * Math.sin(roll),
          );
        vertices.push(v.x, v.y, v.z);
        joins.push(wave);
        // A wet crest catches light. Where neighbouring bundles meet
        // the wall, reduce the light reflected back into the cavity.
        exposure.push(T.MathUtils.smoothstep(h - lift, -0.37 * width, 0.82 * width));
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
  const count = left ? 28 : 23;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.78 * random()) * 2 * Math.PI) / count;
    const z0 = 18 + random() * 19;
    const z1 = (left ? 69 : 62) - random() * 5;
    const splay = (random() - 0.5) * 1.14;
    const size = (left ? 1.17 : 1.86) * (0.82 + random() * 0.43);
    ridge(z0, z1, a, splay, size);
    for (let k = 0; k < (left ? 4 : 3); k++) {
      const t = 0.17 + 0.58 * random();
      const start = z0 + (z1 - z0) * t;
      const sign = k % 2 === 0 ? -1 : 1;
      ridge(
        start,
        Math.min(z1 + 1, start + 6 + random() * 13),
        a + t * splay,
        sign * ((left ? 0.41 : 0.29) + 0.6 * random()),
        size * (0.46 + 0.42 * random()),
      );
    }
  }
  material.dispose();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute("kind", new T.Float32BufferAttribute(new Float32Array(vertices.length / 3), 1));
  g.setAttribute("attachment", new T.Float32BufferAttribute(joins, 1));
  g.setAttribute("exposure", new T.Float32BufferAttribute(exposure, 1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
