import * as T from "three";
import { diorama, v3, pi, sin, cos, smooth, sheet, tissue, noise, bump, type InteriorScene } from "./tissue";
import { type Section, scatter, smallBall, spot } from "./cells";
import { papilla } from "./papilla";
import { tasteAt, type TastePulse } from "./tasteSignal";
import { tasteCells } from "./tasteCells";
import { tasteNerve } from "./tasteNerve";

function filmHeight(x: number, z: number, t: number) {
  const r = Math.hypot(x, z);
  return (
    34.9 -
    17.4 * smooth(6, 50, r) -
    2.1 * bump(r / 5.2) +
    0.41 * sin(0.32 * x + 0.11 * z + t * 8) +
    0.27 * cos(0.48 * z + t * 11)
  );
}
export function sugarPosition(i: number, t: number) {
  const u = smooth(0.005, 0.21 + i * 0.013, t);
  const a = i * 2.4;
  const contact = i < 3;
  const x = contact ? -0.25 + 1.01 * sin(a) : (i % 2 === 0 ? 1 : -1) * (3.6 + 32 * noise(0.1 + i));
  const z = contact ? 1.18 + 1.1 * cos(a) : 12 - 24 * noise(0.4 + i);
  const dx = x + (1 - u) * (3.8 * sin(a) - 3.7) + 0.31 * cos(i + t * 19) * (1 - 0.82 * u);
  const dz = z + (1 - u) * 6 * cos(a);
  const h = filmHeight(dx, dz, t);
  const y = contact
    ? 28.94 + 0.21 * i + (1 - u) * (2.7 + 0.7 * sin(a)) + 0.12 * sin(i + t * 19)
    : h - 0.96 - 1.28 * noise(0.8 + i);
  return v3(dx, y, dz);
}

function saliva(s: Section) {
  const grains = scatter(s, "sugar", new T.TorusGeometry(0.56, 0.206, 8, 6), spot(0xffbd50, 0.62), 42);
  const side = scatter(s, "sugar", smallBall(), spot(0xffdf77, 0.23), 42);
  const fluid = tissue(0x8ad1de, "fluid", 0.146, 1.4, 0.053);
  fluid.transparent = true;
  fluid.opacity = 0.185;
  fluid.depthWrite = false;
  const film = sheet(54, 48);
  const layer = s.add("", new T.Mesh(film.g, fluid));
  layer.renderOrder = 3;
  return (q: TastePulse) => {
    for (let i = 0; i < 35; i++) {
      const p = sugarPosition(i, q.t);
      const size = i < 3 ? 0.8 : 0.58 + 0.54 * noise(0.3 + i);
      const turn = 0.13 * sin(12 * q.t + i) + (i * pi) / 5;
      grains.put(p.x, p.y, p.z, size, size, size, turn, 0.28 + 0.3 * sin(i), 0.23 * cos(i));
      side.put(
        p.x + 0.79 * size * cos(turn),
        p.y + 0.79 * size * sin(turn),
        p.z,
        0.32 * size,
        0.33 * size,
        0.32 * size,
      );
    }
    grains.end();
    side.end();
    for (let i = 0; i <= film.rows; i++)
      for (let j = 0; j <= film.columns; j++) {
        const k = i * (film.columns + 1) + j,
          x = (i / film.rows - 0.5) * 89,
          z = (j / film.columns - 0.5) * 61;
        const y = filmHeight(x, z, q.t);
        film.points.setXYZ(k, x, y, z);
      }
    film.finish();
  };
}
export function tasteBud(): InteriorScene {
  const d = diorama(),
    wall = papilla(d),
    cells = tasteCells(d),
    wet = saliva(d),
    nerve = tasteNerve(d);
  let last = -1;
  return {
    group: d.group,
    dispose: d.dispose,
    pick: d.pick,
    update(_f, _dt, _b, target, open, t = 0.61, _delay, study) {
      const pulse = tasteAt(t, study?.blocked);
      wall(open);
      cells(pulse, open);
      nerve(pulse);
      if (last !== t) wet(pulse);
      last = t;
      d.focus(target);
    },
  };
}
