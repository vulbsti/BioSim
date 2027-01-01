import * as T from "three";
import { scatter, type Section } from "./cells";
import { mitochondrion } from "./enterocyte";
import { glucose } from "./glucoseMolecule";
import { sheet, tissue, noise, sat, v3, sin, cos, smooth, pi } from "./tissue";

// The neighbours belong to the same cut edge. Local x runs from the
// tissue to the brush and local z points toward the exposed section.
type Slot = { frame: T.Matrix4; height: number; side: number };
export function absorbingRow(s: Section, selected: { p: T.Vector3; n: T.Vector3; height: number }) {
  const cells: Slot[] = [];
  const nucleus = scatter(
    s,
    "epithelium",
    new T.SphereGeometry(1, 17, 12),
    tissue(0x863852, "fluid", 0.35, 5, 0.035),
    12,
  );
  const body = scatter(
    s,
    "epithelium",
    new T.SphereGeometry(1, 11, 8),
    tissue(0x511f42, "fluid", 0.32, 4, 0.03),
    12,
  );
  const organelle = tissue(0xd69d79, "vessel", 0.34, 6, 0.03);
  organelle.vertexColors = true;
  const folds = scatter(s, "epithelium", mitochondrion(), organelle, 36);
  const fringe = scatter(
    s,
    "brush",
    new T.CapsuleGeometry(0.069, 0.96, 2, 6),
    tissue(0xf5bb80, "fluid", 0.28, 3, 0.05),
    1440,
  );
  const amber = new T.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0xffac12,
    emissiveIntensity: 0.48,
    roughness: 0.27,
  });
  const sugars = scatter(s, "epithelium", glucose(), amber, 36);
  sugars.mesh.userData.mealGlucose = true;
  for (const layer of [nucleus, body, folds, fringe, sugars]) layer.mesh.userData.enterocyte = true;

  function add(
    p: T.Vector3,
    n: T.Vector3,
    tangent: T.Vector3,
    across: T.Vector3,
    height: number,
    key: number,
  ) {
    const frame = new T.Matrix4()
      .makeBasis(n, across.clone().negate(), tangent.clone().negate())
      .setPosition(p);
    const distance = p.y - selected.p.y;
    const side = Math.abs(distance) < 5 ? Math.sign(distance) : noise(key + 13) > 0.48 ? 1 : -1;
    cells.push({ frame, height, side });
    const put = (x: number, y: number, z: number) => v3(x, y, z).applyMatrix4(frame);
    const e = new T.Euler().setFromRotationMatrix(frame, "ZYX");
    const bx = -1.78 + 0.26 * sin(key * 0.62),
      by = side * 0.26 + 0.13 * sin(key * 0.83) + 0.43 * side * smooth(6.8, 4, Math.abs(distance));
    const o = put(bx, by, -0.36);
    nucleus.put(
      o.x,
      o.y,
      o.z,
      1.23 + noise(key) * 0.39,
      0.88 + 0.21 * noise(key * 3),
      1.04,
      e.z + 0.22 * cos(key),
      e.x,
      e.y,
    );
    const q = put(bx + 0.45 * cos(key), by + 0.38 * sin(key), 0.52);
    body.put(q.x, q.y, q.z, 0.37, 0.32, 0.23, e.z, e.x, e.y);
    for (let j = 0; j < 3; j++) {
      const k = 7 * key + j;
      const z = put(
        0.29 + j * 0.9 + 0.62 * noise(k),
        side * (j === 1 ? -1 : 1) * (0.9 + 0.35 * noise(k + 11)),
        0.6 * noise(k + 1) - 0.1,
      );
      const r = 0.49 + 0.35 * noise(k + 9);
      folds.put(z.x, z.y, z.z, r, r, r, e.z + 0.75 * sin(j + key), e.x, e.y);
    }
    for (let j = 0; j < 116; j++) {
      const a = 2.39996 * j,
        r = 2.11 * Math.sqrt(j / 116);
      const z = put(height + 0.49 - 0.048 * r + 0.085 * noise(j + key), r * cos(a), r * sin(a));
      const tilt = n
        .clone()
        .addScaledVector(across, -0.05 * r * cos(a))
        .addScaledVector(tangent, -0.04 * r * sin(a))
        .normalize();
      e.setFromQuaternion(new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), tilt), "ZYX");
      fringe.put(z.x, z.y, z.z, 1, 1 + 0.16 * noise(key + j * 2), 1, e.z, e.x, e.y);
    }
  }

  // Through the cut, the backs of the lateral membranes still join.
  // Span the actual rows, including the column holding the main sample.
  const face = sheet(100, 24);
  const film = tissue(0xcd664a, "mucosa", 0.36, 3, 0.026);
  film.vertexColors = true;
  film.transparent = true;
  film.opacity = 0.69;
  film.depthWrite = false;
  const seam = s.add("epithelium", new T.Mesh(face.g, film));
  seam.userData.enterocyte = true;
  function stitch() {
    seam.visible = cells.length > 0;
    if (!seam.visible) return;
    const row = [
      ...cells.map(({ frame, height }) => ({
        p: v3().setFromMatrixPosition(frame),
        n: v3().setFromMatrixColumn(frame, 0),
        height,
      })),
      selected,
    ].sort((a, b) => a.p.y - b.p.y);
    for (let i = 0; i <= face.rows; i++) {
      const y = (i / face.rows) * (row.length - 1),
        k = Math.min(Math.floor(y), row.length - 2),
        t = y - k;
      const a = row[k],
        b = row[k + 1];
      for (let j = 0; j <= face.columns; j++) {
        const x = (2 * j) / face.columns - 1;
        const at = (m: typeof a) => m.p.clone().addScaledVector(m.n, x * m.height);
        const q = at(a).lerp(at(b), t);
        const d = t - 0.5 + 0.06 * sin(4 * x + k) + 0.025 * sin(x * 13 + k);
        const ridge = Math.exp(-d * d * 125);
        const v = 0.77 + 0.18 * cos(13 * x + k + 4 * t) + 0.47 * ridge;
        const index = i * (face.columns + 1) + j;
        face.points.setXYZ(index, q.x, q.y, q.z - 1.09 + 0.75 * ridge + 0.1 * cos(x * 10));
        face.color.setXYZ(index, v, 0.76 * v, 0.62 * v);
      }
    }
    face.finish();
  }
  const point = v3();
  // More whole-intestine uptake fills more of the same local paths.
  // Slots fade in individually so scrubbing the graph never reseeds them.
  // Only the central, enlarged sample is followed all the way to blood.
  function exchange(rate: number, phase: number) {
    const occupied = 3 * cells.length * sat(rate);
    for (let i = 0; i < occupied; i++) {
      const { frame, height, side } = cells[i % cells.length];
      const t = (phase + (i % cells.length) * 0.382 + Math.floor(i / cells.length) / 3) % 1;
      const onBrush = 1 - smooth(0, 0.26, t);
      const x = height + 7 * onBrush - (2 * height + 1.93) * smooth(0.24, 1, t);
      const y = -side * (0.76 + 0.28 * sin(pi * t) + 0.23 * cos(9 * t + i)) + 2.7 * onBrush;
      point.set(x, y, 0.62 + 0.37 * sin(i + 3 * t)).applyMatrix4(frame);
      const r = 0.71 * sat(occupied - i) * smooth(0, 0.09, t) * smooth(1, 0.88, t);
      sugars.put(
        point.x,
        point.y,
        point.z,
        r,
        r,
        r,
        i + t * 5,
        0.4 * sin(i + t),
        0.61 + 0.28 * cos(i + t * 4),
      );
    }
    sugars.end();
  }
  return {
    add,
    exchange,
    reset() {
      cells.length = 0;
    },
    finish() {
      stitch();
      for (const layer of [nucleus, body, folds, fringe]) layer.end();
    },
  };
}
