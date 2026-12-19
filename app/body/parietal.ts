import * as T from "three";
import { diorama, tissue, v3, sheet, sin, cos, noise, pi, smooth, type InteriorScene } from "./tissue";
import { type Section, channel, scatter, smallBall, spot, cell } from "./cells";
import { canaliculus, closest, span } from "./canaliculus";
import { parietalAt } from "../simulation/parietal";

function fuel(d: Section) {
  const shells = scatter(d, "energy", new T.SphereGeometry(1, 17, 9), spot(0x9e443f, 0.06), 140);
  const interior = scatter(d, "energy", smallBall(), spot(0x752b35, 0.08), 140);
  const ridges = scatter(d, "energy", smallBall(), spot(0xf29a70, 0.065), 1200);
  const granules = scatter(d, "channel", smallBall(), spot(0xe1997b, 0.03), 994);
  const avoid: { x: number; y: number; r: number }[] = [];
  // Density varies with available cytoplasm. Exclude the channel at its
  // widest, not merely in the resting frame.
  for (let i = 0; i < 1600; i++) {
    const x = noise(8 * i + 123) * 74 - 37,
      y = noise(8 * i + 34) * 70 - 37,
      dist = closest(x, y).d;
    if (Math.abs(x) > span(y) - 1.04 || dist < 6.1 || Math.hypot(x, y + 5) < 10.95) continue;
    const s = 0.71 + 0.68 * noise(i + 31);
    if (
      y > -33 &&
      i < 900 &&
      avoid.length < 139 &&
      Math.abs(x) < span(y) - 3.12 &&
      dist > 7.6 &&
      avoid.every((p) => Math.hypot(x - p.x, y - p.y) > p.r + s * 2.08)
    ) {
      const a = 2 * pi * noise(8 * i + 9),
        z = 0.98 + 0.68 * noise(8 * i);
      shells.put(x, y, z, 2.93 * s, 1.51 * s, 1.24 * s, a);
      interior.put(x, y, z + 0.64 * s, 2.56 * s, 1.22 * s, 0.69 * s, a);
      for (let j = -3; j < 4; j++) {
        const dx = j * 0.62 * s,
          dy = 0.18 * s * (j % 2 ? 1 : -1);
        ridges.put(
          x + cos(a) * dx - sin(a) * dy,
          y + sin(a) * dx + cos(a) * dy,
          z + s * (1.31 - 0.29 * (j / 3) ** 2),
          0.138 * s,
          s * (0.94 - 0.27 * (j / 3) ** 2),
          0.19 * s,
          a + 0.19 * sin(j + i),
        );
      }
      avoid.push({ x, y, r: 1.65 * s });
    } else if (i < 1500) granules.put(x, y, 0.46 + 0.38 * noise(i + 27), 0.29 * s, 0.23 * s, 0.21 * s, i);
  }
  shells.end();
  interior.end();
  ridges.end();
  granules.end();
  const nucleus = d.add("nucleus", new T.Mesh(cell(12), tissue(0x9d719b, "edge", 0.43, 37, 0.11)));
  nucleus.position.set(-0.4, -5, 0.9);
  nucleus.scale.set(9.62, 10.03, 6.9);
  const ball = d.add(
    "nucleus",
    new T.Mesh(new T.SphereGeometry(2.7, 32, 16), tissue(0x612e63, "vessel", 0.35, 5)),
  );
  ball.position.set(-2.7, -6.3, 2.9);
  const spots = scatter(d, "nucleus", smallBall(), spot(0x774979, 0.02), 210);
  for (let i = 0; i < 206; i++) {
    const angle = i * 2.399,
      r = 8.7 * Math.pow(noise(i + 3), 0.38);
    const s = 0.21 + 0.39 * noise(i + 7);
    spots.put(-0.4 + r * cos(angle), -5 + r * sin(angle), 2.99 + 0.47 * sin(i), s, s * 0.64, s * 0.43, angle);
  }
  spots.end();
}
function environment(d: Section) {
  const surround = scatter(d, "channel", cell(9), tissue(0xa36264, "edge", 0.43, 22), 28);
  const core = scatter(d, "channel", smallBall(), spot(0x54263e, 0.05), 28);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * pi * 0.89 + 0.13;
      const y = -1 + 40.6 * cos(a),
        x =
          s *
          (span(Math.min(33, Math.max(-37, y))) +
            5.3 +
            5 * sin(a) +
            7 * smooth(27, 38, y) +
            1.72 * sin(i * 0.95));
      const z = -8 + noise(i);
      surround.put(x, y, z, 10.56, 12.72, 9.7, s * (1.65 - a));
      if (i < 10) core.put(x, y, z + 1.7, 2.49, 4.1, 2.8, s * (1.65 - a));
    }
  }
  surround.end();
  core.end();
  const red = channel(
    d,
    "blood",
    (t) => v3(93 * t - 46.5, -44 + 0.0019 * (t * 93 - 46.5) ** 2 + 0.62 * sin(10 * t), 1.28),
    5.03,
    13,
    true,
  );
  // Moving colour bands mark opposite sides of the cell. They represent
  // routes, never a pH scale or flow rate.
  const open = sheet(88, 13),
    base = sheet(62, 8);
  for (const s of [open, base])
    s.g.setAttribute("color", new T.BufferAttribute(new Float32Array(s.points.count * 4), 4));
  const film = spot(0xffffff, 0.08);
  film.side = T.DoubleSide;
  film.vertexColors = true;
  film.transparent = true;
  film.depthWrite = false;
  const blue = film.clone();
  d.add("channel", new T.Mesh(open.g, film));
  d.add("blood", new T.Mesh(base.g, blue));
  return (t: number, outlet: number, acid: number) => {
    red(0.72 * t);
    for (const [skin, plume] of [
      [open, true],
      [base, false],
    ] as const) {
      for (let i = 0, k = 0; i <= skin.rows; i++) {
        const u = i / skin.rows;
        const w = plume ? 3.26 + 4.1 * u + 1.2 * sin(u * 6 - 11 * t) : 24.0 + 7 * u;
        for (let j = 0; j <= skin.columns; j++, k++) {
          const r = (2 * j) / skin.columns - 1;
          const wave = sin(16 * u - t * 61 + 2.5 * r) + 0.43 * cos(27 * u - 95 * t - r * 4);
          if (plume) {
            skin.points.setXYZ(
              k,
              w * r + 2.67 * u * sin(4 * u - 6 * t),
              27 + u * 19,
              -1.7 + 2.62 * u + 0.32 * wave - 0.44 * r * r,
            );
            const c = 0.84 + 0.32 * wave;
            skin.g.attributes.color.setXYZW(
              k,
              c,
              0.51 * c,
              0.065 * c,
              smooth(0.73, 0, Math.abs(r)) * smooth(1, 0.69, u) * smooth(0, 0.25, u),
            );
          } else {
            skin.points.setXYZ(k, w * r + 0.68 * wave, -34.85 - 11 * u + 5 * r * r, 2.93 + 0.16 * wave);
            const c = 0.76 + 0.41 * wave;
            skin.g.attributes.color.setXYZW(
              k,
              0.16 * c,
              0.91 * c,
              c,
              (1 - r * r) * smooth(1, 0.62, u) * smooth(0.04, 0.33, u),
            );
          }
        }
      }
      skin.finish();
      skin.g.attributes.color.needsUpdate = true;
    }
    film.opacity = outlet;
    blue.opacity = 0.83 * acid;
  };
}
export function parietalScene(): InteriorScene {
  const d = diorama();
  const { update } = canaliculus(d);
  fuel(d);
  const blood = environment(d);
  return {
    ...d,
    update(_frame, _dt, _breath, target, _cut, t = 0.83, _delay, study) {
      const state = parietalAt(t, study?.blocked);
      update(state);
      blood(state.t, state.outlet, state.acid);
      d.focus(target);
    },
  };
}
