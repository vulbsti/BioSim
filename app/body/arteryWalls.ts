import { coronarySleeve } from "./coronaryRoot";
import * as T from "three";
import { sheet, tissue, v3, pi, smooth } from "./tissue";
import type { Section } from "./cells";
import { archLength, ports, station, atRadius, spiral, halfAngle, daughter, lip } from "./archPath";

type Paint = T.MeshStandardMaterial;
type Point = (i: number, j: number, opening: number, stretch: number) => T.Vector3;
export type WallPanel = (
  name: string,
  n: number,
  m: number,
  color: number,
  layer: "vessel" | "edge" | "muscle",
  point: Point,
  edge?: boolean,
) => T.BufferAttribute;
type Panel = { mesh: T.Mesh<T.BufferGeometry, Paint>; refresh: (open: number, pulse: number) => void };
const thickness = 1.68;
const TAU = 2 * pi;

// Keep the cut edge, lining and outer coat together. Rebuild the two
// rest shapes only when the slider changes. Pressure interpolates the
// corresponding vertices, so the raycaster sees the moving surface.
export function arteryWalls(d: Section) {
  const surfaces: Panel[] = [];
  function panel(
    name: string,
    n: number,
    m: number,
    color: number,
    layer: "vessel" | "edge" | "muscle",
    point: Point,
    edge = false,
  ) {
    const g = sheet(n, m),
      base = new Float32Array(g.points.array.length),
      widen = base.slice();
    const paint = tissue(
      color,
      layer,
      layer === "vessel" ? 0.32 : 0.47,
      0.92,
      layer === "edge" ? 0.08 : 0.105,
    );
    if (layer === "vessel") {
      paint.vertexColors = true;
      paint.roughness = 0.43;
      const prepare = paint.onBeforeCompile;
      paint.customProgramCacheKey = () => "arterial lining";
      paint.onBeforeCompile = (shader, renderer) => {
        prepare.call(paint, shader, renderer);
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
         float stripe=tissueField(vec3(posLocal.xy*.83,posLocal.z*.145)+medium*.6);
         float fold=smoothstep(.56,.91,stripe);
         diffuseColor.rgb*=.82+.43*stripe+.36*fold;
         diffuseColor.rgb+=vec3(.09,.042,.029)*smoothstep(.65,.94,pores);
         #include <roughnessmap_fragment>`,
        );
      };
    }
    const mesh = d.add(name, new T.Mesh(g.g, paint));
    let cut = -1,
      last = -1;
    const refresh = (opening: number, pulse: number) => {
      if (edge) mesh.visible = opening > 0.001;
      const next = opening;
      if (next !== cut && (cut < 0 || !(name === "left-main" || name === "right-coronary"))) {
        cut = next;
        for (let i = 0, k = 0; i <= n; i++)
          for (let j = 0; j <= m; j++, k++) {
            const a = point(i, j, next, 0),
              b = point(i, j, next, 1);
            a.toArray(base, 3 * k);
            b.sub(a).toArray(widen, 3 * k);
            if (
              layer === "vessel" &&
              ["carotid", "trunk", "arm", "left-main", "right-coronary"].includes(name)
            ) {
              const light =
                name === "left-main" || name === "right-coronary"
                  ? 0.13 + 1.08 * Math.exp(-i * 0.7)
                  : 0.6 + 0.98 * Math.exp(-i * 0.27) + 0.37 * Math.exp(-((i - 2) ** 2) / 5);
              g.color.setXYZ(k, light, light * 0.89, light);
            }
            if (layer === "edge") {
              const l = j / m,
                value = 0.93 + 0.12 * Math.cos(44 * l) + 0.065 * Math.sin(i * 0.73 + l);
              const shade = l < 0.18 ? 1.22 : l > 0.86 ? 0.57 : value;
              g.color.setXYZ(k, shade, shade * (l < 0.18 ? 1.22 : 1), shade);
            }
          }
        g.points.array.set(base);
        g.finish();
        g.g.computeBoundingSphere();
        g.g.boundingSphere!.radius += 2;
        last = -1;
      }
      if (last !== pulse) {
        last = pulse;
        const arr = g.points.array;
        for (let k = 0; k < arr.length; k++) arr[k] = base[k] + widen[k] * pulse;
        g.points.needsUpdate = true;
      }
    };
    surfaces.push({ mesh, refresh });
    return g.color;
  }
  arterialPanels(panel);
  return (cut: number, pulse: number) => {
    for (const x of surfaces) x.refresh(cut, pulse);
  };
}

