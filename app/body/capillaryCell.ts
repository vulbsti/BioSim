import * as T from "three";
import { cellGeometry } from "./micro";

// A representative capillary. Its uneven bore is fixed in the vessel,
// independent of the blood count, the dose and which cell is selected.
const squeeze = (x: number) => 0.5 + 0.5 * Math.cos(2.27 * (x + 0.53) + 0.31 * Math.sin(x * 3.12));
export const capillaryRadius = (x: number) => 0.441 - 0.092 * squeeze(x);

// Illustrate a disc bending into a cup along the current. Compress the
// transverse axes with an inverse stretch along the axis of the cell,
// then push the center forward relative to the rim. Both maps preserve
// volume. This is a shape illustration, not a membrane or flow solver.
// The longitudinal displacement at each key shape is chosen to keep
// the surface area near that of the undeformed mesh between keys too.
const relief = [0.627, 0.438, 0.35, 0.291];
const stages = relief.length;
export function flexibleCell() {
  const g = cellGeometry();
  const positions = g.getAttribute("position"),
    normals = g.getAttribute("normal");
  g.morphAttributes.position = [];
  g.morphAttributes.normal = [];
  const v = new T.Vector3();
  for (let step = 1; step <= stages; step++) {
    const bend = step / stages,
      r = 1 - 0.213 * bend;
    const p = positions.clone(),
      n = normals.clone();
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i),
        y = positions.getY(i),
        z = positions.getZ(i);
      const a = 0.48 ** 2,
        q = (x * x + z * z) / a;
      const cap = relief[step - 1] + 0.137 * x;
      p.setXYZ(i, r * x, y / (r * r) + bend * (cap * (0.52 - q) + 0.084 * x), r * z);
      const slopeX = bend * (0.137 * (0.52 - q) + 0.084 - (2 * cap * x) / a);
      const slopeZ = bend * ((-2 * cap * z) / a);
      const height = normals.getY(i) * r * r;
      v.set(
        (normals.getX(i) - slopeX * height) / r,
        height,
        (normals.getZ(i) - slopeZ * height) / r,
      ).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
    }
    g.morphAttributes.position.push(p);
    g.morphAttributes.normal.push(n);
  }
  return g;
}

// Use the same pose at release when scrubbing in either direction.
// The common face follows the vessel tangent. Small differences between
// cells repeat on the same four lanes as the existing passage clock.
export function cellInStream(path: T.CatmullRomCurve3) {
  const forward = new T.Vector3(1, 0, 0),
    tangent = new T.Vector3();
  const tilt = new T.Euler(),
    align = new T.Quaternion();
  return (m: T.Mesh, t: number, lane: number) => {
    path.getPointAt(t, m.position);
    const amount = squeeze(m.position.x);
    const u = stages * (0.105 + 0.895 * amount);
    const a = Math.floor(u),
      weights = m.morphTargetInfluences!;
    weights.fill(0);
    if (a > 0) weights[a - 1] = 1 - (u - a);
    if (a < stages) weights[a] = u - a;
    path.getTangentAt(t, tangent);
    align.setFromUnitVectors(forward, tangent);
    const loose = 1 - amount;
    tilt.set(
      0.06 * Math.cos(19 * t + lane),
      -0.19 - 0.36 * loose,
      -Math.PI / 2 + 0.233 * Math.sin(15 * t + lane * 5.1) * (0.31 + loose),
      "YXZ",
    );
    m.quaternion.setFromEuler(tilt).premultiply(align);
  };
}

// Spread the six symbols around the shoulder of the cup shared by the
// section and the view from behind. Both attached gas and its release
// point use the same deforming vertex, even when switching views.
export function oxygenOnCup(g: T.BufferGeometry) {
  const uv = g.getAttribute("uv");
  const anchors = [
    [0.917, 0.475],
    [0.083, 0.475],
    [0.979, 0.4],
    [0.854, 0.5],
    [0.146, 0.5],
    [0, 0.65],
  ].map(([u, v]) => {
    let error = Infinity,
      best = 0;
    for (let i = 0; i < uv.count; i++) {
      const d = Math.abs(uv.getX(i) - u) + Math.abs(uv.getY(i) - v);
      if (d < error) {
        error = d;
        best = i;
      }
    }
    return best;
  });
  return (cell: T.Mesh, index: number, point: T.Vector3) => {
    cell.getVertexPosition(anchors[index], point);
    point.z += 0.013;
    return point.multiply(cell.scale).applyQuaternion(cell.quaternion).add(cell.position);
  };
}
