import * as T from "three";
import { spot, type Section } from "./cells";
import { v3, noise, cos, sin, smooth } from "./tissue";
import { traceProtein } from "./ferroportin";
import { strut, sphereAt, combined } from "./starch";
import shape from "./thyroxine.json" with { type: "json" };

export const site = v3(2.08, -5.04, 0);
export const magnification = 0.54;
export function storageMolecule(d: Section) {
  const block = new T.Group();
  d.group.add(block);
  const m = new T.Object3D();
  const portions = shape.tg.map((points, j) => {
    const g = new T.IcosahedronGeometry(1, 0);
    const dots = d.add(
      "tg",
      new T.InstancedMesh(g, spot(j ? 0xe4862b : 0xffce62, 0.17), points.length),
      block,
    );
    const positions = points.map((p, i) => {
      const source = v3().fromArray(p).multiplyScalar(0.000986);
      const delta = v3(noise(i * 2) - 0.5, noise(i * 3) - 0.5, noise(i * 7 + 2) - 0.5);
      const size = 0.05 + 0.03 * noise(i + 7);
      return { source, delta, size, delay: 0.068 * noise(Math.floor(i / 20)) };
    });
    let prev = -1;
    return (cut: number) => {
      if (cut === prev) return;
      prev = cut;
      for (const [i, { source, delta, size, delay }] of positions.entries()) {
        const part = smooth(delay, 0.108 + delay, cut);
        m.position.copy(source).addScaledVector(delta, 0.36 * part);
        m.rotation.set(i * 6.45, i * 3.22, i * 45.3);
        m.scale.setScalar(Math.max(0.0001, size * (1 - part ** 1.5)));
        m.updateMatrix();
        dots.setMatrixAt(i, m.matrix);
      }
      dots.instanceMatrix.needsUpdate = true;
      dots.boundingSphere = null;
      dots.visible = cut < 0.177;
    };
  });
  return (pos: T.Vector3, phase: number, hold: boolean) => {
    block.position.copy(pos);
    block.rotation.set(0.35 * sin(phase * 10), 0.3 * sin(8 * phase), 0.34 * cos(phase * 9));
    for (const update of portions) update(hold ? 0 : T.MathUtils.clamp(phase - 0.408, 0, 0.181));
  };
}

// The static outward-facing MCT8 structure and ligand coordinates share
// a transform. The route to and from this pose is an illustration.
export function carrier(d: Section) {
  const protein = traceProtein(shape.mct, 1.26);
  const mat = spot(0x49b6c7, 0.13);
  const cut = new T.Plane(v3(0, 0, -1), 0.14);
  mat.clippingPlanes = [cut];
  const mesh = d.add("carrier", new T.Mesh(protein, mat));
  mesh.position.copy(site);
  mesh.scale.setScalar(magnification);
  const p = shape.atoms.map((v) => v3().fromArray(v).multiplyScalar(0.01));
  const ligand = new T.Group();
  d.group.add(ligand);
  const colors: { [key: string]: number } = { C: 0xfff6d3, N: 0x7ac6fc, O: 0xf25a53, I: 0xffb527 };
  const sticks = shape.bonds.map(([a, b]) => strut(p[a], p[b], 0.032));
  d.add("t4", new T.Mesh(combined(sticks), spot(0xffdb8e, 0.27)), ligand);
  for (const [element, color] of Object.entries(colors)) {
    const selected = p.filter((_, i) => shape.element[i] === element);
    const group = combined(selected.map((v) => sphereAt(v, element === "I" ? 0.133 : 0.076)));
    d.add("t4", new T.Mesh(group, spot(color, element === "I" ? 0.95 : 0.25)), ligand);
  }
  return (t: number, hold: boolean, pos: T.Vector3, scale: number) => {
    const on = smooth(0.66, 0.733, t) - smooth(0.786, 0.865, t);
    ligand.position.copy(pos);
    ligand.scale.setScalar(scale);
    ligand.rotation.set(0.32 * (1 - on) * sin(t * 17), -0.32 * (1 - on), 0.81 * (1 - on));
    ligand.visible = !hold && scale > 0.001;
    mat.emissiveIntensity = 0.13 + (hold ? 0 : 0.42 * on);
    cut.constant = 0.14 - (hold ? 0 : on * 0.26);
  };
}
