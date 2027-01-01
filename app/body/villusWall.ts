import * as T from "three";
import { type Section, scatter } from "./cells";
import { v3, sheet, pi, sin, cos, noise, smooth, tissue } from "./tissue";
import { absorbingRow } from "./absorbingRow";
import { sectionedColumn, cellSectionPaint } from "./absorbingCell";
import { instancedEnd } from "./intestine";

const rows = 27;
const up = v3(0, 1, 0);
function rowAt(u: number) {
  const arc = u * 110;
  const phi = (Math.max(0, (arc - 78) / 32) * pi) / 2;
  const y = -51 + Math.min(78, arc) + 20.4 * sin(phi);
  const r = (20.5 + 6.6 * Math.exp(-u * 10) + 1.46 * sin(u * 7) + 0.47 * cos(18 * u + 0.21)) * cos(phi);
  return { y, r, phi, cx: 1.6 * sin(8 * u) - 0.62 * cos(11 * u) };
}
// Parameterized by distance up a meridian and azimuth around the tip.
// arc zero faces the viewer, pi is the back of the villus.
export function liningPoint(u: number, a: number) {
  const { y, r, phi, cx } = rowAt(u);
  const p = v3(cx + r * sin(a), y, 0.954 * r * cos(a));
  const n = v3(cos(phi) * sin(a), sin(phi), cos(phi) * cos(a)).normalize();
  return { p, n };
}
export const edgePoint = (i: number, opening: number) => {
  const left = i < rows;
  return liningPoint(left ? i / (rows - 1) : 2 - i / (rows - 1), (left ? -1 : 1) * opening * pi * 0.5);
};
export function column(detail = false, capOnly = false) {
  // Rounded corners, broader cap, narrowed base and shallow nucleus bulge.
  // At the still-closed wall the deeper part of each cell is hidden.
  // Sample only the top four bands of the same rounded column.
  const form = capOnly ? sheet(4, 9) : detail ? sheet(16, 18) : sheet(12, 10);
  for (let i = 0; i <= form.rows; i++) {
    const u = capOnly ? 0.75 + i / 16 : i / form.rows;
    const r = (0.78 + 0.22 * smooth(0.06, 0.47, u)) * (0.015 + 0.984 * Math.pow(sin(pi * u), 0.084));
    for (let j = 0; j <= form.columns; j++) {
      const a = (j / form.columns) * 2 * pi;
      const bevel = (d: number) => Math.sign(d) * Math.abs(d) ** 0.76;
      const k = i * (form.columns + 1) + j;
      const breadth = detail ? r * (1 + 0.038 * sin(4 * a + 7 * u) + 0.025 * cos(7 * a - 4 * u)) : r;
      form.points.setXYZ(k, breadth * bevel(cos(a)), 2 * u - 1, breadth * bevel(sin(a)));
      const w = 0.68 + 0.31 * u + 0.12 * cos(3 * a + u);
      form.color.setXYZ(k, w, w * (0.74 + 0.21 * u), 0.72 * w);
    }
  }
  form.finish();
  return form.g;
}
type Mark = { p: T.Vector3; n: T.Vector3; theta: number; width: number; goblet: boolean; key: number };
function columnPositions(cut: number) {
  const list: Mark[] = [];
  const opening = (cut * pi) / 2;
  for (let i = 0; i < rows - 1; i++) {
    const u = i / (rows - 1),
      { r } = rowAt(u);
    const width = 4.31;
    // Keep angular positions anchored as the cut travels. Only the cells
    // nearest its two edges adjust to the exact angle of the section.
    const rim = Math.max(5, Math.round((2 * r * pi) / width));
    const stride = (pi * 2) / rim;
    for (let j = 0; j < rim; j++) {
      const key = i * 120 + j;
      const jitter = 0.22 * (noise(key + 0.09) - 0.5) + 0.22 * sin(0.95 * i + j * 0.77);
      const offset = 0.48 + 0.44 * (i % 2) + jitter;
      const angle = ((j + offset) * stride + 2 * pi) % (2 * pi);
      const edge = Math.min(angle, pi * 2 - angle);
      if (edge < opening - 0.01) continue;
      const theta =
        angle +
        Math.sign(pi - angle) * smooth(0, 0.072, opening) * Math.max(0, 0.41 * stride + opening - edge);
      const u1 = Math.max(
        0,
        Math.min(0.986, u + 0.012 * (noise(key + 0.27) - 0.5) + 0.008 * sin(3 * theta + u * 13)),
      );
      const sample = liningPoint(u1, theta);
      sample.p.addScaledVector(sample.n, 0.31 * cos(theta * 4 + i * 0.63) + 0.16 * sin(i + theta * 7));
      const goblet = noise(key + 46.49) < 0.069;
      list.push({ ...sample, theta, width: stride * r, goblet, key });
    }
  }
  list.push({ ...liningPoint(1, pi), theta: pi, width: 4.55, goblet: false, key: 5212 });
  return list;
}
const columnHeight = (key: number) => 4.27 + 0.45 * noise(3 * key);
// Present one of the actual absorptive cells at the right edge of the cut.
export function absorptionCell() {
  const anchors = columnPositions(1).filter((mark) => !mark.goblet && mark.p.x > 0);
  const score = (m: Mark) => Math.abs(m.p.y - 16) + 3 * Math.abs(m.p.z);
  const cell = anchors.reduce((best, m) => (score(m) < score(best) ? m : best));
  const height = columnHeight(cell.key);
  return { ...cell, height, base: -0.9 * height };
}
export function epithelium(s: Section) {
  const scale = new T.Object3D(),
    lim = 1020;
  const cellPaint = tissue(0xe49776, "mucosa", 0.36, 0.87, 0.061);
  const lining = s.add("epithelium", new T.InstancedMesh(column(), cellPaint, lim));
  const nuclei = scatter(
    s,
    "epithelium",
    new T.SphereGeometry(1, 12, 9),
    tissue(0xb34852, "vessel", 0.33, 1.45, 0.08),
    lim,
  );
  const tuft = scatter(
    s,
    "brush",
    new T.CylinderGeometry(0.126, 0.182, 1.86, 5, 1, false),
    tissue(0xffb780, "fluid", 0.47, 2, 0.16),
    lim * 13,
  );
  const gobletPaint = tissue(0xd06979, "mucosa", 0.28, 2, 0.08);
  const goblet = s.add("goblet", new T.InstancedMesh(column(), gobletPaint, 95));
  const mucusPaint = tissue(0xf0d1a5, "fluid", 0.16, 1.04, 0.07);
  const mucus = scatter(s, "goblet", new T.IcosahedronGeometry(1, 1), mucusPaint, 1250);
  const base = sheet(66, 89),
    stroma = tissue(0xc15a52, "mucosa", 0.45, 0.68, 0.087);
  s.add("epithelium", new T.Mesh(base.g, stroma));
  const rim = sheet(58, 15),
    lamina = tissue(0xd27455, "edge", 0.29, 0.9, 0.051);
  const rimMesh = s.add("epithelium", new T.Mesh(rim.g, lamina));
  const col = new T.Color();
  const selected = absorptionCell();
  const rowDetail = absorbingRow(s, selected);
  const adjacentPaint = cellSectionPaint();
  adjacentPaint.opacity = 0.78;
  adjacentPaint.emissiveIntensity = 0.06;
  const neighbours = s.add("epithelium", new T.InstancedMesh(sectionedColumn(true), adjacentPaint, rows));
  neighbours.userData.enterocyte = true;
  // Only these two batches own whole absorptive cells. Nuclei, folds
  // and cargo also use instanced epithelium geometry.
  lining.userData.wallColumn = neighbours.userData.wallColumn = true;
  neighbours.renderOrder = 1;
  let old = -1,
    wasOpen = false;
  function rebuild(cut: number, open = false) {
    if (old === cut && wasOpen === open) return;
    old = cut;
    wasOpen = open;
    rowDetail.reset();
    rimMesh.visible = cut > 0.01;
    for (let i = 0; i <= base.rows; i++)
      for (let j = 0; j <= base.columns; j++) {
        const k = i * (base.columns + 1) + j;
        const a = (cut * pi) / 2 + (j / base.columns) * pi * (2 - cut);
        const { p, n } = liningPoint(i / base.rows, a);
        p.addScaledVector(n, -3.15);
        base.points.setXYZ(k, p.x, p.y, p.z);
        const shade = 0.58 + 0.13 * cos(a * 9 - i * 0.46) + 0.1 * sin(a * 4 + i * 0.76);
        base.color.setXYZ(k, shade, 0.78 * shade, 0.61 * shade);
      }
    base.finish();
    for (let i = 0; i <= rim.rows; i++) {
      const u = (2 * i) / rim.rows;
      const { p, n } = liningPoint(u < 1 ? u : 2 - u, (u < 1 ? -1 : 1) * pi * 0.5 * cut);
      for (let j = 0; j <= rim.columns; j++) {
        const a = (j / rim.columns) * 2 * pi;
        const w = p.clone().addScaledVector(n, -3.46 + 0.59 * cos(a));
        const k = i * (rim.columns + 1) + j;
        rim.points.setXYZ(
          k,
          w.x + 0.62 * sin(a) * cos((cut * pi) / 2),
          w.y,
          w.z + 0.62 * sin(a) * sin((cut * pi) / 2),
        );
      }
    }
    rim.finish();
    let nearby = 0,
      previousRow = -1;
    let active = 0,
      gobs = 0;
    for (const { p, n, theta, width, goblet: secretory, key } of columnPositions(cut)) {
      // The detailed cell takes this slot, including its nucleus and brush.
      if (open && key === selected.key) continue;
      const row = Math.floor(key / 120);
      const near =
        open &&
        !secretory &&
        p.x > 0 &&
        Math.abs(p.z) < 5.35 &&
        Math.abs(p.y - selected.p.y) < 14 &&
        row !== Math.floor(selected.key / 120) &&
        row !== previousRow;
      if (near) previousRow = row;
      const len = columnHeight(key);
      const tangent = v3(cos(theta), 0, -sin(theta));
      const across = v3().crossVectors(tangent, n).normalize();
      scale.quaternion.setFromRotationMatrix(
        near
          ? new T.Matrix4().makeBasis(tangent.clone().negate(), n, across.clone().negate())
          : new T.Matrix4().makeBasis(tangent, n, across),
      );
      scale.position.copy(p);
      scale.scale.set(0.622 * width, len, near ? 2.53 : 2.84);
      scale.updateMatrix();
      const dest = secretory ? goblet : near ? neighbours : lining;
      const k = secretory ? gobs++ : near ? nearby++ : active++;
      dest.setMatrixAt(k, scale.matrix);
      const tone = 0.83 + 0.155 * noise(key * 0.71 + 0.93);
      dest.setColorAt(k, col.setRGB(tone, tone * (0.81 + 0.19 * noise(key + 0.13)), tone * 0.89));
      if (near) {
        rowDetail.add(p, n, tangent, across, len, key);
        continue;
      }
      if (secretory) {
        for (let i = 0; i < 14; i++) {
          const q = p
            .clone()
            .addScaledVector(n, 3.61 + noise(key + i) * 1.4)
            .addScaledVector(tangent, (noise(key + 0.32 + i) - 0.5) * 2.17)
            .addScaledVector(across, (noise(key * 1.7 + i) - 0.5) * 1.97);
          const r = 0.56 + 0.42 * noise(key * 0.1 + i);
          mucus.put(q.x, q.y, q.z, r, r, r);
        }
      } else {
        for (let j = 0; j < 13; j++) {
          const arc = 2.39996 * j,
            offset = 1.94 * Math.sqrt(j / 13);
          const q = p
            .clone()
            .addScaledVector(n, len + 0.32 + 0.4 * noise(j + key))
            .addScaledVector(tangent, cos(arc) * offset)
            .addScaledVector(across, sin(arc) * offset);
          const tilt = n
            .clone()
            .addScaledVector(tangent, 0.15 * (noise(j + 3 * key) - 0.5))
            .normalize();
          scale.quaternion.setFromUnitVectors(up, tilt);
          const rot = new T.Euler().setFromQuaternion(scale.quaternion, "ZYX");
          tuft.put(q.x, q.y, q.z, 1, 1 + 0.19 * noise(key + j + 77), 1, rot.z, rot.x, rot.y);
        }
      }
      // Expose nuclei only along the cut edge. Keep them on the basal side.
      const edge = Math.min(theta, 2 * pi - theta) - (cut * pi) / 2;
      if (edge < 0.245 && cut > 0) {
        const q = p
          .clone()
          .addScaledVector(n, -1.36)
          .addScaledVector(tangent, (theta > pi ? 1 : -1) * width * 0.484);
        const rot = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up, n), "ZYX");
        nuclei.put(q.x, q.y, q.z, 0.89, 1.47, 0.86, rot.z, rot.x, rot.y);
      }
    }
    rowDetail.finish();
    instancedEnd(neighbours, nearby);
    neighbours.visible = nearby > 0;
    if (neighbours.instanceColor) neighbours.instanceColor.needsUpdate = true;
    instancedEnd(lining, active);
    instancedEnd(goblet, gobs);
    lining.instanceColor!.needsUpdate = goblet.instanceColor!.needsUpdate = true;
    mucus.end();
    tuft.end();
    nuclei.end();
  }
  return (cut: number, open = false, glucose = 0, phase = 0) => {
    rebuild(cut, open);
    rowDetail.exchange(open ? glucose : 0, phase);
  };
}
