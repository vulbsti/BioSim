import * as T from "three";
import { v3, tissue, sheet, pi, sin, cos, noise } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import { bore, type Stroke, inletX, outletX } from "../simulation/collector";
const half = 17.5;
function thickness(r: number) {
  // Thicken the cut face during contraction.
  return 0.64 * Math.sqrt(3.25 / r);
}
export function vesselWall(d: Section) {
  const layer = (id: string, rows: number, cols: number, paint: T.MeshStandardMaterial) => {
    const net = sheet(rows, cols);
    d.add(id, new T.Mesh(net.g, paint));
    return net;
  };
  const sides = [
    layer("lining", 174, 62, tissue(0x719da9, "vessel", 0.32, 3.6, 0.049)),
    layer("wall", 174, 62, tissue(0xf69274, "muscle", 0.4, 2.3, 0.039)),
  ];
  const cut = [-1, 1].map(() => layer("wall", 174, 7, tissue(0xed9f76, "edge", 0.4, 2.36, 0.061)));
  const nuclei = scatter(d, "lining", smallBall(), tissue(0x51768b, "vessel", 0.41, 5, 0.01), 540);
  const ring = scatter(d, "wall", smallBall(), tissue(0x9b5258, "vessel", 0.42, 4, 0.022), 880);
  // The opening takes away the anterior arc. The far surface stays in view.
  return (s: Stroke, opening: number) => {
    const angle = pi * 0.527 * opening;
    for (let i = 0; i <= sides[0].rows; i++) {
      const x = -half + (2 * half * i) / sides[0].rows;
      const r = bore(x, s),
        thick = thickness(r);
      for (let j = 0; j <= sides[0].columns; j++) {
        const a = angle + ((2 * pi - 2 * angle) * j) / sides[0].columns;
        const k = i * (sides[0].columns + 1) + j;
        const detail = 0.011 * cos(8 * a + 2.4 * x) + 0.023 * sin(6 * x + 2 * sin(3 * a));
        const band = sin(2 * pi * x * 0.997 + 1.3 * sin(a * 2) + 0.3 * cos(5 * a - x));
        const R = r + thick + detail + 0.053 * band;
        sides[0].points.setXYZ(k, x, r * sin(a), r * cos(a));
        sides[1].points.setXYZ(k, x, R * sin(a), R * cos(a));
        sides[1].color.setXYZ(k, 0.92 + 0.08 * band, 0.83 + 0.18 * band, 0.87 + 0.12 * band);
      }
      for (let j = 0; j <= cut[0].columns; j++) {
        const f = j / cut[0].columns,
          rr = r + f * thick;
        for (let h = 0; h < 2; h++) {
          const k = i * (cut[h].columns + 1) + j;
          cut[h].points.setXYZ(k, x, (h ? -1 : 1) * rr * sin(angle), rr * cos(angle));
          const stria = 0.96 + 0.09 * sin(35 * f + 0.2 * sin(x * 4));
          cut[h].color.setXYZ(
            k,
            f < 0.17 ? 0.64 : stria,
            f < 0.17 ? 1.19 : f > 0.73 ? 0.93 : 0.64 * stria,
            f < 0.17 ? 1.57 : stria,
          );
        }
      }
    }
    for (const net of [...sides, ...cut]) net.finish();
    for (let i = 0; i < 840; i++) {
      const a = (((i + noise(i) * 0.97) % 15) * 2 * pi) / 15;
      if (a < angle + 0.04 || a > 2 * pi - angle - 0.04) continue;
      const x = -17.3 + (Math.floor(i / 15) + 0.96 * noise(2 * i)) * 0.62;
      const r = bore(x, s);
      const outer = r + thickness(r);
      const y = sin(a),
        z = cos(a);
      ring.put(x, y * outer, z * outer, 0.071, 0.352, 0.071, 0.12 * sin(i), -a, 0);
      if (i % 2)
        nuclei.put(
          x,
          (r - 0.026) * y,
          (r - 0.026) * z,
          0.14 + 0.106 * noise(i - 1),
          0.087,
          0.04,
          0.16 * sin(i),
          -a,
          0,
        );
    }
    ring.end();
    nuclei.end();
  };
}
// Each valve has two sails. The upstream edge follows the wall. The two
// free edges share both commissures and meet along a line when shut.
export function leaflet(tip: number, side: number, u: number, w: number, s: Stroke, open: number) {
  const theta = w * pi * 0.5;
  const a = cos(theta);
  const x = tip - (1 - u) * 3.63 * a;
  const r = bore(x, s);
  const reach = (1 - u) ** 0.79 + open * 0.81 * u + 0.088 * sin(pi * u) * (1 - open);
  return v3(x, side * r * a * reach, r * sin(theta));
}
export function valves(d: Section) {
  const sails = [inletX, outletX].flatMap((tip, index) =>
    [-1, 1].map((side) => {
      const name = index ? "outlet" : "inlet";
      const net = sheet(32, 54),
        hem = sheet(54, 8);
      const lining = tissue(0xffcf9d, "vessel", 0.28, 3.9, 0.032);
      lining.vertexColors = true;
      lining.emissive.setHex(0x361e0c);
      d.add(name, new T.Mesh(net.g, lining));
      d.add(name, new T.Mesh(hem.g, tissue(0xffe7b6, "fluid", 0.21, 2.9, 0.023)));
      return (s: Stroke) => {
        const open = index ? s.outlet : s.inlet;
        for (let j = 0; j <= net.columns; j++) {
          const w = (2 * j) / net.columns - 1;
          for (let i = 0; i <= net.rows; i++) {
            const u = i / net.rows,
              k = i * (net.columns + 1) + j;
            const pt = leaflet(tip, side, u, w, s, open);
            const f = 0.94 + 0.098 * sin(38 * w + 0.62 * cos(5 * u)) - 0.21 * (1 - u);
            net.points.setXYZ(k, pt.x, pt.y, pt.z);
            net.color.setXYZ(k, f, f, f + 0.075);
            if (i === net.rows)
              for (let h = 0; h <= hem.columns; h++) {
                const a = (2 * pi * h) / hem.columns;
                hem.points.setXYZ(
                  j * (hem.columns + 1) + h,
                  pt.x + 0.056 * cos(a),
                  pt.y + side * (0.052 + 0.054 * sin(a)),
                  pt.z,
                );
              }
          }
        }
        net.finish();
        hem.finish();
      };
    }),
  );
  return (s: Stroke) => {
    for (const move of sails) move(s);
  };
}
