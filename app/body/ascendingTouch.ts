import * as T from "three";
import { type BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { v3 } from "./tissue";
import { plantarRoot } from "./nerveGeometry";
import { ascent } from "./plantarSignal";

export const toeArea = (sign: number) =>
  sign === 1 ? v3(-4.67, 1693.09, -64.91) : v3(3.88, 1692.02, -62.57);
export const footRelay = (sign: number) => v3(-0.7 - 14.5 * sign, 1628, -26.5);
export const firstRelay = (sign: number) => v3(-0.7 + 1.83 * sign, 1562, -40.8);

// Illustrative centreline fitted along the posterior portion of FJ4426.
// Dorsal column fibres from the leg travel medial to those from the hand.
export function dorsalPath(sign: number, start: T.Vector3) {
  const points = [
    [1175, -51.2],
    [1195, -56.5],
    [1215, -61.6],
    [1235, -65.7],
    [1255, -69.3],
    [1275, -71.5],
    [1295, -72.7],
    [1315, -73.1],
    [1335, -71.2],
    [1355, -69.1],
    [1375, -64.5],
    [1395, -58.5],
    [1415, -51.7],
    [1435, -43.6],
    [1455, -36.5],
    [1475, -32.4],
    [1495, -33.6],
    [1515, -38.1],
    [1535, -41.3],
    [1551, -42.3],
  ];
  return [start, ...points.map(([y, z]) => v3(-0.7 + 1.47 * sign, y, z)), firstRelay(sign)];
}

type Add = (id: string, g: T.BufferGeometry, kind: number, sign: number) => void;
export function ascendingTouch(body: BodyMeshes, add: Add) {
  for (const s of [1, -1]) {
    const line = (key: string, points: T.Vector3[], r: number, from: number, to: number) => {
      const path = new T.CatmullRomCurve3(points);
      const g = new T.TubeGeometry(path, Math.max(24, points.length * 7), r, 10);
      const uv = g.getAttribute("uv");
      const a = Float32Array.from({ length: uv.count }, (_, i) => T.MathUtils.lerp(from, to, uv.getX(i)));
      g.setAttribute("arrival", new T.BufferAttribute(a, 1));
      add(key, g, 1, s);
    };
    const relay = (
      key: string,
      g: T.BufferGeometry,
      center: T.Vector3,
      at: number,
      range: number,
      kind: number,
    ) => {
      const p = g.getAttribute("position");
      const distance = Float32Array.from({ length: p.count }, (_, i) =>
        v3().fromBufferAttribute(p, i).distanceTo(center),
      );
      const a = distance.map((d) => (d > range ? 1.4 : at + (0.038 * d) / range));
      g.setAttribute("arrival", new T.BufferAttribute(a, 1));
      add(key, g, kind, s);
    };
    const pos = (x: number, y: number, z: number) => v3(-0.7 + s * x, y, z);
    const roots = plantarRoot(s);
    line("cauda-equina", roots, 0.81, ascent.root, ascent.cord);
    const first = firstRelay(s),
      second = footRelay(s),
      end = toeArea(s);
    line("cord", dorsalPath(s, roots[roots.length - 1]), 0.76, ascent.cord, ascent.medulla);
    relay(
      "crossing",
      new T.SphereGeometry(1, 22, 16).scale(1.48, 2.8, 1.72).translate(first.x, first.y, first.z),
      first,
      ascent.medulla - 0.015,
      3,
      2,
    );
    // One incoming cell, then a crossed relay in the brainstem.
    const middle = pos(0, 1568, -30);
    line(
      "crossing",
      [first, pos(4.15, 1564, -38.3), pos(4.33, 1566, -34), middle],
      0.84,
      ascent.medulla + 0.018,
      ascent.crossed,
    );
    line(
      "crossing",
      [
        middle,
        pos(-2.7, 1570, -28.8),
        pos(-3.4, 1579, -25.5),
        pos(-7.21, 1596, -20.6),
        pos(-11.34, 1610, -19.8),
        pos(-12.86, 1621, -23.4),
        second,
      ],
      0.92,
      ascent.crossed,
      ascent.relay,
    );
    relay(
      "relay",
      refine(body.structures.get(s === 1 ? "FJ1827" : "FJ1782")!, 1),
      second,
      ascent.relay,
      13,
      2,
    );
    for (let j = -2; j <= 2; j++) {
      const offset = j * 0.91;
      line(
        "relay",
        [
          second,
          pos(-21, 1636, -27 + offset * 0.41),
          pos(-25.36, 1648, -31 + offset * 0.65),
          pos(-21.9, 1665, -41 + offset * 0.85),
          pos(-10.45 + offset, 1680, -50.85 + offset),
          end.clone().add(v3(offset * 0.66, offset * 0.56, offset * 1.5)),
        ],
        !j ? 0.67 : 0.34,
        ascent.relay + 0.024,
        ascent.cortex,
      );
    }
    relay(
      "cortex",
      refine(body.structures.get(s === 1 ? "FJ1798" : "FJ1797")!, 1),
      end,
      ascent.cortex,
      14.6,
      3,
    );
  }
}
