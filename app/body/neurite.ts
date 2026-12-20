import * as T from "three";
import { v3 } from "./tissue";
import type { Section } from "./cells";

// Fine branching processes can share one instanced, tapering section.
// Overlap adjacent segments slightly so a bend stays joined from above.
export function processes(s: Section, id: string, paint: T.MeshStandardMaterial, count: number) {
  const mesh = s.add(id, new T.InstancedMesh(new T.CylinderGeometry(0.83, 1, 1, 7, 1, false), paint, count));
  const node = new T.Object3D(),
    up = v3(0, 1, 0);
  mesh.count = 0;
  function line(a: T.Vector3, b: T.Vector3, r: number) {
    const v = b.clone().sub(a),
      h = v.length();
    if (h < 1e-6) return;
    node.position.copy(a).lerp(b, 0.5);
    node.scale.set(r, h + r * 0.77, r);
    node.quaternion.setFromUnitVectors(up, v.normalize());
    node.updateMatrix();
    if (mesh.count >= count) throw new RangeError("Too many fibers");
    mesh.setMatrixAt(mesh.count++, node.matrix);
  }
  function join(points: T.Vector3[], r: number, steps: number, fall = 0.43) {
    const c = new T.CatmullRomCurve3(points);
    let p = points[0];
    for (let i = 1; i <= steps; i++) {
      const q = c.getPoint(i / steps);
      line(p, q, r * (1 - (fall * i) / steps));
      p = q;
    }
  }
  return { line, join, mesh };
}
