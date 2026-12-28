import * as T from "three";
import { diorama, sheet, tissue, pi, smooth, sin, cos, sat } from "./tissue";
import { bladderJoin, tubeBand, type UreterSide } from "./urinaryTransit";
import { fluidPaint } from "./ureter";

// Keep the two branching ends from the atlas. Between them sample the
// reference radii along the same path that carries the moving camera.
export function ureterProfile(g: T.BufferGeometry, side: UreterSide) {
  const path = g.userData.tubes[side] as T.CatmullRomCurve3;
  const ring = g.getAttribute("ring"),
    p = g.getAttribute("position");
  const n = 72,
    sum = new Float32Array(n + 1),
    count = new Uint32Array(n + 1);
  for (let i = 0; i < p.count; i++) {
    if (p.getX(i) > 0 !== (side === "left") || ring.getW(i) < 0) continue;
    const k = Math.round(ring.getW(i) * n);
    sum[k] += Math.hypot(ring.getX(i), ring.getY(i), ring.getZ(i));
    count[k]++;
  }
  const radius = sum.map((_, i) => {
    let weight = 0,
      total = 0;
    for (let j = Math.max(0, i - 2); j <= Math.min(n, i + 2); j++) {
      const f = 3 - Math.abs(i - j);
      total += f * sum[j];
      weight += f * count[j];
    }
    return total / weight;
  });
  return (t: number) => {
    const j = Math.min(n - 1, Math.floor(t * n));
    return { t, center: path.getPointAt(t), r: T.MathUtils.lerp(radius[j], radius[j + 1], t * n - j) };
  };
}

export function livingUreter(g: T.BufferGeometry) {
  const scene = diorama();
  const n = 238,
    m = 52;
  const coat = sheet(n, m),
    lining = sheet(n, m),
    fluid = sheet(n, m);
  const sides = [sheet(n, 10), sheet(n, 10)];
  const muscle = tissue(0xffca94, "muscle", 0.28, 1.33, 0.053);
  muscle.emissive.set(0x411a05);
  muscle.emissiveIntensity = 0.8;
  const inner = tissue(0xf7a480, "mucosa", 0.24, 2.4, 0.084);
  const cut = tissue(0xe58c6b, "edge", 0.39, 2.35, 0.055);
  scene.add("muscle", new T.Mesh(coat.g, muscle));
  scene.add("lining", new T.Mesh(lining.g, inner));
  const water = scene.add("urine", new T.Mesh(fluid.g, fluidPaint()));
  for (const s of sides) scene.add("muscle", new T.Mesh(s.g, cut));
  function profile(side: UreterSide) {
    const sample = ureterProfile(g, side);
    return Array.from({ length: n + 1 }, (_, i) => ({
      ...sample(0.008 + (0.984 * i) / n),
      p: new T.Vector3(),
    }));
  }
  const paths = { left: profile("left"), right: profile("right") };
  const tangent = new T.Vector3(),
    across = new T.Vector3(),
    up = new T.Vector3();
  const dir = new T.Vector3();
  let last = "";
  function update(side: UreterSide, at: number, amount: number, stored: number, cut: number) {
    const key = [side, at, amount, stored, cut].join("/");
    if (key === last) return;
    last = key;
    const rows = paths[side],
      join = bladderJoin(side, 0.7 + Math.min(1.1, Math.cbrt(stored / 600)));
    for (const { center, t, p } of rows) p.copy(center).addScaledVector(join, smooth(0.84, 1, t));
    water.visible = amount > 0;
    const face = pi / 2 + (side === "left" ? -0.43 : 0.43);
    for (let i = 0; i <= n; i++) {
      const { t, p, r } = rows[i];
      tangent.subVectors(rows[Math.min(n, i + 1)].p, rows[Math.max(i - 1, 0)].p).normalize();
      across.set(1, 0, 0).addScaledVector(tangent, -tangent.x).normalize();
      up.crossVectors(tangent, across);
      const open = cut * smooth(0.02, 0.068, t) * (1 - smooth(0.934, 0.978, t));
      const gap = pi * 0.55 * open;
      const { pocket, extra, press } = tubeBand(t, at, sat(amount / 12));
      const radius = r * (1 + extra);
      const stretch = smooth(0.015, 0.98, pocket);
      const cap = smooth(0.001, 0.2, pocket);
      const u = t * 216;
      function put(grid: typeof coat, k: number, h: number) {
        grid.points.setXYZ(k, p.x + h * dir.x, p.y + h * dir.y, p.z + h * dir.z);
      }
      for (let j = 0; j <= m; j++) {
        const k = i * (m + 1) + j,
          a = face + gap + (2 * (pi - gap) * j) / m;
        dir.copy(across).multiplyScalar(cos(a)).addScaledVector(up, sin(a));
        const fold =
          0.62 * cos(5 * a + 0.74 * sin(0.21 * u)) +
          0.28 * cos(7 * a + 0.13 * u) +
          0.14 * cos(10 * a + 0.11 * u);
        const outer = radius * (1 + 0.009 * cos(a * 11 + 0.89 * u));
        const inner =
          radius * (0.33 + 0.46 * stretch - 0.158 * press + (0.17 - 0.12 * stretch - 0.09 * press) * fold);
        put(coat, k, outer);
        put(lining, k, inner);
        const vein = 1 - smooth(0.053, 0.18, Math.abs(sin(2 * a + 0.093 * u + 0.22 * cos(0.63 * u))));
        const shine = 1.08 + 0.083 * cos(0.89 * u + 7 * a) + 0.038 * sin(0.46 * u + 3 * a);
        coat.color.setXYZ(
          k,
          shine * (1.12 + 0.86 * pocket - 0.22 * vein),
          shine * (1.21 + 0.27 * pocket - 0.74 * vein),
          shine * (1.06 - 0.64 * pocket - 0.36 * vein),
        );
        const tint = (0.79 + 0.28 * fold + 0.09 * cos(2.3 * u + 3 * a)) * (1 - 0.36 * press);
        lining.color.setXYZ(k, 1.19 * tint, 1.06 * tint, 0.99 * tint);
        if (j === 0 || j === m) {
          const edge = sides[+(j === m)];
          for (let h = 0; h <= 10; h++) {
            const f = h / 10,
              id = i * 11 + h;
            put(edge, id, inner + (outer - inner) * f);
            const pale = 1 - smooth(0.1, 0.24, f) + 0.56 * smooth(0.8, 0.98, f);
            const fibres = 0.93 + 0.14 * cos(17 * f + 0.7 * u) + 0.11 * cos(1.57 * u);
            edge.color.setXYZ(id, 1.18 * fibres, (0.64 + 1.7 * pale) * fibres, (0.62 + 1.42 * pale) * fibres);
          }
        }
        // A rounded free surface follows the relaxed lining. Keep
        // the pocket inside even where a fold projects into the lumen.
        const angle = face + (2 * pi * j) / m;
        dir.copy(across).multiplyScalar(cos(angle)).addScaledVector(up, sin(angle));
        const fluidRadius = radius * (0.118 + 0.532 * stretch + 0.009 * sin(8 * angle + 1.62 * u - 21 * at));
        put(fluid, k, cap * fluidRadius);
      }
    }
    for (const s of [coat, lining, fluid, ...sides]) s.finish();
  }
  return { ...scene, update };
}
