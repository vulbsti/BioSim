import * as T from "three";
import type { Section } from "./cells";
import { noise, sin, cos, pi, v3, sat, smooth } from "./tissue";
import type { gastricState } from "./gastric";
import type { mealSurface } from "./stomachCavity";

type Load = ReturnType<typeof gastricState>;

// One possible appearance of a partly separated fat phase. The amount
// in the stomach controls visibility, not a measured distribution of oil.
// A single orbit follows each large lens and its smaller neighbors.
const patches = [
  [0.248, 0.483, 1],
  [0.435, 0.357, 0.84],
  [0.34, 0.647, 0.87],
  [0.64, 0.568, 1.12],
  [0.545, 0.768, 0.61],
  [0.718, 0.308, 0.72],
  [0.197, 0.262, 0.63],
  [0.46, 0.209, 0.81],
  [0.806, 0.682, 0.77],
  [0.597, 0.405, 0.5],
  [0.29, 0.771, 0.48],
];
const satellites = 7;
export function surfaceOil(s: Section, food: ReturnType<typeof mealSurface>) {
  // Use polar discs with a lip. Re-sample the moving sheet at every
  // vertex, including the far edge of a large lens crossing a ripple.
  const xy: number[] = [],
    shades: number[] = [],
    faces: number[] = [];
  const drops = Array.from({ length: patches.length * satellites }, (_, id) => {
    const group = Math.floor(id / satellites),
      k = id % satellites;
    const first = xy.length / 2,
      rings = k ? 4 : 9,
      n = k ? 13 : 34;
    const start = noise(147 + id * 3) * pi * 2;
    const radius = k === 0 ? 1 : 0.097 + 0.258 * noise(id + 56);
    const bearing = (2 * pi * k) / (satellites - 1) + noise(group + 18) * 1.74 + 0.31 * cos(4 * id);
    const dist = k === 0 ? 0 : 1.38 + 0.96 * noise(8 * id + 108);
    const rim = new T.Color(0xa54b13),
      core = new T.Color(0xffb333),
      foam = new T.Color(0xffe194);
    for (let i = 0; i <= rings; i++) {
      const r = i / rings;
      const shade = core
        .clone()
        .lerp(foam, 0.45 * smooth(0.6, 0.89, r))
        .lerp(rim, smooth(0.88, 1, r));
      for (let j = 0; j < n; j++) {
        const a = (j * 2 * pi) / n;
        xy.push(r, a);
        const w = 0.92 + 0.075 * sin(start + a * 2 + r);
        shades.push(w * shade.r, w * shade.g, w * shade.b);
        if (i > 0) {
          const p = first + i * n + j,
            q = first + i * n + ((j + 1) % n);
          faces.push(p - n, p, q, q, q - n, p - n);
        }
      }
    }
    return { first, end: xy.length / 2, start, group, radius, bearing, dist };
  });
  const paint = new T.MeshPhysicalMaterial({
    roughness: 0.21,
    emissive: 0x421700,
    emissiveIntensity: 0.42,
    side: T.DoubleSide,
    vertexColors: true,
    clearcoat: 0.53,
    clearcoatRoughness: 0.16,
  });
  const g = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array((xy.length / 2) * 3), 3).setUsage(
    T.DynamicDrawUsage,
  );
  g.setIndex(faces);
  g.setAttribute("position", positions);
  g.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
  const mesh = s.add("meal-oil", new T.Mesh(g, paint));
  mesh.visible = false;
  const P = v3();
  function draw(load: Load, inside: boolean, phase: number) {
    mesh.visible = inside && load.amountVisible && !load.water && load.fat > 0.01;
    if (!mesh.visible) return;
    const fullness = smooth(0.01, 3.2, load.fat) * (0.68 + 0.32 * sat((5.5 * load.fat) / load.amount));
    const q = phase * 2 * pi;
    for (const d of drops) {
      const [x, y, extent] = patches[d.group];
      const turn = q + d.group * 2.61;
      const w = extent * (1 - 0.2 * load.broken) * fullness;
      const drift = d.bearing + 0.26 * sin(turn) + 0.14 * cos(q * 2 + d.start);
      const u = x + 0.042 * sin(turn) + 0.019 * sin(q * 2 - y * 6) + 0.049 * d.dist * w * cos(drift);
      const v = y + 0.035 * cos(turn + 1) + 0.021 * sin(q * 2 + x * 5) + 0.051 * d.dist * w * sin(drift);
      const reach = w * d.radius;
      const shear = 0.29 * sin(turn - 1.2);
      for (let k = d.first; k < d.end; k++) {
        const r = xy[2 * k],
          a = xy[2 * k + 1];
        const angle = a + 0.24 * sin(turn);
        const edge =
          r *
          reach *
          (1 +
            0.105 * sin(angle * 3 + turn) +
            0.085 * sin(2 * angle - 2 * q + d.start) +
            0.037 * cos(6 * angle + turn));
        const dx = edge * (cos(angle) + shear * sin(angle));
        const dz = edge * sin(angle);
        food.sample(u + 0.048 * dx, v + 0.056 * dz, P);
        const h = 0.041 + reach * (0.48 * Math.sqrt(1 - r * r) + 0.055 * sin(pi * r));
        positions.setXYZ(k, P.x, P.y + h, P.z);
      }
    }
    positions.needsUpdate = true;
    g.computeVertexNormals();
    g.boundingSphere = null;
  }
  return { draw, paint };
}
