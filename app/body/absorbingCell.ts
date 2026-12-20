import * as T from "three";
import { column } from "./villusWall";
import type { Section } from "./cells";
import { v3, noise, sin, cos, pi, smooth, tissue } from "./tissue";
import type { Crossing } from "./absorptionStudy";

// The ordinary column changes to a transparent section in the same pose.
// The brush and nucleus stay fixed while the tracer travels through it.
export function exchangeLens(scene: Section, parent: T.Group, cell: T.Matrix4) {
  const group = new T.Group();
  group.name = "absorbing-cell";
  group.matrixAutoUpdate = false;
  parent.add(group);
  function add<M extends T.Mesh>(mesh: M) {
    scene.add("selectedVillus", mesh, group);
    mesh.raycast = () => {};
    return mesh;
  }
  const paint = tissue(0xffae78, "mucosa", 0.23, 0.35, 0.008);
  paint.transparent = true;
  paint.opacity = 0.38;
  paint.depthWrite = false;
  paint.emissive.setHex(0xc86b37);
  const membrane = add(new T.Mesh(column(), paint));
  membrane.renderOrder = 4;
  const highlight = tissue(0xffdaa8, "vessel", 0.24, 1.4, 0.02);
  highlight.emissive.setHex(0xffb769);
  const hair = new T.CapsuleGeometry(0.045, 0.27, 3, 6);
  const fringe = add(new T.InstancedMesh(hair, highlight, 80));
  const pose = new T.Object3D();
  let n = 0;
  for (let i = -4; i <= 4; i++) {
    for (let j = -4; j <= 4; j++) {
      if (i * i + j * j > 18 || i * i + j * j < 2) continue;
      const id = i * 46 + j;
      pose.position.set(
        0.21 * i + 0.037 * sin(id),
        1.077 + noise(id) * 0.055,
        0.21 * j + 0.029 * cos(id * 0.5),
      );
      pose.rotation.set(0.21 * sin(id * 2), 0.14, 0.18 * cos(id * 0.79));
      pose.scale.set(1, 0.75 + 0.42 * noise(id + 21), 1);
      pose.updateMatrix();
      fringe.setMatrixAt(n++, pose.matrix);
    }
  }
  fringe.count = n;
  const dark = tissue(0xb85661, "vessel", 0.39, 2, 0.023);
  const nucleus = add(new T.Mesh(new T.SphereGeometry(1, 20, 14), dark));
  nucleus.position.set(-0.26, -0.47, 0.48);
  nucleus.scale.set(0.41, 0.27, 0.315);
  const envelope = tissue(0xffbb96, "vessel", 0.33, 2, 0.05);
  envelope.emissive.setHex(0xff9258);
  const rim = add(new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), envelope, 56));
  for (let i = 0; i < 56; i++) {
    const a = (2 * pi * (i % 28)) / 28;
    pose.position
      .copy(v3(0.8 * cos(a), i < 28 ? 0.929 : -0.91, 0.79 * sin(a)))
      .multiplyScalar(i < 28 ? 1 : 0.815);
    pose.scale.set(0.102, 0.034, 0.102);
    pose.rotation.set(0, a, 0);
    pose.updateMatrix();
    rim.setMatrixAt(i, pose.matrix);
  }
  return (m: T.Matrix4, t: number, k: Crossing) => {
    group.matrix.multiplyMatrices(m, cell);
    group.matrixWorldNeedsUpdate = true;
    const intake = smooth(0.136, 0.217, t) * smooth(0.323, 0.25, t);
    const exit = smooth(0.373, 0.457, t) * smooth(0.545, 0.48, t);
    const color = k === "water" ? 0x51c8ed : k === "fat" ? 0xffebaa : k === "amino" ? 0xff7c53 : 0xffc754;
    paint.emissive.setHex(color);
    paint.emissiveIntensity = 0.07 + 0.68 * smooth(0.15, 0.249, t) * smooth(0.536, 0.43, t);
    highlight.emissive.setHex(color);
    highlight.emissiveIntensity = 0.12 + 0.78 * intake;
    envelope.emissive.setHex(color);
    envelope.emissiveIntensity = 0.12 + 0.8 * exit;
  };
}
