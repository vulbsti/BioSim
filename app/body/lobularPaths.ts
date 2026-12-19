import * as T from "three";
import { v3, noise, pi, cos, sin } from "./tissue";

// One enlarged histological section. Positions are for drawing, not
// micrometres. Adjacent portal tracts share the surrounding parenchyma.
const axis = v3(0, 0, 1);
export const tractAngle = (i: number) => (i * pi) / 3 + 0.046 * sin(i * 7.91);
export function tractAt(i: number, x: number, y: number, z = 0) {
  return v3(x, y, z).applyAxisAngle(axis, tractAngle(i));
}
export function openings(i: number) {
  return {
    portal: tractAt(i, 53, -1.9),
    artery: tractAt(i, 50.3, -8.7),
    bile: tractAt(i, 51.7, 5.3),
  };
}
export const centralRadius = 7.45;
export const bed = (x: number, y: number) =>
  0.41 * sin(0.18 * x - 0.12 * y) + 0.19 * sin(0.61 * y + 0.16 * x) + 0.23 * cos(0.27 * x - 0.43 * y);
export type Flow = { curve: T.CatmullRomCurve3; role: "portal" | "artery" | "bile"; width: number };

export function lobularPaths() {
  const paths: Flow[] = [];
  for (let i = 0; i < 6; i++) {
    const o = openings(i);
    function arc(lane: number, r: number, j: number) {
      const a = 0.263 * lane + 0.034 * sin(0.29 * r + 2.51 * i + 0.34 * lane);
      const p = tractAt(i, r * cos(a), r * sin(a) + 0.83 * (noise(243 * i + j + 203.7 * lane) - 0.5));
      p.z = bed(p.x, p.y);
      return p;
    }
    function route(points: T.Vector3[], role: Flow["role"], width: number) {
      const curve = new T.CatmullRomCurve3(points);
      paths.push({ curve, role, width });
    }
    // Venous blood and arterial blood join upstream of the central vein.
    // The branches meet in shared segments, with irregular cross-connections.
    for (let m = 0; m < 4; m++) {
      const lane = m - 1.5;
      const trunk = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((j) => arc(lane, 39.1 - j * 3.94, j));
      const outer = arc(lane * 0.73, 44.3, 41);
      const join = tractAt(i, 47.1, 3 * lane, 0.08);
      const sink = trunk.at(-1)!.clone().multiplyScalar(0.49);
      sink.z = -2.6;
      const inlet = o.portal.clone();
      inlet.z = -1.97;
      inlet.x += (join.x - inlet.x) * 0.37;
      inlet.y += (join.y - inlet.y) * 0.37;
      route([inlet, join, outer, ...trunk, sink], "portal", 1.07 + 0.18 * noise(i * 421 + m));
      if (m < 2)
        route(
          [o.artery.clone().setZ(-1.11), tractAt(i, 47, -6.9 + m * 1.8), m === 0 ? outer : join],
          "artery",
          0.8,
        );
      if (m === 0 || m === 3) {
        const side = m === 0 ? -1 : 1;
        route(
          [inlet, tractAt(i, 47, 8 * side), arc(1.83 * side, 44, 8), arc(1.92 * side, 36, 15), trunk[3]],
          "portal",
          0.82,
        );
      }
      if (m < 3) {
        const j = 1 + Math.floor(noise(i + 25 * m) * 3);
        route(
          [
            trunk[j],
            arc(lane + 0.5, 39.1 - (j + 0.63) * 3.94, 49),
            arc(lane + 1, 39.1 - (j + 1) * 3.94, j + 1),
          ],
          "portal",
          0.74,
        );
      }
    }
    // Bile starts between hepatocytes. The fine channels join a small
    // ductule at the outer edge, separated in depth from the sinusoids.
    for (let m = 0; m < 4; m++) {
      const lane = m - 1;
      const branch = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => {
        const p = arc(lane + 0.036 * sin(2 * j + i), 11 + 4.14 * j + noise(i * 33 + j), 12 + j);
        p.z += 1.42;
        return p;
      });
      const last = branch.at(-1)!;
      const root = tractAt(i, 46, 4.35, 1.3);
      const end = o.bile.clone();
      end.z = -1.42;
      route(
        [
          ...branch,
          tractAt(i, 41, last.clone().applyAxisAngle(axis, -tractAngle(i)).y * 0.79 + 1.8, 1.52),
          root,
          end,
        ],
        "bile",
        0.29,
      );
      for (let n = 1; n <= 5; n += 2) {
        const sprig = arc(lane + (n === 3 ? -0.27 : 0.27), 10.4 + 4.25 * n, 51 + n);
        sprig.z += 1.39;
        route([sprig, branch[n]], "bile", 0.16);
      }
    }
  }
  return paths;
}
