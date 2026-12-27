import * as T from "three";
import { diorama, sheet, tissue, noise, sin, cos, pi, smooth, v3, type InteriorScene } from "./tissue";
import { scatter, smallBall, spot, type Section } from "./cells";
import { betaFusion } from "./betaFusion";
import { floor, front } from "./betaPacket";
import { vasopressinShape } from "./v2";
import { isletCapillary } from "./isletCapillary";

// A cut surface through a swelling on the axon. The line of the cut
// follows the same plane as the exposed granule at the vessel face.
function ending(s: Section) {
  const wall = sheet(86, 82);
  const lip = scatter(s, "terminal", smallBall(), tissue(0xf4b56c, "vessel", 0.37, 5, 0.036), 184);
  const form = (u: number, a: number) => {
    const taper = smooth(0.46, 0.866, u);
    const r = 9.4 + 1.87 * sin(pi * u * 1.27) - 6.51 * taper;
    const x = 3.15 * taper + (0.51 * sin(a * 3 + 5 * u) + 0.31 * sin(9 * a - 6 * u)) * sin(pi * u);
    return v3(
      x + (r + 0.25 * sin(a + u * 7) * sin(u * pi)) * cos(a),
      floor + 13.32 * u + 0.39 * sin(a * 4 + u * 6) * sin(pi * u),
      front - (8 + 1.17 * sin(pi * u) - 5.84 * taper) * sin(a),
    );
  };
  for (let i = 0; i <= wall.rows; i++) {
    const u = i / wall.rows;
    for (let j = 0; j <= wall.columns; j++) {
      const a = (pi * j) / wall.columns,
        k = i * (wall.columns + 1) + j;
      const p = form(u, a);
      wall.points.setXYZ(k, p.x, p.y, p.z);
      const c = 0.92 - 0.57 * sin(a) + 0.09 * cos(1.3 * p.x + u * 6);
      wall.color.setXYZ(k, c, c * 0.94, c * 0.91);
      if (!j || j === wall.columns) lip.put(p.x, p.y, p.z, 0.122, 0.148, 0.124);
    }
  }
  lip.end();
  wall.finish();
  const paint = tissue(0xd07948, "mucosa", 0.42, 3.8, 0.11);
  s.add("terminal", new T.Mesh(wall.g, paint));
  // Fibres fan into the swelling and pass behind the storage granules.
  const line = tissue(0xdca45b, "vessel", 0.4, 7, 0.018);
  const strands: T.CatmullRomCurve3[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (pi * (i + 0.72)) / 10;
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 28 }, (_, j) => {
        const u = 1 - (j / 27) * (0.58 + noise(i + 0.44) * 0.34);
        const p = form(u, a + 0.083 * sin(j * 0.43 + i));
        p.x *= 0.94;
        p.z += 0.126 + 0.115 * cos(i + j * 0.31);
        return p;
      }),
    );
    s.add("terminal", new T.Mesh(new T.TubeGeometry(path, 48, 0.053 + 0.037 * noise(i * 0.74), 7), line));
    strands.push(path);
  }
  const sacs = scatter(
    s,
    "terminal",
    new T.SphereGeometry(1, 24, 17),
    tissue(0x9ba99a, "fluid", 0.4, 4, 0.071),
    54,
  );
  const cores = scatter(
    s,
    "terminal",
    new T.SphereGeometry(1, 18, 13),
    tissue(0x186860, "fluid", 0.39, 12, 0.08),
    54,
  );
  const granules = [
    [-7.62, 3.7, -0.92, 1.68],
    [-7.08, 6.78, -2.14, 1.2],
    [2.95, 4.17, -0.77, 1.54],
    [6.32, 3.07, -1.24, 1.28],
    [6.24, 6.61, -1.93, 1.71],
    [1.92, 8.12, -0.72, 1.21],
    [3.39, 10.97, -0.49, 1.12],
  ];
  // Keep the reserve sacs inside the taper and clear of the illustrated
  // docking path. The curved back stays visible through the gaps.
  for (let i = 0; i < 480 && granules.length < 36; i++) {
    const y = 1.88 + 8.43 * noise(i * 1.24 + 76),
      r = 0.49 + noise(i + 127) * 0.63;
    const x = -9 + 18 * noise(13 + i * 0.371),
      z = -1.6 - 3.51 * noise(5 + i * 0.871);
    const high = (y + r - floor) / 13.32;
    const edge = form(high, x < 0 ? pi : 0);
    if ((edge.x - x) * Math.sign(x) < r + 0.84) continue;
    if (Math.hypot(x + 2.4, Math.max(0, y - 6.52), z - front) < 3.54 + r) continue;
    if (granules.some(([a, b, c, h]) => Math.hypot(x - a, y - b, z - c) < h + r + 0.12)) continue;
    granules.push([x, y, z, r]);
  }
  for (const [x, y, z, r] of granules) {
    sacs.put(x, y, z, r, r * 0.96, r * 0.87);
    cores.put(x + 0.014, y, z + 0.58 * r, 0.74 * r, 0.71 * r, 0.54 * r);
  }
  sacs.end();
  cores.end();
  const flash = scatter(s, "terminal", smallBall(), spot(0xffce67, 1.5), 196);
  const p = v3();
  return (t: number, quiet: boolean) => {
    const light = quiet ? 0 : smooth(0, 0.05, t) * (1 - smooth(0.136, 0.216, t));
    line.emissive.set(0xeb8117).multiplyScalar(0.36 * light);
    paint.emissive.set(0xff721b).multiplyScalar(0.13 * light);
    if (light > 0) {
      for (const path of strands) {
        for (let i = 0; i < 20; i++) {
          const at = t * 6.32 - i * 0.013;
          if (at < 0 || at > 1) continue;
          path.getPointAt(at, p);
          flash.put(p.x, p.y, p.z + 0.1, (0.154 - i * 0.005) * light);
        }
      }
    }
    flash.end();
  };
}

export function adhReleaseScene(): InteriorScene {
  const scene = diorama(),
    impulse = ending(scene),
    fuse = betaFusion(scene, true);
  const peptide = vasopressinShape();
  peptide.computeBoundingSphere();
  const scale = 2.67 / peptide.boundingSphere!.radius;
  const enter = isletCapillary(scene, peptide.scale(scale, scale, scale)),
    follow = v3();
  return {
    ...scene,
    follow,
    update(_f, _dt, _breath, target, _open, t = 0.468, _delay, d) {
      const quiet = !!d?.blocked;
      impulse(t, quiet);
      fuse(t, quiet);
      follow.copy(enter(t, quiet));
      scene.focus(target);
    },
  };
}
