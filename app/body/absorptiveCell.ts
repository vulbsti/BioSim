import * as T from "three";
import { intestinalPump } from "./intestinalPump";
import { crossingPart } from "./absorptionStudy";
import { absorptionCell } from "./villusWall";
import { cellSectionPaint, sectionedColumn, glucoseFaces } from "./absorbingCell";
import { sin, cos, v3, tissue, noise, smooth } from "./tissue";
import type { Section } from "./cells";

// Occupy the lining slot left open by epithelium. In this frame x points
// toward the meal, y down the wall and z out of the section.
export function absorptiveCell(scene: Section) {
  const { p, n, theta, key, width } = absorptionCell();
  const tangent = v3(cos(theta), 0, -sin(theta));
  const across = v3().crossVectors(tangent, n).normalize();
  const basis = new T.Matrix4().makeBasis(n, across, tangent.clone().negate());
  const point = (x: number, y: number, z: number) => v3(x, y, z).applyMatrix4(basis).add(p);
  const parts: T.Mesh[] = [];
  function detail<M extends T.Mesh>(m: M, kind = "cell", parent?: T.Group) {
    parts.push(m);
    m.userData.enterocyte = true;
    m.userData.cellPart = kind;
    m.visible = false;
    scene.add(kind, m, parent);
    return m;
  }
  const height = 4.27 + 0.45 * noise(3 * key);
  const paint = cellSectionPaint();
  const membrane = detail(new T.Mesh(sectionedColumn(), paint));
  membrane.position.copy(p);
  membrane.quaternion.setFromRotationMatrix(
    new T.Matrix4().makeBasis(tangent.clone().negate(), n, across.clone().negate()),
  );
  membrane.scale.set(0.622 * width, height, 2.84);
  membrane.renderOrder = 3;
  const shape = new T.SphereGeometry(1, 24, 18);
  const nucleus = detail(new T.Mesh(shape, tissue(0x872f58, "fluid", 0.3, 8.2, 0.024)), "nucleus");
  nucleus.position.copy(point(-1.84, 1.19, 0.21));
  nucleus.quaternion.setFromRotationMatrix(basis);
  nucleus.scale.set(1.48, 0.88, 1.02);
  const speck = detail(new T.Mesh(shape, tissue(0x512947, "fluid", 0.39, 5, 0.02)), "nucleus");
  speck.position.copy(point(-1.59, 1.07, 1.08));
  speck.scale.set(0.36, 0.32, 0.22);

  // The lip remains visible where the membrane turns toward tissue.
  const basePaint = tissue(0xe68878, "vessel", 0.3, 7, 0.013);
  function border(x: number, r: number, thickness: number, material: T.Material) {
    const path = Array.from({ length: 64 }, (_, j) => {
      const a = (Math.PI * j) / 32;
      const y = r * (1 + 0.071 * sin(5 * a) + 0.04 * cos(11 * a));
      return point(x + 0.088 * sin(a * 6) + 0.042 * cos(15 * a), y * sin(a), y * cos(a));
    });
    return detail(
      new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path, true), 96, thickness, 8, true), material),
      x > 0 ? "brush" : "base",
    );
  }
  border(-height * 0.882, 1.53, 0.093, basePaint);
  const basal = tissue(0xed8e5b, "fluid", 0.32, 4.1, 0.021);
  basal.transparent = true;
  basal.depthWrite = false;
  basal.opacity = 0.33;
  const exit = detail(new T.Mesh(shape, basal), "base");
  exit.position.copy(point(-height * 0.9, 0, 0));
  exit.scale.set(0.365, 1.54, 1.53);
  exit.quaternion.setFromRotationMatrix(basis);
  exit.renderOrder = 3;

  const tips = tissue(0xffdba2, "vessel", 0.34, 5.1, 0.027);
  border(height * 0.83, 2.02, 0.16, tissue(0xf19960, "vessel", 0.32, 6, 0.025));
  const strands = detail(new T.InstancedMesh(new T.CapsuleGeometry(0.091, 1.06, 3, 8), tips, 151), "brush");
  const islands = detail(
    new T.InstancedMesh(
      new T.CapsuleGeometry(0.16, 0.47, 4, 8),
      tissue(0xd37858, "vessel", 0.32, 8, 0.041),
      24,
    ),
  );
  const grains = detail(
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), tissue(0xffc081, "fluid", 0.37, 6, 0.021), 176),
  );
  const m = new T.Object3D(),
    up = v3(0, 1, 0);
  // The illustration enlarges a carrier to the width of several
  // microvilli. Leave the front of this spot open in the glucose cut.
  let clear = 0;
  const total = strands.count;
  for (let i = 0; i < total; i++) {
    const a = 2.4 * i,
      r = Math.sqrt((i + 0.5) / strands.count);
    const x = height + 0.38 - 0.63 * r ** 5 + 0.073 * sin(a * 3);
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
    const behind = r * cos(a) < -0.25 || Math.abs(r * sin(a)) > 0.55;
    strands.setMatrixAt(behind ? clear++ : total - 1 - (i - clear), m.matrix);
  }
  for (let i = 0; i < islands.count; i++) {
    const a = 3.4 * i;
    const x = -3.15 + 6.2 * noise(i + 9.38);
    const y = (x < 0 ? -1 : Math.sign(sin(a))) * (0.97 + 0.58 * noise(i * 9.32));
    m.position.copy(point(x, y, 1.22 * cos(a)));
    m.scale.set(0.75 + noise(i) * 0.35, 0.66 + noise(i + 41) * 0.84, 0.99);
    m.rotation.set(0.21 * sin(a), 0.31 * cos(a), 1.3 + 0.81 * sin(a * 2.5));
    m.updateMatrix();
    islands.setMatrixAt(i, m.matrix);
  }
  for (let i = 0; i < grains.count; i++) {
    const a = i * 2.39996,
      r = 0.81 + noise(i + 11) * 1.13;
    m.position.copy(point(-3.53 + 7.3 * noise(i * 0.28), r * sin(a), -r * Math.abs(cos(a))));
    m.scale.setScalar(0.027 + noise(i + 3.9) * 0.072);
    m.updateMatrix();
    grains.setMatrixAt(i, m.matrix);
  }
  // Align both carriers to the same contacts as the trajectory. The
  // local +y axis points towards food and +x faces the viewer.
  const cut = new T.Matrix4().compose(point(0.175, 0, 0), membrane.quaternion, v3(2.46, 5.025, 2.46));
  const gates = glucoseFaces((mesh, part) => {
    mesh.updateMatrix();
    mesh.applyMatrix4(cut);
    return detail(mesh, part);
  });
  // Turn about the long axis to place the pump on the wall
  // opposite the nucleus. Keep the intake centred on SGLT1.
  const lateral = new T.Group();
  lateral.matrixAutoUpdate = false;
  lateral.matrix.copy(cut).multiply(new T.Matrix4().makeRotationY(Math.PI));
  scene.group.add(lateral);
  const pump = intestinalPump((mesh) => detail(mesh, "sodium", lateral));
  return (phase?: number, glucose = false, target = "") => {
    parts.forEach((m) => (m.visible = phase !== undefined));
    strands.count = glucose ? clear : total;
    gates.update(phase !== undefined && glucose, phase ?? 0, null);
    pump.draw(
      phase ?? 0,
      phase !== undefined && glucose,
      target ? (crossingPart(target) ?? "cargo") : undefined,
    );
    if (phase !== undefined) {
      if (target === "sodium") {
        // Keep the co-transporter that admits sodium recognisable.
        gates.entry.material.opacity = 0.6;
        gates.exit.material.opacity = 0.32;
      }
      // Many layers of neighbouring villi need a much lower opacity
      // than this single cut surface. Leave its rim around the sample.
      paint.opacity = Math.max(paint.opacity, 0.34);
      paint.emissiveIntensity = 0.06 + 0.13 * smooth(0.12, 0.22, phase) * smooth(0.54, 0.44, phase);
      tips.emissive.setHex(0xffaf68);
      tips.emissiveIntensity = 0.08 + 0.56 * smooth(0.135, 0.2, phase) * smooth(0.32, 0.224, phase);
      basePaint.emissive.setHex(0xff9a57);
      basePaint.emissiveIntensity = 0.1 + 0.81 * smooth(0.355, 0.422, phase) * smooth(0.534, 0.46, phase);
    }
  };
}
