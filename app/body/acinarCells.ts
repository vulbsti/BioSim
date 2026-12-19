import * as T from "three";
import { tissue, sheet, sin, cos, pi, sat, noise, smooth, v3 } from "./tissue";
import { cell, scatter, smallBall, type Section } from "./cells";
import { lumenAxis } from "./secretoryGranule";

// Representative cross section. Basal rough ER surrounds the nucleus.
// Narrow apices and their storage granules face the common lumen.
export function acinarCells(s: Section) {
  const nuclei = scatter(s, "cells", cell(12), tissue(0x773865, "vessel", 0.43, 3.1, 0.083), 10);
  const bodies = scatter(s, "cells", smallBall(), tissue(0xb46a88, "fluid", 0.34, 2, 0.05), 27);
  const folds = tissue(0x8c4779, "vessel", 0.38, 3.4, 0.089);
  const granules = scatter(s, "vesicle", smallBall(), tissue(0xe58940, "vessel", 0.3, 1.6, 0.081), 180);
  const centres = scatter(s, "vesicle", smallBall(), tissue(0xffcb56, "fluid", 0.32, 2, 0.045), 180);
  const boundary = scatter(s, "cells", smallBall(), tissue(0xbd635a, "vessel", 0.38, 2, 0.067), 245);
  const perimeter = Array.from(
    { length: 10 },
    (_, i) => 0.552 + ((2 * pi - 1.104) * i) / 9 + 0.044 * sin((pi * i) / 4.5),
  );
  for (let n = 0; n < 9; n++) {
    const angle = (perimeter[n] + perimeter[n + 1]) * 0.5;
    const offset = noise(n * 3 + 1);
    const q = (x: number, y: number, z = 0) =>
      v3(-24 + x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle), z);
    const paint = tissue(0xe39578, "edge", 0.42, 1.23, 0.114);
    const wall = sheet(37, 42);
    for (let i = 0; i <= wall.rows; i++) {
      const t = i / wall.rows;
      const r = 11.6 + (32 + 3.61 * offset) * t;
      for (let j = 0; j <= wall.columns; j++) {
        const a = (2 * pi * j) / wall.columns;
        const d = sin(a),
          g = cos(a);
        const bulge = Math.pow(Math.max(0, sin(pi * t)), 0.16);
        const sep = (perimeter[n + 1] - perimeter[n]) * 0.499;
        const half = Math.sign(d) * Math.pow(Math.abs(d), 0.64) * sep * (0.84 + 0.16 * bulge);
        const x =
          r * cos(half) +
          0.24 * sin(17 * a + 5 * t) +
          (0.49 + 0.16 * sin(n + 5 * a)) * cos(3 * t) * Math.abs(d);
        const y = r * sin(half) + 0.4 * sin(t * 17 + 3 * n);
        const z =
          -7.51 +
          7.53 * Math.sign(g) * Math.pow(Math.abs(g), 0.31) * (0.57 + 0.43 * bulge) +
          0.26 * sin(n + a * 4 + 8 * t);
        const pt = q(x, y, z),
          k = i * (wall.columns + 1) + j;
        const b =
          (0.98 - 0.18 * t + 0.073 * sin(a * 19 + 14 * t + n) + 0.07 * cos(a * 33 - 21 * t)) *
          (0.7 + 0.31 * bulge);
        wall.points.setXYZ(k, pt.x, pt.y, pt.z);
        wall.color.setXYZ(k, b * (1 - 0.41 * t), b * (0.74 + 0.1 * t), b * (0.28 + 0.86 * t));
      }
    }
    wall.finish();
    s.add("cells", new T.Mesh(wall.g, paint));
    const nucleus = q(33.1 + 3.8 * offset, 1.25 * cos(3 * n), 0.03);
    nuclei.put(nucleus.x, nucleus.y, nucleus.z, 4.32 + offset, 5.15, 6.08, angle);
    for (let j = 0; j < 3; j++) {
      const p = nucleus.clone().add(v3(cos(2.5 * j + n) * 2.12, sin(2.5 * j + n) * 2.12, 1.74));
      bodies.put(p.x, p.y, p.z, 0.66 + 0.46 * noise(n + j), 0.96, 0.48);
    }
    for (let j = 0; j < 5; j++) {
      const points = Array.from({ length: 16 }, (_, i) => {
        const a = -1.69 + (3.38 * i) / 15 + 0.084 * sin(i + j + offset);
        const r = 6.1 + 0.74 * j + 0.35 * cos(i * 1.45 + n);
        return q(32.6 + 2.78 * offset + r * cos(a), r * sin(a), 0.22 + 0.083 * j + 0.084 * cos(3 * i));
      });
      s.add(
        "rough",
        new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 29, 0.285, 6, false), folds),
      );
    }
    for (let j = 0; j < 25; j++) {
      const t = (j + 0.5) / 25;
      const a = perimeter[n] * (1 - t) + perimeter[n + 1] * t;
      if (n !== 4) boundary.put(-24 + 11.58 * cos(a), 11.58 * sin(a), -0.66, 0.54, 0.34, 1.79, a);
    }
    for (let j = 0; j < 18; j++) {
      const u = (j + 0.65 * noise(17 * n + j)) / 18;
      const r = 13.98 + 12.81 * u,
        dy = (2 * ((0.382 * j) % 1) - 1) * (0.225 * r);
      if (n === 4 && r < 22.9 && Math.abs(dy) < 4.1) continue;
      const p = q(r, dy, 0.38 + 0.37 * noise(n + 17 * j));
      const size = 0.79 + 0.67 * noise(n * 19 + j);
      granules.put(p.x, p.y, p.z, size, size * 0.98, size);
      centres.put(p.x, p.y, p.z + size * 0.75, 0.61 * size, 0.63 * size, 0.41 * size);
    }
  }
  for (const arr of [nuclei, bodies, granules, centres, boundary]) arr.end();

  const duct = scatter(s, "duct", cell(61), tissue(0xeaa78d, "vessel", 0.42, 1.57, 0.087), 32);
  const lining = scatter(s, "duct", smallBall(), tissue(0x843456, "vessel", 0.38, 2, 0.085), 32);
  for (const side of [-1, 1]) {
    const brush: T.Vector3[] = [];
    for (let i = 0; i < 16; i++) {
      const x = -11 + 5.11 * i + noise(i * side + 11);
      const width = 5.85 + 0.035 * (x + 11);
      const y = lumenAxis(x) + side * (width + 4.2);
      const a = 0.216 * cos(0.078 * (x + 15));
      duct.put(x, y, -0.67, 3.07, 4.58 + 0.65 * noise(i * 23), 5.11, a);
      lining.put(x, y + 1.33 * side, 0.46, 1.48, 1.77, 1.11, a);
      brush.push(v3(x, lumenAxis(x) + side * width, -0.09));
    }
    s.add(
      "duct",
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(brush), 62, 0.65, 8, false),
        tissue(0xea8271, "vessel", 0.43, 2.1, 0.04),
      ),
    );
  }
  duct.end();
  lining.end();
  const juice = tissue(0x207d7a, "fluid", 0.39, 1, 0.123);
  const prep = juice.onBeforeCompile,
    phase = { value: 0 };
  juice.customProgramCacheKey = () => "acinar-juice";
  juice.onBeforeCompile = (sh, r) => {
    prep.call(juice, sh, r);
    sh.uniforms.phase = phase;
    sh.fragmentShader =
      "uniform float phase;\n" +
      sh.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
      #include <emissivemap_fragment>
      float stream=.43*posLocal.x-phase*31.+surfaceUV.y*19.+medium;
      float line=pow(max(0.,.51+.49*cos(stream)),3.);
      totalEmissiveRadiance+=line*vec3(.025,.147,.127);
    `,
      );
  };
  const pool = sheet(171, 39);
  for (let i = 0; i <= pool.rows; i++) {
    const x = -36.77 + (104.34 * i) / pool.rows;
    const r = Math.max(0, 12.86 ** 2 - (x + 24) ** 2) ** 0.5;
    const blend = smooth(-21, -11, x);
    const width = r * (1 - blend) + (7.03 + 0.036 * (x + 11)) * blend;
    for (let j = 0; j <= pool.columns; j++) {
      const a = (2 * pi * j) / pool.columns;
      const w = width * Math.sin(a),
        surface = 0.22 * cos(0.42 * x) * cos(w * 0.49) + 0.19 * sin(w * 1.37 + x * 0.18);
      pool.points.setXYZ(
        i * (pool.columns + 1) + j,
        x,
        lumenAxis(x) + w,
        -5.97 + (4.52 + surface) * Math.sign(cos(a)) * Math.pow(Math.abs(cos(a)), 0.36),
      );
    }
  }
  pool.finish();
  s.add("fluid", new T.Mesh(pool.g, juice));
  // Other acinar cells pulse independently of the highlighted granule.
  const secretion = scatter(s, "fluid", smallBall(), tissue(0x6ac7ab, "fluid", 0.31, 1, 0.05), 90);
  return (t: number, activity: number) => {
    phase.value = t;
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue;
      const a = 0.5 * (perimeter[i] + perimeter[i + 1]);
      const count = 1 + Math.floor(3 * sat(activity / 2));
      for (let j = 0; j < count; j++) {
        const u = (t * 2 + noise(i * 19) + j / count) % 1;
        const b = (1 - u) * 11.34;
        const x = -24 + b * cos(a) + 32 * u * u;
        const y = b * sin(a) + lumenAxis(x) + 1.41 * sin(13 * u + i);
        const scale = 0.76 * Math.pow(sin(pi * u), 0.51);
        secretion.put(
          x,
          y,
          -0.83 + 0.38 * sin(10 * u + i),
          scale * 1.43,
          scale * 0.86,
          scale,
          0.39 * sin(i + 7 * u),
        );
      }
    }
    secretion.end();
  };
}
