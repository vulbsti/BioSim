import * as T from "three";
import { v3, noise, tissue, sin, cos } from "./tissue";
import { scatter, smallBall, disc, type Section } from "./cells";
import { glandX } from "./colonCrypts";

// Widened examples of the vessels between adjacent crypts. The loops
// connect to a subepithelial arcade around each gland. This is a section,
// so the feeder and draining ends meet the lower cut surface.
export const betweenCrypts = [-26, 26];
export const loopRadius = 3.04;
export function capillaryLoop(i: number) {
  const cx = betweenCrypts[i];
  const z = -2 + i * 0.45;
  return new T.CatmullRomCurve3([
    v3(cx - 5, -47.5, -5),
    v3(cx - 4.7, -32, z - 1.5),
    v3(cx - 5.4, -20, z + 0.23),
    v3(cx - 4, -8, z - 0.5),
    v3(cx - 5, 2, z),
    v3(cx - 3.85, 6.3, z),
    v3(cx, 8.1, z),
    v3(cx + 4, 6, z),
    v3(cx + 5.6, 0.4, z - 0.4),
    v3(cx + 5.3, -15, z),
    v3(cx + 4, -29, z - 1),
    v3(cx + 5.5, -40, z + 0.15),
    v3(cx + 6, -54.5, -1),
  ]);
}
export function capillaries(d: Section) {
  const blood = scatter(d, "blood", disc(18), tissue(0xb70e21, "vessel", 0.285, 1.8, 0.062), 128);
  const nuclei = scatter(d, "blood", smallBall(), tissue(0x8e2c3c, "vessel", 0.32), 190);
  const endothelium = tissue(0xf79079, "vessel", 0.37, 1.65, 0.052);
  endothelium.transparent = true;
  endothelium.opacity = 0.31;
  endothelium.depthWrite = false;
  const lip = tissue(0xa73435, "vessel", 0.34, 1.93, 0.089);
  const curves = betweenCrypts.map((cx, i) => {
    const path = capillaryLoop(i);
    const wall = d.add("blood", new T.Mesh(new T.TubeGeometry(path, 104, loopRadius, 22), endothelium));
    wall.renderOrder = 1;
    for (const side of [-1, 1]) {
      const edge = [];
      for (let j = 0; j <= 80; j++) {
        const u = j / 80,
          p = path.getPointAt(u),
          a = path.getTangentAt(u);
        const r = side * (2.86 + 0.16 * sin(u * 45 + 0.7 * i));
        p.addScaledVector(v3(a.y, -a.x, 0), r);
        edge.push(p);
        if (j % 6 === 1) nuclei.put(p.x, p.y, p.z, 0.45, 1.45, 0.45, -Math.atan2(a.x, a.y));
      }
      d.add("blood", new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(edge), 96, 0.48, 6), lip));
    }
    return path;
  });
  nuclei.end();
  // The back half of the plexus remains visible in a deep section.
  const branches = tissue(0xb43942, "vessel", 0.32, 1.45);
  for (const cx of glandX) {
    const arc = new T.CatmullRomCurve3([
      v3(cx - 26, 8.1, cx === -52 ? -12 : -2),
      v3(cx - 22, 8.9, -13),
      v3(cx - 13, 8, -19),
      v3(cx + 1, 8.4, -23),
      v3(cx + 15, 8.75, -18),
      v3(cx + 23, 7.6, -11),
      v3(cx + 26, 8.1, cx === 52 ? -12 : -2),
    ]);
    d.add("blood", new T.Mesh(new T.TubeGeometry(arc, 50, 1.95, 10), branches));
  }
  const trunks = [-1, 1].map((direction) => {
    const y = direction < 0 ? -54.5 : -47.5,
      z = direction < 0 ? -1 : -5;
    const join = direction < 0 ? 6 : -5;
    const path = new T.CatmullRomCurve3([
      v3(-83, y + 2, z - 10),
      v3(-58, y + 0.9, z - 0.4),
      v3(-26 + join, y, z),
      v3(0, y - 0.9, z + 1),
      v3(26 + join, y, z),
      v3(59, y + 0.65, z - 0.65),
      v3(83, y - 1.4, z - 11),
    ]);
    const vessel = d.add("blood", new T.Mesh(new T.TubeGeometry(path, 84, 3.38, 14), endothelium));
    vessel.renderOrder = 1;
    return path;
  });
  return (t: number) => {
    for (const [j, path] of trunks.entries())
      for (let i = 0; i < 28; i++) {
        const s = (i / 28 + noise(i + 8) * 0.016 + t * 0.123) % 1;
        const p = path.getPointAt(j === 0 ? 1 - s : s);
        blood.put(
          p.x,
          p.y + 0.4 * sin(22 * s + i),
          p.z,
          2.63,
          3.1,
          2.55,
          1.55 + 0.27 * cos(i + t),
          0.51 + 0.63 * sin(i * 2.1 + s * 5),
        );
      }
    for (const [j, path] of curves.entries())
      for (let i = 0; i < 19; i++) {
        const u = (i / 19 + j * 0.2 + noise(i) * 0.007 + t * (0.146 + 0.016 * j)) % 1;
        const a = path.getTangentAt(u),
          p = path.getPointAt(u);
        const roll = 0.936 + 0.464 * sin(15 * u + 2 * i);
        blood.put(
          p.x + 0.33 * a.y + 0.091 * cos(i),
          p.y - 0.33 * a.x,
          p.z - 0.22,
          2.04,
          3.42,
          2.16,
          -Math.atan2(a.x, a.y) + 0.12 * cos(6 * u + i),
          roll,
          0.31 * sin(i + 10 * u),
        );
      }
    blood.end();
  };
}
