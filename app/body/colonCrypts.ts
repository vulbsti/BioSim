import * as T from "three";
import { smallBall, spot, type Section } from "./cells";
import { v3, tissue, sheet, sin, cos, pi, noise, smooth } from "./tissue";

// One continuous surface folds inward around three blind-ended crypts.
// The glands are shortened and the cells enlarged for this section.
export const glandX = [-52, 0, 52];
export const ridge = (x: number, z: number) =>
  24 + 1.13 * sin(x * 0.168 + z * 0.15) + 0.53 * cos(0.46 * x - 0.14 * z);

type Item = { matrix: T.Matrix4; color: T.Color; z: number };
const up = v3(0, 1, 0);
function layer(d: Section, id: string, shape: T.BufferGeometry, paint: T.MeshStandardMaterial) {
  const batch: Item[] = [];
  function put(p: T.Vector3, axis: T.Vector3, r: number, h: number, shade = 1, depth = r) {
    const rotation = new T.Quaternion().setFromUnitVectors(up, axis);
    const matrix = new T.Matrix4().compose(p, rotation, v3(r, h, depth));
    // Occlusion inside the deep tube leaves a dark central recess.
    const shadeInside = p.y < 15 ? 0.33 + 0.67 * smooth(-10, -1, p.z) : 1;
    const tint = shade * shadeInside;
    // Keep staggered rows at the front lip so the shoulders of the gland meet the surface.
    batch.push({ matrix, color: new T.Color().setRGB(tint, tint, tint), z: p.z });
  }
  function bake() {
    batch.sort((a, b) => a.z - b.z);
    const mesh = d.add(id, new T.InstancedMesh(shape, paint, batch.length));
    const order = new Float32Array(batch.length);
    batch.forEach(({ matrix, color, z }, i) => {
      mesh.setColorAt(i, color);
      mesh.setMatrixAt(i, matrix);
      order[i] = z;
    });
    return (z: number) => {
      let a = 0,
        b = order.length;
      while (a < b) {
        const mid = (a + b) >> 1;
        if (order[mid] <= z + 2.24) a = mid + 1;
        else b = mid;
      }
      mesh.count = a;
      mesh.visible = a > 0;
    };
  }
  return { put, bake };
}
function columnBody() {
  const g = new T.LatheGeometry(
    [
      [0, -1],
      [0.67, -0.94],
      [0.92, -0.74],
      [0.98, -0.39],
      [1.0, 0.12],
      [1.015, 0.48],
      [0.979, 0.57],
      [0.998, 0.61],
      [0.79, 0.89],
      [0.61, 0.977],
      [0, 1],
    ].map(([r, h]) => new T.Vector2(r, h)),
    24,
  );
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const bulge =
      1 + 0.068 * sin(2.4 * y + x * 2.2) * cos(3 * z + 1.5 * x) + 0.046 * cos(9 * Math.atan2(x, z) + 2.7 * y);
    p.setXYZ(i, x * bulge + 0.06 * (1 - y * y), y + 0.02 * sin(x * 3 + 4 * z), z * bulge);
  }
  g.computeVertexNormals();
  return g;
}

// Curved wet surface on the lumen side of each tubular gland. As the
// section opens the near half is removed, keeping the far recess in view.
function recess(d: Section, cx: number) {
  const wall = sheet(46, 36);
  d.add("crypt", new T.Mesh(wall.g, tissue(0x8d4440, "mucosa", 0.25, 1.6, 0.12)));
  return (z: number) => {
    for (let i = 0, k = 0; i <= wall.rows; i++) {
      const h = i / wall.rows;
      const y = 23.2 - 58.6 * h;
      const row = Math.max(0, (21 - y) / 4.95);
      const x = cx + 1.26 * sin(row * 0.46 + cx);
      const roundBottom = Math.sqrt(Math.max(0, 1 - Math.max(0, (row - 10) / 1.5) ** 2));
      const r = (6.84 + 0.42 * sin(row * 0.59 + cx) + 2.8 * (1 - smooth(0, 0.08, h))) * roundBottom;
      const slit = Math.asin(Math.min(1, z / Math.max(0.01, r)));
      for (let j = 0; j <= wall.columns; j++, k++) {
        const a = pi - slit + ((pi + 2 * slit) * j) / wall.columns;
        const rr = r * (1 + 0.036 * sin(5 * a + row * 0.73) + 0.023 * cos(a * 9 + row * 2.15));
        wall.points.setXYZ(k, x + cos(a) * rr, y, sin(a) * rr);
        const shade =
          (0.29 + 0.51 * cos(a) ** 2 + 0.3 * (1 - h) ** 3) *
          (0.9 + 0.07 * sin(5.4 * row + 3 * a) + 0.1 * noise(k));
        wall.color.setXYZ(k, shade, shade, shade);
      }
    }
    wall.finish();
  };
}

