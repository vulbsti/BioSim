import * as T from "three";
import { type Section, scatter, smallBall, spot } from "./cells";
import { sheet, v3, tissue, noise, sin, cos, smooth, pi, sat } from "./tissue";
import type { parietalAt } from "../simulation/parietal";

type Event = ReturnType<typeof parietalAt>;
// Centre lines in a section. Each child starts on its parent's channel.
// Distance along the tree drives a travelling highlight toward the gland.
function branch(base: number, ...points: number[][]) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y]) => v3(x, y)));
  const length = curve.getLength();
  return { curve, length, base };
}
const throat = branch(0, [0.4, 35], [-0.8, 25], [1, 15]);
const left = branch(throat.length, [1, 15], [-5, 13], [-14, 8], [-16, -2], [-14, -14], [-20, -22]);
const right = branch(throat.length, [1, 15], [9, 11], [16, 4], [18, -4], [14, -16], [6, -23], [-6, -24]);
const channels = [
  throat,
  left,
  right,
  branch(37, [-14, 8], [-21, 7], [-22, 0.5], [-28, -6]),
  branch(45, [18, -4], [25, -2], [28, -8], [24, -15]),
];
const sample = channels.flatMap(({ curve, base, length }) => {
  const n = Math.ceil(length * 2.7);
  return curve.getSpacedPoints(n).map((p, i) => ({ x: p.x, y: p.y, at: base + (length * i) / n }));
});
export function closest(x: number, y: number) {
  let d = 1e4,
    at = 0;
  for (const p of sample) {
    const dx = p.x - x,
      dy = p.y - y,
      ds = dx * dx + dy * dy;
    if (ds < d) {
      d = ds;
      at = p.at;
    }
  }
  return { d: Math.sqrt(d), at };
}
export function span(y: number) {
  const v = (y + 2) / 36;
  return (
    34.5 *
    (1 - 0.36 * v) *
    Math.pow(Math.max(0.0001, 1 - v * v), 0.37) *
    (1 + 0.02 * sin(y * 0.38) + 0.014 * cos(y * 0.8))
  );
}
const drift = (y: number) => 0.8 * sin(y * 0.167) + 0.35 * cos(y * 0.38);
function relief(x: number, y: number) {
  return (
    0.72 * cos(x * 0.18) * sin(y * 0.167) + 0.34 * sin(0.45 * x + 0.14 * y) + 0.21 * cos(0.67 * x - 0.22 * y)
  );
}
const width = (y: number, m: number) => 1.8 + 0.5 * smooth(15, 33, y) + m * (3.15 + 0.4 * sin(y * 0.45));

