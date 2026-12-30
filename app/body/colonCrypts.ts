import * as T from "three";
import { cupPaint, sectionCells, type LayerCell } from "./glandSlice";
import { smallBall, spot, type Section } from "./cells";
import { v3, tissue, sheet, sin, cos, pi, noise, smooth } from "./tissue";

// One continuous surface folds inward around three blind-ended crypts.
// The glands are shortened and the cells enlarged for this section.
export const glandX = [-52, 0, 52];
export const ridge = (x: number, z: number) =>
  24 + 1.13 * sin(x * 0.168 + z * 0.15) + 0.53 * cos(0.46 * x - 0.14 * z);

const up = v3(0, 1, 0);
function layer(
  d: Section,
  id: string,
  shape: T.BufferGeometry,
  paint: T.MeshStandardMaterial,
  interior?: number,
  inset = 0,
) {
  const batch: LayerCell[] = [];
  const pos = shape.getAttribute("position");
  const cut = new T.Plane(v3(0, 0, -1), 0);
  paint.clippingPlanes = [cut];
  function put(
    p: T.Vector3,
    axis: T.Vector3,
    r: number,
    h: number,
    shade = 1,
    depth = r,
    side?: T.Vector3,
    cup?: number,
  ) {
    const rotation = side
      ? new T.Quaternion().setFromRotationMatrix(
          new T.Matrix4().makeBasis(v3().crossVectors(axis, side), axis, side),
        )
      : new T.Quaternion().setFromUnitVectors(up, axis);
    const matrix = new T.Matrix4().compose(p, rotation, v3(r, h, depth));
    // Occlusion inside the deep tube leaves a dark central recess.
    const shadeInside = p.y < 15 ? 0.33 + 0.67 * smooth(-10, -1, p.z) : 1;
    const tint = shade * shadeInside;
    const m = matrix.elements;
    let near = -Infinity,
      far = Infinity;
    for (let i = 0; i < pos.count; i++) {
      const z = m[2] * pos.getX(i) + m[6] * pos.getY(i) + m[10] * pos.getZ(i) + m[14];
      near = Math.max(near, z);
      far = Math.min(far, z);
    }
    batch.push({ cup, matrix, color: new T.Color().setRGB(tint, tint, tint), near, far });
  }
  function bake() {
    batch.sort((a, b) => a.far - b.far);
    const mesh = d.add(id, new T.InstancedMesh(shape, paint, batch.length));
    const face = interior ? sectionCells(d, id, shape, batch, interior, inset) : undefined;
    batch.forEach(({ matrix, color }, i) => {
      mesh.setColorAt(i, color);
      mesh.setMatrixAt(i, matrix);
    });
    const held =
      id === "goblet" ? d.add("held-cup", new T.InstancedMesh(shape, cupPaint(paint), 12)) : undefined;
    if (held) mesh.userData.cupAt = (hit: T.Intersection) => batch[hit.instanceId ?? -1]?.cup;
    return (z: number, changed: boolean, cup?: number) => {
      cut.constant = z;
      let n = 0;
      while (n < batch.length && batch[n].far < z) n++;
      mesh.count = n;
      mesh.visible = n > 0;
      if (changed) face?.cut(z, n);
      face?.hold(cup);
      if (held) {
        held.count = 0;
        if (cup)
          for (let i = 0; i < n; i++)
            if (batch[i].cup === cup) held.setMatrixAt(held.count++, batch[i].matrix);
        held.visible = held.count > 0;
        held.instanceMatrix.needsUpdate = true;
        held.boundingSphere = null;
      }
    };
  }
  return { put, bake };
}
function columnBody(deep = false) {
  const g = new T.LatheGeometry(
    [
      [0, -1],
      [0.76, -0.98],
      [0.95, -0.89],
      [0.99, -0.69],
      [1.0, -0.19],
      [0.965, 0.15],
      [0.94, 0.4],
      [0.89, 0.79],
      [0.82, 0.948],
      [0.74, 0.987],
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
    p.setXYZ(
      i,
      x * bulge + 0.06 * (1 - y * y),
      y + 0.02 * sin(x * 3 + 4 * z),
      z * bulge * (deep ? 0.77 - 0.28 * y : 1),
    );
  }
  g.computeVertexNormals();
  return g;
}

// The apical cup is wider than the stem and narrows at the opening.
function mucusCup() {
  const g = new T.LatheGeometry(
    [
      [0, -1],
      [0.43, -0.948],
      [0.78, -0.79],
      [0.93, -0.54],
      [1, 0.03],
      [0.98, 0.36],
      [0.91, 0.59],
      [0.69, 0.76],
      [0.55, 0.9],
      [0.48, 0.975],
      [0, 1],
    ].map(([r, h]) => new T.Vector2(r, h)),
    18,
  );
  g.userData.mucin = true;
  return g;
}

// Curved wet surface on the lumen side of each tubular gland. As the
// section opens the near half is removed, keeping the far recess in view.
function recess(d: Section, cx: number) {
  const wall = sheet(46, 36);
  const coat = tissue(0x8e5551, "mucosa", 0.202, 2.1, 0.085);
  coat.transparent = true;
  coat.opacity = 0.55;
  coat.depthWrite = false;
  coat.forceSinglePass = true;
  d.add("crypt", new T.Mesh(wall.g, coat));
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
  const column = layer(d, "cells", capsule, tissue(0xc57865, "vessel", 0.33, 3.5, 0.077), 0xb76152);
  const gland = layer(d, "crypt", columnBody(true), tissue(0xad564c, "vessel", 0.38, 2.52, 0.09), 0xb85e53);
  const nuclei = layer(d, "cells", ball, tissue(0x854257, "vessel", 0.26, 1.7), 0x643561, 0.16);
  const deep = layer(d, "crypt", ball, tissue(0x763b54, "vessel", 0.29, 2, 0.08), 0x633257, 0.16);
  const base = layer(d, "goblet", columnBody(true), tissue(0xb37368, "vessel", 0.34, 2), 0xc88878);
  const cups = layer(d, "goblet", mucusCup(), tissue(0x76afa4, "vessel", 0.24, 2.7, 0.11), 0x80bfb7, 0.152);
  const stems = layer(d, "goblet", ball, tissue(0x763b54, "vessel", 0.34, 2.3), 0x552b4e, 0.165);
  const granules = layer(d, "goblet", new T.IcosahedronGeometry(1, 0), spot(0xa2d8c7, 0.03));
  const brush = layer(d, "cells", new T.CapsuleGeometry(1, 1.4, 2, 5), spot(0xffb282, 0.025));
  const openings: T.Vector3[] = [];
  const locations: {
    apex: T.Vector3;
    inward: T.Vector3;
    len: number;
    inner: boolean;
    r: number;
    span: number;
  }[] = [];
  let index = 0;
  function cell(apex: T.Vector3, inward: T.Vector3, r: number, len: number, side?: T.Vector3, span = r) {
    const inner = !!side;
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
      const cup = locations.push({ apex, inward, len, inner, r, span });
      base.put(place(len * 0.5), inward, r, 0.5 * len, haze, span, side, cup);
      cups.put(
        place(0.302 * len),
        inward,
        r * 0.81,
        len * 0.342,
        haze,
        span * (inner ? 0.52 : 0.86),
        side,
        cup,
      );
      stems.put(place(0.797 * len), inward, 0.43 * r, 0.108 * len, haze, 0.4 * span, side, cup);
      if (!inner) openings.push(apex);
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4,
          rr = r * 0.42 * Math.sqrt(i / 12);
        const p = place(0.1 * rr * rr + noise(n + i) * 0.56)
          .addScaledVector(width, rr * cos(a))
          .addScaledVector(lateral, rr * sin(a));
        granules.put(p, inward, 0.34, 0.49, haze, 0.34, side, cup);
      }
    } else {
      (inner ? gland : column).put(place(0.5 * len), inward, r, 0.5 * len, haze, span, side);
      (inner ? deep : nuclei).put(
        place((0.7 + 0.048 * noise(n + 2)) * len),
        inward,
        0.49 * r,
        0.175 * len,
        haze,
        0.49 * span,
        side,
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
      const cx = glandX.reduce((a, b) => (Math.abs(x - a) < Math.abs(x - b) ? a : b));
      const distance = Math.hypot(x - cx, z);
      if (distance < 14.15) continue;
      // At the shoulder, leave room below the surface for the cells
      // that turn into the crypt. Their basal ends would otherwise cross.
      const lip = 1 - smooth(16.8, 20.5, distance);
      cell(
        v3(x, ridge(x, z), z),
        v3(
          0.08 * sin(x) + (0.19 * lip * (cx - x)) / distance,
          1,
          0.08 * cos(z) - (0.19 * lip * z) / distance,
        ).normalize(),
        3.1 - 0.37 * lip,
        11.7 + 0.62 * noise(seed + 9) - 5.6 * lip,
      );
    }
  for (const cx of glandX) {
    // Rotate the apical faces from the flat surface to the inward-facing
    // gland wall and then around the closed bottom.
    // Allow the cells to fan out at the blind end and taper round the
    // mouth. A narrower lateral face packs the inside of each ring.
    for (let row = 0; row < 15; row++) {
      const bend = (Math.max(0, row - 10) * pi) / 8;
      const tilt = row === 0 ? 0.97 : row === 1 ? 0.194 : bend + 0.048 * sin(row * 0.59 + cx);
      const count = Math.max(1, 2 * Math.round((row === 0 ? 10 : 8) * cos(bend)));
      for (let j = 0; j < count; j++) {
        const a = ((j + 0.105 * sin(2.67 * row + cx + j)) * 2 * pi) / count;
        const r =
          (row === 0 ? 10.6 : 7.4 + 0.53 * sin(row * 0.59 + cx) + 0.46 * noise(row + cx + j)) * cos(bend);
        const z = r * sin(a);
        const x = cx + r * cos(a) + 1.26 * sin(row * 0.46 + cx);
        const y =
          row === 0
            ? ridge(x, z) - 0.96
            : 21.1 -
              4.95 * Math.min(row, 10) -
              7.4 * sin(bend) +
              0.78 * sin(3 * a + cx + 0.79 * row) +
              0.33 * cos(0.34 * cx + 1.22 * row - 3 * a);
        cell(
          v3(x, y, z),
          v3(-cos(a) * cos(tilt), sin(tilt), -sin(a) * cos(tilt)),
          row === 0 ? 3.12 : row > 10 ? 3.47 : 2.71 + 0.25 * noise(row + j + cx),
          row === 0 ? 6.85 : 8.9 + 1.14 * noise(3 * j + row),
          v3(-sin(a), 0, cos(a)),
          row === 0 ? 2.7 : 3.63,
        );
      }
    }
  }
  const batches = [column, gland, nuclei, deep, base, cups, stems, granules, brush].map((b) => b.bake());
  let last = Infinity,
    selected: number | undefined;
  return {
    openings,
    locations,
    cut(z: number, cup?: number) {
      if (last === z && selected === cup) return;
      if (last !== z) for (const open of recesses) open(z);
      for (const show of batches) show(z, z !== last, cup);
      last = z;
      selected = cup;
    },
  };
}