export function cryptField(d: Section) {
  const recesses = glandX.map((cx) => recess(d, cx));
  const capsule = columnBody(),
    ball = smallBall();
  const column = layer(d, "cells", capsule, tissue(0xc57865, "vessel", 0.33, 3.5, 0.077));
  const gland = layer(d, "crypt", capsule, tissue(0xb86257, "vessel", 0.38, 2.52, 0.09));
  const nuclei = layer(d, "cells", ball, tissue(0x854257, "vessel", 0.26, 1.7));
  const deep = layer(d, "crypt", ball, tissue(0x763b54, "vessel", 0.29, 2, 0.08));
  const base = layer(d, "goblet", capsule, tissue(0x688e89, "vessel", 0.29, 2));
  const cups = layer(d, "goblet", ball, tissue(0x84bcad, "vessel", 0.21, 2.7, 0.11));
  const granules = layer(d, "goblet", new T.IcosahedronGeometry(1, 0), spot(0xa2d8c7, 0.03));
  const brush = layer(d, "cells", new T.CapsuleGeometry(1, 1.4, 2, 5), spot(0xffb282, 0.025));
  const openings: T.Vector3[] = [];
  let index = 0;
  function cell(apex: T.Vector3, inward: T.Vector3, r: number, len: number, inner: boolean) {
    const n = ++index * 15;
    const haze = (0.84 + 0.26 * noise(n + 1)) * (inner ? 0.86 : 1);
    const place = (h: number) => apex.clone().addScaledVector(inward, -h);
    const across = v3(1, 0, 0);
    if (Math.abs(inward.x) > 0.91) across.set(0, 0, 1);
    const lateral = v3().crossVectors(across, inward).normalize();
    const width = v3().crossVectors(inward, lateral);
    // Keep the two examples of salt uptake on the surface absorptive cells.
    const absorbing = !inner && Math.abs(Math.abs(apex.x) - 26) < 8;
    if (!absorbing && noise(n + 4) < (inner ? 0.31 : 0.21)) {
      base.put(place(len * 0.61), inward, r * 0.79, 0.44 * len, haze);
      cups.put(place(0.3 * len), inward, r * 1.1, len * 0.33, haze);
      if (!inner) openings.push(apex);
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4,
          rr = r * 0.83 * Math.sqrt(i / 12);
        const p = place(0.1 * rr * rr + noise(n + i) * 0.56)
          .addScaledVector(width, rr * cos(a))
          .addScaledVector(lateral, rr * sin(a));
        granules.put(p, inward, 0.55, 0.62, haze);
      }
    } else {
      (inner ? gland : column).put(place(0.5 * len), inward, r, 0.5 * len, haze);
      (inner ? deep : nuclei).put(
        place(0.68 * len).add(v3(0, 0, r * 0.43)),
        inward,
        0.54 * r,
        0.189 * len,
        haze,
        0.41 * r,
      );
      if (!inner)
        for (let i = 0; i < 12; i++) {
          const a = i * 2.4,
            rr = 0.81 * r * Math.sqrt(i / 12);
          const p = place(0.05).add(v3(rr * cos(a), 0, rr * sin(a)));
          brush.put(p, inward, 0.33, 0.36 + noise(n + i) * 0.2, haze);
        }
    }
  }
  for (let j = -6; j <= 7; j++)
    for (let i = -14; i <= 14; i++) {
      const seed = j * 41 + i + 812;
      const x = i * 5.35 + (j % 2) * 2.64 + 0.5 * noise(seed),
        z = j * 4.64 + 0.58 * noise(seed + 5);
      // Three midline columns between the two crypts have a cut face
      // matching the absorption route, drawn by uptakeSection.
      if (j === 0 && i >= 4 && i <= 6) continue;
      if (glandX.some((cx) => Math.hypot(x - cx, z) < 12.2)) continue;
      cell(
        v3(x, ridge(x, z), z),
        v3(0.08 * sin(x), 1, 0.08 * cos(z)).normalize(),
        3.1,
        11.7 + 0.62 * noise(seed + 9),
        false,
      );
    }
  for (const cx of glandX) {
    // Rotate the apical faces from the flat surface to the inward-facing
    // gland wall and then around the closed bottom.
    for (let row = 0; row < 15; row++) {
      const bend = (Math.max(0, row - 10) * pi) / 8;
      const tilt = row === 0 ? 0.76 : bend + 0.09 * sin(row * 0.59 + cx);
      const count = Math.max(1, Math.round((row === 0 ? 18 : 15) * cos(bend)));
      for (let j = 0; j < count; j++) {
        const a = ((j + 0.34 * (row % 2)) * 2 * pi) / count;
        const r =
          (row === 0 ? 10.2 : 7.4 + 0.53 * sin(row * 0.59 + cx) + 0.46 * noise(row + cx + j)) * cos(bend);
        const z = r * sin(a);
        const x = cx + r * cos(a) + 1.26 * sin(row * 0.46 + cx);
        const y =
          row === 0
            ? ridge(x, z) - 1.2
            : 21.1 - 4.95 * Math.min(row, 10) - 7.4 * sin(bend) + 0.53 * sin(3 * a + cx + 0.66 * row);
        cell(
          v3(x, y, z),
          v3(-cos(a) * cos(tilt), sin(tilt), -sin(a) * cos(tilt)),
          row === 0 ? 3.74 : 3.15,
          9.26 + 1.2 * noise(3 * j + row),
          true,
        );
      }
    }
  }
  const batches = [column, gland, nuclei, deep, base, cups, granules, brush].map((b) => b.bake());
  let last = Infinity;
  return {
    openings,
    cut(z: number) {
      if (last === z) return;
      last = z;
      for (const open of recesses) open(z);
      for (const show of batches) show(z);
    },
  };
}
