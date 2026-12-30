import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { noise, v3, cos, sin } from "./tissue";

// A small, deliberately abbreviated acinar tree. The origin of the
// inlet is z=-.46, in the same coordinates as the patch picker. Branches
// and side pockets share one surface so none float off during a breath.
const templates = new Map<number, T.BufferGeometry>();
export function terminalCluster(close: boolean | "overview" = false) {
  // The whole tree has many tips only a few pixels across. Sample the
  // same branching field on a coarser grid until one branch is chosen.
  const n = close === "overview" ? 12 : close ? 46 : 24;
  // Each lobe owns and disposes its copy. Keep a CPU-only template
  // so following the next airway does not polygonise the tree again.
  let base = templates.get(n);
  if (!base) {
    base = buildCluster(n);
    templates.set(n, base);
  }
  return base.clone();
}
function buildCluster(n: number) {
  // Leave an empty voxel beyond the last sac on the coarse grid so
  // Marching Cubes still closes its outer wall.
  const extent = n === 12 ? 1.56 : 1.28,
    dx = (2 * extent) / n,
    half = n / 2;
  const temporary = new T.MeshBasicMaterial();
  const field = new MarchingCubes(n, temporary, false, false, 38000);
  field.field.fill(-1);
  const start = (at: number, r: number) => Math.max(0, Math.floor((at - r) / dx + half));
  const end = (at: number, r: number) => Math.min(n - 1, Math.ceil((at + r) / dx + half));
  function swell(p: T.Vector3, r: number) {
    // Keep an inlet and a connected neck on the low-detail surface.
    if (n === 12) r = Math.max(r, dx * 0.59);
    const blur = 0.032;
    const pad = r + 2 * dx;
    for (let k = start(p.z, pad); k <= end(p.z, pad); k++)
      for (let j = start(p.y, pad); j <= end(p.y, pad); j++)
        for (let i = start(p.x, pad); i <= end(p.x, pad); i++) {
          const x = (i - half) * dx - p.x,
            y = (j - half) * dx - p.y,
            z = (k - half) * dx - p.z;
          const q = i + n * (j + n * k),
            a = field.field[q],
            b = r - Math.sqrt(x * x + y * y + z * z);
          field.field[q] = Math.max(a, b) + 0.25 * blur * Math.max(0, 1 - Math.abs(b - a) / blur) ** 2;
        }
  }
  function path(a: T.Vector3, b: T.Vector3, width: number) {
    const count = Math.ceil(22 * a.distanceTo(b));
    for (let i = 0; i <= count; i++) swell(a.clone().lerp(b, i / count), width);
  }
  const inlet = v3(0, 0, -0.48),
    fork = v3(0.022, -0.021, -0.24);
  path(inlet, fork, 0.111);
  for (const sign of [-1, 1]) {
    const stem = v3(sign * 0.24, sign * 0.048, -0.115);
    path(fork, stem, 0.097);
    for (let j = 0; j < 3; j++) {
      const a = 1.104 * (j - 1) + 0.08 * sign;
      const base = v3(0.406 * sign * cos(a), 0.408 * sin(a), 0.064 * sign - 0.014);
      path(stem, base, 0.099);
      for (let k = 0; k < 3; k++) {
        const id = 1 + (sign + 1) * 8 + j * 3 + k;
        const angle = a + (noise(39 + id) - 0.5) * 0.46;
        const d = [0.54, 0.78, 0.358][k] + 0.082 * noise(id + 211);
        const mouth = v3(
          sign * d * cos(angle),
          d * sin(angle),
          [-0.42, 0.124, 0.66][k] + 0.09 * (noise(83 + id) - 0.5),
        );
        path(base, mouth, 0.083);
        const axis = mouth.clone().sub(base).normalize(),
          perp = v3()
            .crossVectors(axis, v3(0.33, 1, 0.02))
            .normalize(),
          across = v3().crossVectors(axis, perp);
        // Stagger the air spaces along each duct. The last cap is
        // continuous with the side chambers at the blind end.
        for (let b = 0; b < 8; b++) {
          const turn = id * 5.3 + b * 2.41;
          const p = base
            .clone()
            .lerp(mouth, 0.24 + (0.76 * b) / 7)
            .addScaledVector(perp, 0.121 * cos(turn))
            .addScaledVector(across, 0.124 * sin(turn));
          swell(p, 0.091 + 0.023 * noise(id * 11 + b));
        }
        swell(mouth.clone().addScaledVector(axis, 0.092), 0.122);
      }
    }
  }
  field.isolation = 0;
  field.update();
  const g = new T.BufferGeometry();
  const count = field.geometry.drawRange.count;
  for (const name of ["position", "normal"]) {
    const data = field.geometry.getAttribute(name).array.slice(0, 3 * count);
    g.setAttribute(name, new T.BufferAttribute(data, 3));
  }
  g.scale(extent, extent, extent);
  g.normalizeNormals();
  // Sample neighbouring tissue at rest. Adjacent folds shield their
  // meeting line from light even when the branch points at the viewer.
  const shade = new Float32Array(count),
    pos = g.getAttribute("position"),
    normal = g.getAttribute("normal");
  const v = v3(),
    out = v3();
  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(pos, i);
    out.fromBufferAttribute(normal, i);
    let open = 0;
    for (const travel of [0.14, 0.32, 0.51]) {
      const index = (x: number) => Math.max(0, Math.min(n - 1, Math.round(x / dx + half)));
      const q =
        index(v.x + travel * out.x) + n * (index(v.y + travel * out.y) + n * index(v.z + travel * out.z));
      open += Math.min(1, Math.max(0, -field.field[q] / travel));
    }
    shade[i] = 0.37 + (0.63 * open) / 3;
  }
  g.setAttribute("exposure", new T.BufferAttribute(shade, 1));
  field.geometry.dispose();
  temporary.dispose();
  return g;
}
