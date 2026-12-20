import * as T from "three";
import { v3, tissue, bump } from "./tissue";
import type { Section } from "./cells";
export const contactCenter = v3(0.81, -3.44, 7.89);
export function contactPair(s: Section) {
  const pair = [-1, 1].map((h) => {
    const mat = tissue(h < 0 ? 0x5ecbb1 : 0xf5aa45, "vessel", 0.32, 3.1, 0.03);
    const g = new T.SphereGeometry(1, 56, 34);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i),
        x = p.getX(i),
        z = p.getZ(i);
      const k = 1 - 0.34 * y * h;
      p.setXYZ(
        i,
        x * k * 1.05 + h * 0.19 * y * y,
        h * (0.069 + 0.81 * Math.pow(1 + y * h, 1.37)),
        0.91 * z * k,
      );
    }
    g.computeVertexNormals();
    const m = s.add(h < 0 ? "contact" : "tuft", new T.Mesh(g, mat));
    m.position.copy(contactCenter);
    mat.emissive.setHex(h < 0 ? 0x45ffc5 : 0xff8b14);
    return mat;
  });
  return (release: number, response: number) => {
    pair[0].emissiveIntensity = 1.03 * release;
    pair[1].emissiveIntensity = 1.07 * bump(response * 5.9);
  };
}
