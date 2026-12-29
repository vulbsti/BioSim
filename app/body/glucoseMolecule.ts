import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3 } from "./tissue";

// Ideal heavy-atom coordinates (Å) and bonds from the wwPDB
// Chemical Component Dictionary, BGC. C1–C6 followed by O1–O6.
// https://files.rcsb.org/ligands/download/BGC.cif
// Omit hydrogens and enlarge the whole molecule together for visibility.
export const glucoseAtoms = [
  [-0.694, 1.404, 0.269],
  [-1.599, 0.273, -0.228],
  [-1.032, -1.069, 0.244],
  [0.406, -1.21, -0.265],
  [1.234, -0.022, 0.232],
  [2.657, -0.124, -0.322],
  [-1.186, 2.655, -0.214],
  [-2.915, 0.448, 0.302],
  [-1.829, -2.135, -0.276],
  [0.971, -2.426, 0.229],
  [0.635, 1.195, -0.215],
  [3.46, 0.918, 0.235],
] as const;
export const glucoseBonds = [
  [1, 2],
  [1, 0],
  [1, 7],
  [2, 3],
  [2, 8],
  [3, 4],
  [3, 9],
  [4, 5],
  [4, 10],
  [5, 11],
  [0, 6],
  [0, 10],
] as const;
export function glucose(scale = 1) {
  const pieces: T.BufferGeometry[] = [];
  const paint = (g: T.BufferGeometry, color: number) => {
    const c = new T.Color(color);
    const count = g.getAttribute("position").count;
    const shades = new T.BufferAttribute(new Float32Array(count * 3), 3);
    for (let i = 0; i < count; i++) shades.setXYZ(i, c.r, c.g, c.b);
    g.setAttribute("color", shades);
    pieces.push(g);
  };
  const atoms = glucoseAtoms.map(([x, y, z]) => v3(x, y, z).multiplyScalar(0.302));
  const axis = v3(0, 1, 0);
  for (const [i, point] of atoms.entries()) {
    const g = new T.SphereGeometry(i < 6 ? 0.229 : 0.194, 14, 10);
    g.translate(point.x, point.y, point.z);
    paint(g, i < 6 ? 0xffd351 : 0xff732b);
  }
  for (const [a, b] of glucoseBonds) {
    const v = atoms[b].clone().sub(atoms[a]);
    const bond = new T.CylinderGeometry(0.084, 0.084, v.length(), 8, 1, true);
    bond.applyQuaternion(new T.Quaternion().setFromUnitVectors(axis, v.normalize()));
    const mid = atoms[a].clone().lerp(atoms[b], 0.5);
    bond.translate(mid.x, mid.y, mid.z);
    paint(bond, 0xffb949);
  }
  const glucose = mergeGeometries(pieces);
  for (const g of pieces) g.dispose();
  return scale === 1 ? glucose : glucose.scale(scale, scale, scale);
}
