import * as T from "three";
import { v3, tissue, pi, cos, sin, noise } from "./tissue";
import { type Section, scatter } from "./cells";

// Both organs are illustrations in the OpenEar cast's millimetre frame.
// Keep the two maculae on the floor and medial wall respectively. The
// patches and their crystals are exaggerated to survive a whole-ear view.
export function addSacs(d: Section) {
  const surfaces: T.Mesh[] = [];
  function sac(name: string, tint: number, position: (x: number, y: number, z: number) => T.Vector3) {
    const g = new T.SphereGeometry(1, 56, 40);
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const q = position(p.getX(i), p.getY(i), p.getZ(i));
      p.setXYZ(i, q.x, q.y, q.z);
    }
    g.computeVertexNormals();
    const cover = tissue(tint, "fluid", 0.26, 11, 0.014);
    cover.transparent = true;
    cover.opacity = 0.33;
    cover.depthWrite = false;
    surfaces.push(d.add(name, new T.Mesh(g, cover)));
  }
  // The two ampullae at the top and three other duct openings all meet the utricle.
  const axis = new T.CatmullRomCurve3([
    v3(2.08, 3.86, -2.11),
    v3(2.5, 3.38, -2.68),
    v3(2.85, 2.93, -3.66),
    v3(2.89, 2.09, -4.85),
    v3(2.76, 1.26, -5.35),
    v3(2.61, 0.42, -5.66),
    v3(2.47, -0.225, -5.96),
  ]);
  const up = v3(0, 1, 0);
  sac("utricle", 0x41ccc3, (x, y, z) => {
    const t = (1 - y) / 2,
      c = axis.getPointAt(t),
      tangent = axis.getTangentAt(t);
    const across = tangent.clone().cross(up).normalize();
    const height = tangent.cross(across);
    const r = 1 - 0.49 * t;
    return c.addScaledVector(across, x * r * 1.372).addScaledVector(height, z * r * (z < 0 ? 0.732 : 1.26));
  });
  sac("saccule", 0xf59873, (x, y, z) =>
    v3(
      3.87 + 0.841 * x + 0.104 * z,
      1.15 + 1.102 * y - 0.17 * y * y,
      -3.13 + 1.178 * z - 0.114 * x + 0.11 * sin(3 * y),
    ),
  );
  function macula(saccule: boolean) {
    const id = saccule ? "saccule" : "utricle";
    const table = (u: number, v: number, w: number) => {
      if (saccule)
        return v3(
          4.442 - 0.237 * u * u - 0.186 * v * v - 0.11 * v - w,
          1.017 + u * 0.843 + 0.079 * v,
          -3.149 + v * 0.671 + 0.11 * sin(3 * u),
        );
      return v3(
        2.786 + u * 0.745 + 0.106 * v,
        2.331 + 0.279 * v + 0.129 * u * u + 0.087 * v * v + w,
        -3.676 + v * 0.785 - 0.225 * u,
      );
    };
    const section = new T.SphereGeometry(1, 42, 25);
    const p = section.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const a = table(p.getX(i), p.getZ(i), 0.091 * p.getY(i));
      p.setXYZ(i, a.x, a.y, a.z);
    }
    section.computeVertexNormals();
    const base = tissue(saccule ? 0xf16b38 : 0x2fcbbc, "vessel", 0.31, 16, 0.021);
    base.side = T.DoubleSide;
    surfaces.push(d.add(id, new T.Mesh(section, base)));
    const stones = scatter(
      d,
      id,
      new T.IcosahedronGeometry(1),
      tissue(saccule ? 0xffc77e : 0xfff0bf, "vessel", 0.31, 17, 0.012),
      193,
    );
    for (let i = 0; i < 182; i++) {
      const r = 0.97 * Math.sqrt((i + 0.5) / 182);
      const a = i * pi * (3 - Math.sqrt(5)),
        u = r * cos(a),
        v = r * sin(a);
      const b = table(u, v, 0.043 + 0.087 * Math.sqrt(1 - r * r));
      const s = 0.054 + 0.02 * noise(i + 9);
      stones.put(b.x, b.y, b.z, s, s * 0.79, s * 1.22, pi * noise(i), pi * noise(i * 5));
    }
    stones.end();
    surfaces.push(stones.mesh);
  }
  macula(false);
  macula(true);
  return surfaces;
}