export function canaliculus(d: Section) {
  const skin = sheet(212, 216),
    side = sheet(137, 53);
  const count = skin.points.count;
  const distances = new Float32Array(count),
    h = new Float32Array(count),
    flow = new Float32Array(count),
    grain = new Float32Array(count);
  for (let i = 0, k = 0; i <= skin.rows; i++) {
    const y = (71.18 * i) / skin.rows - 38;
    for (let j = 0; j <= skin.columns; j++, k++) {
      const x = drift(y) + span(y) * ((j * 2) / skin.columns - 1);
      const p = closest(x, y);
      distances[k] = p.d;
      flow[k] = p.at * 0.56;
      h[k] = relief(x, y) + 0.17 * noise(k);
      grain[k] = 0.7 + 0.24 * noise(k) + 0.19 * sin(0.3 * y + 0.28 * x);
      skin.points.setXYZ(k, x, y, 0);
    }
  }
  d.add("channel", new T.Mesh(skin.g, tissue(0xffffff, "edge", 0.39, 3.8, 0.08)));
  for (let i = 0, k = 0; i <= side.rows; i++) {
    const y = (71.18 * i) / side.rows - 38;
    for (let j = 0; j <= side.columns; j++, k++) {
      const angle = (j * pi) / side.columns;
      const x = drift(y) + cos(angle) * span(y);
      side.points.setXYZ(k, x, y, relief(x, y) - 0.62 * span(y) * sin(angle));
      side.color.setXYZ(k, 0.54, 0.22, 0.16);
    }
  }
  side.finish();
  d.add("channel", new T.Mesh(side.g, tissue(0xf2a183, "edge", 0.41, 3.8, 0.08)));
  const rim = spot(0xf89875, 0.015);
  for (const s of [-1, 1]) {
    const contour = new T.CatmullRomCurve3(
      Array.from({ length: 123 }, (_, i) => {
        const y = (i / 122) * 71.18 - 38,
          x = drift(y) + s * span(y);
        return v3(x, y, relief(x, y) + 0.14);
      }),
    );
    d.add("channel", new T.Mesh(new T.TubeGeometry(contour, 179, 0.67, 8, false), rim));
  }
  const edge = scatter(d, "pump", smallBall(), spot(0xf19b78, 0.05), 752);
  const tipPaint = spot(0xffd388, 0.32);
  const tip = scatter(d, "pump", smallBall(), tipPaint, 804);
  const ves = scatter(d, "reserve", smallBall(), spot(0x57958d, 0.09), 200);
  const rimSac = scatter(d, "reserve", new T.TorusGeometry(0.85, 0.225, 6, 17), spot(0x95dfb8, 0.1), 200);
  const brush = channels.flatMap(({ curve, length }, k) => {
    const n = Math.floor(length * 1.45),
      rows = [];
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        const index = i + (s > 0 ? 377 : 0) + 1301 * k;
        const u = (i + 0.29 * noise(index)) / n,
          p = curve.getPointAt(u),
          v = curve.getTangentAt(u);
        const x = s * v.y,
          y = -s * v.x;
        const side = width(p.y, 1);
        if (
          closest(p.x + x * side, p.y + y * side).d < side - 0.53 ||
          Math.abs(p.x + x * side) > span(p.y + y * side) - 0.65 ||
          p.y > 33
        )
          continue;
        rows.push({ x: p.x, y: p.y, u: x, v: y, angle: Math.atan2(y, x), index });
      }
    return rows;
  });
  function update(e: Event) {
    const { t, acid, membrane: m } = e;
    const positions = skin.points.array,
      colors = skin.color.array;
    const phase = t * 72;
    for (let i = 0, k = 0; i <= skin.rows; i++) {
      const w = width((71.18 * i) / skin.rows - 38, m);
      for (let j = 0; j <= skin.columns; j++, k++) {
        const delta = distances[k] / w;
        const r = 1 - smooth(0.06, 1.04, delta),
          rim = smooth(0.72, 1.03, delta) * smooth(1.33, 1.03, delta);
        const g = grain[k];
        const ink =
          acid *
          (0.69 + 0.33 * sin(flow[k] + phase) + 0.13 * sin(1.6 * flow[k] + phase * 1.6)) *
          smooth(1.2, 0.56, delta) *
          smooth(0, 9, flow[k] + 12 * e.outlet);
        positions[3 * k + 2] = h[k] * (1 - 0.76 * r) - (2 + 1.6 * m) * r + rim * 0.32;
        colors[3 * k] = g * (0.49 - 0.45 * r + 0.26 * rim) + ink;
        colors[3 * k + 1] = g * (0.127 - 0.102 * r + 0.094 * rim) + 0.47 * ink;
        colors[3 * k + 2] = g * (0.106 - 0.057 * r + 0.067 * rim) + 0.04 * ink;
      }
    }
    skin.finish();
    tipPaint.color.set(e.acid > 0 ? 0xffc963 : 0xacdfc5);
    tipPaint.emissiveIntensity = 0.05 + e.acid * 0.57;
    for (const { x, y, u, v, angle, index } of brush) {
      const w = width(y, m),
        a = angle + 0.31 * sin(index);
      const len = (0.56 + noise(index) * 0.49) * (0.62 + 0.81 * m);
      const r = w - 0.66 * len;
      const px = x + r * u,
        py = y + r * v,
        pz = relief(px, py) + 0.19 + 0.22 * noise(index + 2);
      edge.put(px, py, pz, len, 0.265, 0.29, a, 0, -0.11);
      const threshold = noise(index + 5);
      if (threshold < 0.17 + 0.8 * m)
        tip.put(px - 0.79 * len * cos(a), py - 0.79 * len * sin(a), pz + 0.12, 0.36, 0.26, 0.26, a);
      if (index % 4 === 0) {
        const loss =
          index % 28 === 0 ? 0 : smooth(0.38 + threshold * 0.54, 0.56 + 0.57 * threshold, e.delivery);
        const dist = w + (1 - loss) * (2 + 1.6 * noise(index + 6)) * (1 - e.delivery * 0.79);
        const dx = x + dist * u,
          dy = y + dist * v;
        if (Math.abs(dx) > span(dy) - 0.49 || loss === 1) continue;
        const radius = 0.89 * sat(1 - loss);
        const z = relief(dx, dy) + 0.33;
        ves.put(dx, dy, z, radius * 0.76, radius * 1.5, radius * 0.68, a);
        rimSac.put(dx, dy, z + 0.32, radius * 0.82, radius * 1.46, radius * 0.49, a);
      }
    }
    edge.end();
    tip.end();
    ves.end();
    rimSac.end();
  }
  return { update };
}
