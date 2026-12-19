import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import traces from "./muscleProteins.json" with { type: "json" };
import { ribbon } from "./hemoglobin";
import { v3, sin, cos } from "./tissue";
import { type Section, spot } from "./cells";

// Resolved C-alpha traces in 0.1 Å. Convert to nm after building the
// ribbon in Å. Breaks in the experimental model remain separate.
export function protein(which: keyof typeof traces, distant = false) {
  const pieces = traces[which].map((c) =>
    ribbon(
      c.trace.map(([x, y, z]) => v3(x, y, z).multiplyScalar(0.1)),
      c.helices,
      distant ? 1 : 3,
      distant ? 4 : 7,
      which === "glut" ? 1.38 : 1.54,
    ),
  );
  const mesh = mergeGeometries(pieces);
  mesh.scale(0.1, 0.1, 0.1);
  return mesh;
}
export function strands(scene: Section, parent = scene.group, anchor = -26, depth = -1.9) {
  const start = 1.78;
  const make = (id: keyof typeof traces, name: string, paint: T.MeshStandardMaterial) => {
    paint.side = T.DoubleSide;
    const object = scene.add(name, new T.Mesh(protein(id), paint), parent);
    object.position.set(anchor, start, depth);
    return object;
  };
  const pair = [make("A", "receptor", spot(0xff9b70)), make("C", "receptor", spot(0xdb455f))];
  const insulins = (["D", "E", "F", "G"] as const).map((id) => make(id, "insulin", spot(0x28ffcf, 0.56)));
  const pigment = spot(0xb74c66, 0.12);
  const kinase = protein("kinase");
  const anchorG = new T.CylinderGeometry(0.48, 0.54, 5.1, 14);
  const inside = pair.map((body, i) => {
    const t = i === 0 ? 1 : -1;
    const stalk = scene.add("receptor", new T.Mesh(anchorG, pigment), parent);
    const pivot = v3(anchor + t * 2.1, -0.52, depth + t * 0.54);
    stalk.position.copy(pivot);
    const tails = new T.Group();
    tails.position.set(pivot.x, -3, pivot.z);
    parent.add(tails);
    const mat = spot(i === 0 ? 0xe36352 : 0xf18a7a, 0.18);
    const mesh = scene.add("receptor", new T.Mesh(kinase, mat), tails);
    mat.side = T.DoubleSide;
    mesh.rotation.y = (i ? Math.PI : 0) - 0.26;
    return { tails, mat, t, body };
  });
  return (signal: number, response: number, active: boolean) => {
    for (const [i, m] of insulins.entries()) {
      m.visible = active;
      const side = i % 2 === 0 ? 1 : -1;
      const open = 1 - signal;
      m.position.set(
        anchor + open * side * (i < 2 ? 6 : 13),
        start + open * (i < 2 ? 11 : 6),
        depth + open * (i === 1 || i === 2 ? 5 : -3),
      );
    }
    for (const { tails, mat, t, body } of inside) {
      tails.rotation.z = t * (0.5 - 0.62 * response);
      mat.emissiveIntensity = 0.1 + response * 0.55;
      body.material.emissiveIntensity = 0.1 + 0.25 * signal;
    }
  };
}

// Distinct ring and oxygen sites for the enlarged glucose symbol.
export function glucose() {
  const pieces: T.BufferGeometry[] = [];
  const paint = (g: T.BufferGeometry, color: number) => {
    const c = new T.Color(color);
    const count = g.getAttribute("position").count;
    const shades = new T.BufferAttribute(new Float32Array(count * 3), 3);
    for (let i = 0; i < count; i++) shades.setXYZ(i, c.r, c.g, c.b);
    g.setAttribute("color", shades);
    pieces.push(g);
  };
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    paint(
      new T.SphereGeometry(0.33, 8, 6).translate(0.49 * sin(a), 0.49 * cos(a), 0.15 * (i % 2)),
      i === 1 ? 0xf58236 : 0xffc841,
    );
    if (i !== 1)
      paint(
        new T.SphereGeometry(0.205, 8, 6).translate(0.91 * sin(a), 0.91 * cos(a), 0.1 * (i % 2)),
        0xff971f,
      );
  }
  return mergeGeometries(pieces);
}
