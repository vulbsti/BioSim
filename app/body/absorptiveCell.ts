import * as T from "three";
import { column, absorptionCell } from "./villusWall";
import { sin, cos, v3, tissue, noise, smooth } from "./tissue";
import type { Section } from "./cells";

// Enlarge the detail on the same cell that was cut at the villus edge.
// Short local x points toward the meal. z faces out of the section.
export function absorptiveCell(scene: Section) {
  const { p, n, theta, key, width } = absorptionCell();
  const tangent = v3(cos(theta), 0, -sin(theta));
  const across = v3().crossVectors(tangent, n).normalize();
  const basis = new T.Matrix4().makeBasis(n, across, tangent.clone().negate());
  const point = (x: number, y: number, z: number) => v3(x, y, z).applyMatrix4(basis).add(p);
  const parts: T.Mesh[] = [];
  function detail<M extends T.Mesh>(m: M, kind = "epithelium") {
    parts.push(m);
    m.userData.enterocyte = true;
    m.visible = false;
    scene.add(kind, m);
    return m;
  }
  const height = 4.27 + 0.45 * noise(3 * key);
  const paint = tissue(0xffc284, "mucosa", 0.36, 3.7, 0.016);
  paint.transparent = true;
  paint.opacity = 0.56;
  paint.depthWrite = false;
  paint.side = T.FrontSide;
  const membrane = detail(new T.Mesh(column(), paint));
  membrane.position.copy(p);
  membrane.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tangent, n, across));
  membrane.scale.set(0.622 * width, height, 2.84);
  membrane.renderOrder = 2;
  const shape = new T.SphereGeometry(1, 19, 12);
  const nucleus = detail(new T.Mesh(shape, tissue(0x8b3044, "fluid", 0.34, 7, 0.011)));
  nucleus.position.copy(point(-2.32, 1.06, 0.19));
  nucleus.scale.set(1.33, 0.96, 1.03);
  const strands = detail(
    new T.InstancedMesh(
      new T.CapsuleGeometry(0.082, 0.92, 3, 7),
      tissue(0xffc184, "vessel", 0.38, 6.9, 0.013),
      110,
    ),
    "brush",
  );
  const islands = detail(new T.InstancedMesh(shape, tissue(0xad5141, "vessel", 0.38, 8, 0.013), 36));
  const m = new T.Object3D(),
    up = v3(0, 1, 0);
  for (let i = 0; i < strands.count; i++) {
    const a = 2.4 * i,
      r = Math.sqrt((i + 0.5) / strands.count);
    const x = height + 0.38 - 0.35 * r ** 5;
    m.position.copy(point(x, r * 2.15 * sin(a), r * 2.11 * cos(a)));
    m.scale.set(1, 0.78 + 0.54 * noise(14.2 + i), 1);
    m.quaternion.setFromUnitVectors(
      up,
      n
        .clone()
        .addScaledVector(across, r * 0.22 * sin(a))
        .addScaledVector(tangent, r * 0.21 * cos(a))
        .normalize(),
    );
    m.updateMatrix();
    strands.setMatrixAt(i, m.matrix);
  }
  for (let i = 0; i < islands.count; i++) {
    const a = 2.4 * i,
      r = 1.37 + 0.5 * noise(i * 9.32);
    m.position.copy(point(-3.49 + 6.84 * noise(i + 9.38), r * sin(a), r * cos(a)));
    m.scale.set(0.18 + 0.43 * noise(i * 4.21), 0.12 + 0.11 * noise(5 * i), 0.18);
    m.rotation.set(0.2 * sin(a), 0.31 * cos(a), 0.6 * sin(a * 2.5));
    m.updateMatrix();
    islands.setMatrixAt(i, m.matrix);
  }
  return (phase?: number) => {
    parts.forEach((m) => (m.visible = phase !== undefined));
    if (phase !== undefined) {
      paint.emissive.setHex(0xd84d18);
      paint.emissiveIntensity = 0.18 + 0.42 * smooth(0.12, 0.22, phase) * smooth(0.57, 0.44, phase);
    }
  };
}