// From a ventricular camera the artery is intact. Reuse these same
// panels, including the coronary mouths and the three arch branches.
export function arterialPanels(panel: WallPanel) {
  coronarySleeve(panel);
  const bounds = [40, 54, ...ports.flatMap((p) => [p.s - p.half, p.s + p.half]), 144, archLength];
  const steps = 24;
  for (let i = 1; i < bounds.length; i++) {
    const lo = bounds[i - 1],
      hi = bounds[i],
      mouth = ports.find((p) => p.s > lo && p.s < hi);
    const n = mouth ? steps : Math.ceil((hi - lo) / 1.05);
    const locs = Array.from({ length: n + 1 }, (_, i) => {
      const u = mouth ? -Math.cos((pi * i) / n) : (2 * i) / n - 1;
      const a = station(lo + (u + 1) * 0.5 * (hi - lo));
      const gap = mouth ? halfAngle(mouth, u) : 0;
      // Narrow the cut over the branch origins to leave each mouth intact.
      const s = lo + (u + 1) * 0.5 * (hi - lo);
      const cap = 1.54 - 0.61 * smooth(62, 78, s) * (1 - smooth(106, 130, s));
      return { a, gap, cap };
    });
    const id = hi <= 54 ? "ascending" : lo >= 144 ? "descending" : "arch";
    for (const sign of [1, -1]) {
      const cols = sign === 1 ? 24 : 51;
      let color: T.BufferAttribute | undefined;
      function point(row: number, t: number, opening: number, pulse: number, w: number) {
        const { a, gap, cap } = locs[row];
        const edge = sign > 0 ? cap * opening : TAU - 1.67 * opening;
        const theta = T.MathUtils.lerp(edge, pi * 0.5 - sign * gap, t);
        if (!pulse && !w && color) {
          const k = row * (cols + 1) + Math.round(t * cols);
          const seam = lip(a.s, (theta - pi * 0.5) * a.r);
          const l = 1 + 0.39 * seam;
          color.setXYZ(k, l, l + 0.47 * seam, l + 0.35 * seam);
        }
        return atRadius(a, theta, spiral(a, theta, pulse) + w * thickness);
      }
      for (const w of [0, 1]) {
        const tone = panel(
          id,
          n,
          cols,
          w ? 0xb63e39 : 0xb34a43,
          w ? "muscle" : "vessel",
          (i, j, cut, pulse) => point(i, j / cols, cut, pulse, w),
        );
        if (!w) color = tone;
      }
      panel(id, n, 12, 0xffbd93, "edge", (i, j, cut, pulse) => point(i, 0, cut, pulse, j / 12), true);
      if (hi === archLength)
        panel(id, 68, 12, 0xffbd93, "edge", (i, j, cut, pulse) =>
          point(lo ? n : 0, i / 68, cut, pulse, j / 12),
        );
    }
  }
  for (const p of ports) {
    const { frames, f, mouth, curve } = daughter(p);
    // Spend more rows on the turn over each lip. Keep the mouth
    // and outer end in their original frames, including under cut.
    const neck = frames.map((old, i) => {
      if (!i || i >= 14) return old;
      const u = old.u * (1 - 0.94 * (1 - i / 14) ** 2),
        c = curve.getPointAt(u);
      const v = curve.getTangentAt(u),
        front = old.front.clone();
      front.addScaledVector(v, -front.dot(v)).normalize();
      return { u, c, front, along: v.cross(front).normalize() };
    });
    const ring = Array.from({ length: steps * 2 + 1 }, (_, i) => {
      const angle = (pi * i) / steps,
        u = -Math.cos(angle);
      const a = station(p.s + u * p.half);
      const theta = pi * 0.5 - (i <= steps ? 1 : -1) * halfAngle(p, u);
      return { a, theta, rad: spiral(a, theta, 0) };
    });
    const radius = p.r < 4 ? 0.885 : 1.12;
    for (const sign of [-1, 1]) {
      function branch(i: number, j: number, opening: number, dilation: number, w: number) {
        const r = ring[(j + (sign === 1 ? steps / 2 : steps + steps / 2)) % (steps * 2)],
          t = neck[i];
        const angle = pi / 2 + (sign === 1 ? 0 : pi) + (pi * j) / steps;
        const cut = opening * 1.36 * smooth(0, 0.28, t.u);
        const a = angle + cut * (sign === 1 ? 1 - j / steps : -j / steps);
        const base = atRadius(r.a, r.theta, r.rad + r.a.spread * dilation + w * thickness);
        const wide = p.r * (1 + 0.075 * dilation) + w * radius;
        const q = t.c
          .clone()
          .addScaledVector(t.front, Math.sin(a) * wide)
          .addScaledVector(t.along, -Math.cos(a) * wide);
        q.addScaledVector(f.out, f.spread * dilation * (1 - smooth(0, 0.74, t.u)));
        // Round the transition from the common opening into each
        // branch. The axial lift begins slowly as the wall turns.
        if (i > 0 && i < 14) {
          const along = t.c.distanceTo(mouth);
          const width =
            (p.r < 4 ? 0.41 : 0.57) * (1 + 0.19 * Math.sin(3 * angle + 0.7) + 0.06 * Math.cos(7 * angle));
          const inset = width * (1 - Math.exp(-along / 0.24)) * (1 - smooth(0.71, 3.62, along));
          const direction = mouth.clone().sub(base);
          direction.addScaledVector(f.out, -direction.dot(f.out)).normalize();
          base.addScaledVector(direction, inset * (1 - 0.62 * w));
          base.addScaledVector(f.out, -along * 0.88 * Math.exp(-along / 0.44));
        }
        return base
          .add(t.c)
          .sub(mouth)
          .lerp(q, smooth(0, 0.26, t.u));
      }
      const end = frames.length - 1;
      for (const w of [0, 1])
        panel(p.id, end, steps, w ? 0xb8433d : 0x943531, w ? "muscle" : "vessel", (i, j, o, t) =>
          branch(i, j, o, t, w),
        );
      panel(p.id, steps, 10, 0xf4ae8b, "edge", (i, j, o, t) => branch(end, i, o, t, j / 10));
      panel(
        p.id,
        end,
        10,
        0xffc490,
        "edge",
        (i, j, o, t) => branch(i, sign === 1 ? 0 : steps, o, t, j / 10),
        true,
      );
    }
  }
}
