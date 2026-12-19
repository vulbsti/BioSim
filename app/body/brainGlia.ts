import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, sheet, tissue, sin, cos, pi, noise, bump } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import { atWall, axisY, axisZ } from "./cerebralWall";

function spread(pool: T.BufferGeometry[], pts: T.Vector3[], r: number, end: number) {
  const curve = new T.CatmullRomCurve3(pts);
  const g = new T.TubeGeometry(curve, 28, 1, 9, false);
  const p = g.getAttribute("position"),
    v = v3();
  for (let i = 0; i <= 28; i++) {
    const t = i / 28,
      c = curve.getPointAt(t);
    const rad =
      (r * (1 - t) * (1 - t) + end * t * t + 0.19 * (r + end) * sin(pi * t)) *
      (1 + 0.11 * cos(14 * t + pts[0].x));
    for (let j = 0; j <= 9; j++) {
      const n = i * 10 + j;
      v.fromBufferAttribute(p, n).sub(c).multiplyScalar(rad).add(c);
      p.setXYZ(n, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  g.computeBoundingSphere();
  pool.push(g);
}

// A foot process flattens against the basement membrane, keeping the
// lumen open. The surface follows the same curve as the section wall.
function foot(s: Section, x: number, a: number, w: number, col: number) {
  const f = sheet(29, 19);
  const k = x * 0.45;
  for (let i = 0; i <= f.rows; i++) {
    const u = (2 * i) / f.rows - 1;
    for (let j = 0; j <= f.columns; j++) {
      const v = (2 * j) / f.columns - 1;
      const b = (1 - u * u) * (1 - v * v);
      const point = atWall(
        x + w * (u + 0.07 * sin(4 * v + k)) * Math.sqrt(1 - 0.78 * v * v),
        a + 0.412 * v * (0.92 + 0.11 * sin(5 * u)) * Math.sqrt(1 - 0.53 * u * u),
        2.68 + b * (1.9 + 0.45 * sin(6 * u + 1.4 * v) + 0.28 * sin(7 * v)),
      );
      const index = i * (f.columns + 1) + j;
      f.points.setXYZ(index, point.x, point.y, point.z);
      const light = 0.51 + 0.41 * Math.sqrt(b) + 0.074 * cos(k + u * 4.5);
      f.color.setXYZ(index, light, light + 0.071, light + 0.085);
    }
  }
  f.finish();
  s.add("foot", new T.Mesh(f.g, tissue(col, "edge", 0.23, 1.48, 0.095)));
  return atWall(x, a, 3.64);
}
export function glia(s: Section) {
  const processes: T.BufferGeometry[] = [],
    pads: T.BufferGeometry[] = [],
    peripheral: T.BufferGeometry[] = [],
    fibres: T.BufferGeometry[] = [];
  const cell = tissue(0x53748c, "vessel", 0.47, 1.42, 0.13);
  const face = tissue(0x42899e, "vessel", 0.25, 1.45, 0.044);
  const nuclei = tissue(0x425d78, "vessel", 0.34, 1.38, 0.11);
  const sphere = new T.SphereGeometry(1, 36, 24);
  function ball(id: string, m: T.Material, p: T.Vector3, x: number, y: number, z: number) {
    const part = s.add(id, new T.Mesh(sphere, m));
    part.position.copy(p);
    part.scale.set(x, y, z);
    return part;
  }
  const branches = scatter(s, "foot", smallBall(), tissue(0x80b7b6, "vessel", 0.3), 960);
  const footCells = [
    [v3(-30, 29, -3), [-57, -40, -29, -17, -4], -0.1],
    [v3(25, -27, -3), [11, 22, 37, 49, 65], pi + 0.08],
    [v3(-56, -35, -9), [-67, -53, -39, -25], pi + 0.23],
  ] as const;
  for (const [c, list, a] of footCells) {
    const top = c.y > 0 ? 1 : -1;
    const body = ball("foot", cell, c, 6.65, 4.91, 4.22);
    body.rotation.z = top * 0.47;
    ball("foot", nuclei, c.clone().add(v3(-1.2, 0.16, 1.96)), 3.47, 2.43, 2.24).rotation.z = top * 0.52;
    for (const [j, x] of list.entries()) {
      const tip = foot(s, x, a + 0.13 * cos(x), 6.5 + noise(j) * 1.38, j % 2 ? 0x76a09c : 0x517c8c);
      const bend = c.clone().lerp(tip, 0.42);
      bend.y -= top * 1.75;
      bend.x += 1.91 * sin(j);
      bend.z += 3.5 * cos(j);
      spread(processes, [c, bend, tip.clone().add(v3(-1, top * 2.4, 0.2)), tip], 3.24, 2.54);
      const other = tip.clone().add(v3(3.66, -top * 0.3, -0.44));
      spread(
        pads,
        [
          bend,
          bend
            .clone()
            .lerp(other, 0.5)
            .add(v3(1, 0.8, -0.7)),
          other,
        ],
        1.27,
        1.01,
      );
    }
    for (let j = 0; j < 24; j++) {
      const a = (j / 24) * 2 * pi + 0.24 * noise(3 * j + c.x);
      const q = c.clone().add(v3(cos(a) * (8 + 6 * noise(j)), top * (sin(a) * 7 + 3.5), -3 + 6 * sin(7 * j)));
      const tip = c.clone().add(v3(31 * cos(a), top * (14 * sin(a) + 11), -15 + 9 * sin(2 * j)));
      const a1 = q
        .clone()
        .lerp(tip, 0.48)
        .add(v3(1.75 * sin(j), 2.13 * cos(j), 2.16 * cos(3 * j)));
      spread(processes, [c, q, a1, tip], 1.02 + 1.3 * noise(3.91 * j + c.x), 0.14);
      const offshoot = q.clone().lerp(c, 0.37);
      const end = q.clone().add(v3(12 * cos(a + 1.1), top * (7 * sin(a + 1.4) + 4.5), 5 * sin(3 * j)));
      spread(
        processes,
        [
          offshoot,
          q,
          end
            .clone()
            .lerp(q, 0.33)
            .add(v3(1, 1, 2)),
          end,
        ],
        0.61,
        0.09,
      );
      for (let n = 0; n < 3; n++) {
        const v = a1.clone().add(v3(6 * sin(n * 3 + j), 3 * cos(9 * n + j) + top * 3, -5 + 3 * cos(j)));
        spread(processes, [q, a1, v], 0.47, 0.07);
        for (let l = 0; l < 4; l++) {
          const p = q.clone().lerp(a1, l / 4);
          const r = 0.23 + 0.23 * noise(j + n * 9 + l * 12);
          branches.put(p.x, p.y + 0.46 * cos(8 * l + n), p.z + 0.55 * sin(n), r);
        }
      }
    }
  }
  branches.end();
  // A pericyte sits in the shared basement membrane. Its tapering
  // processes bend around the outside of the blood space.
  const wrap = tissue(0xbd7767, "vessel", 0.3, 1.23, 0.069);
  const seed = atWall(20, -0.115, 3.83);
  ball("pericyte", wrap, seed, 7.77, 4.01, 4.89).rotation.z = 0.08;
  ball("pericyte", tissue(0x773b49, "vessel", 0.21), seed.clone().add(v3(0.2, 0.51, 3.13)), 3.75, 2.55, 2.25);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const tip = 20 + side * (7 + 6.22 * j);
      const points = [seed];
      for (let k = 1; k <= 9; k++) {
        const u = k / 9,
          x = 20 + (tip - 20) * u,
          circ = j % 2 ? -1 : 1;
        points.push(
          atWall(
            x,
            -0.125 + (circ > 0 ? 0.28 : -1.21) * u * u + 0.12 * sin(u * 7 + j) * u,
            2.95 + 0.25 * cos(u * 13),
          ),
        );
      }
      spread(peripheral, points, 2.34 - 0.19 * j, 0.47);
    }
  }
  // Surrounding neural processes, behind the inspection plane.
  const shade = tissue(0x30283e, "vessel", 0.58, 2, 0.06);
  for (let j = 0; j < 108; j++) {
    const points = [];
    for (let i = 0; i < 9; i++) {
      const x = -102 + 25.5 * i + 10 * noise(j * 323 + i);
      points.push(
        v3(
          x,
          axisY(x) + 65 * sin(1.4 * j) + 18.4 * sin(0.089 * x - 0.72 * j) + 12.4 * noise(i * 22 + j),
          axisZ(x) - 32 - 23 * noise(j * 5.7) + 6 * sin(x * 0.11 + j),
        ),
      );
    }
    spread(fibres, points, 0.21 + 0.72 * noise(j + 42), 0.12 + 0.71 * noise(j));
  }
  function join(id: string, geometries: T.BufferGeometry[], material: T.Material) {
    s.add(id, new T.Mesh(mergeGeometries(geometries), material));
    for (const g of geometries) g.dispose();
  }
  join("foot", processes, cell);
  join("foot", pads, face);
  join("pericyte", peripheral, wrap);
  join("tissue", fibres, shade);
}
