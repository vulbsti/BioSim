import * as T from "three";
import { scatter, smallBall, type Section } from "./cells";
import { tissue, noise, pi, cos, sin, smooth, bump, sheet, v3 } from "./tissue";

export const coilLift = (x: number) => smooth(0.98, 3.8, Math.abs(x)) * (0.39 * sin(x * 1.46) + 0.12 * x);

// Section through a nerve varicosity and an enlarged receiving cell.
// Markers stand for groups of ions or transmitter, not molecule counts.
export function coilBurst(t: number, off: boolean) {
  const message = smooth(0.111, 0.233, t) * smooth(0.487, 0.299, t);
  const calcium = off ? 0 : smooth(0.255, 0.394, t) * smooth(0.912, 0.68, t);
  const gate = off ? 0 : smooth(0.404, 0.493, t) * smooth(0.856, 0.749, t);
  const sodium = off ? 0 : smooth(0.547, 0.648, t) * smooth(0.899, 0.783, t);
  const water = off ? 0 : smooth(0.684, 0.779, t) * smooth(0.992, 0.837, t);
  return { message, calcium, gate, sodium, water };
}
function shine(color: number, emissive: number) {
  const m = tissue(color, "vessel", 0.32, 24, 0.004);
  m.emissive.setHex(emissive);
  m.emissiveIntensity = 0.24;
  return m;
}
type Point = [number, number, number];
function fibre(s: Section, id: string, m: T.Material, p: Point[], r: number) {
  const line = new T.CatmullRomCurve3(p.map((x) => v3(...x)));
  return s.add(id, new T.Mesh(new T.TubeGeometry(line, Math.max(24, p.length * 4), r, 10), m));
}
function terminal(s: Section) {
  const shaft = sheet(225, 28),
    nerve = tissue(0xffffff, "edge", 0.41, 22, 0.005);
  const plane = sheet(225, 10),
    core = tissue(0xffffff, "mucosa", 0.5, 14, 0.004);
  s.add("nerve", new T.Mesh(shaft.g, nerve));
  s.add("nerve", new T.Mesh(plane.g, core));
  const packet = shine(0xffbf49, 0xd99125);
  const sacs = scatter(s, "nerve", smallBall(), packet, 56);
  for (let i = 0; i < 47; i++) {
    const a = i * 2.3989,
      c = 0.68 * Math.sqrt(noise(i + 6.49));
    const x = 0.15 + c * cos(a) * 1.32,
      y = 3.96 + c * sin(a);
    if (y < 3.81 && Math.abs(x) < 0.35) continue;
    const r = 0.049 + 0.058 * noise(i + 0.6);
    sacs.put(x, y, 0.114, r, r, 0.054);
  }
  sacs.end();
  const granule = s.add("nerve", new T.Mesh(new T.TorusGeometry(0.155, 0.036, 9, 40), packet));
  const signal = scatter(s, "ach", smallBall(), shine(0xffe474, 0xffae20), 36);
  (signal.mesh.material as T.MeshStandardMaterial).emissiveIntensity = 1.25;
  return (t: number) => {
    const arriving = -5.6 + 5.8 * smooth(0, 0.137, t);
    for (let i = 0; i <= shaft.rows; i++) {
      const x = -5.92 + (11.98 * i) / shaft.rows;
      const r =
        0.233 +
        0.681 * bump(x * 0.986) +
        0.284 * bump((x - 4.91) * 1.75) +
        0.021 * cos(9 * x) +
        0.014 * sin(19 * x + 0.71) +
        0.028 * sin(5 * x);
      const y = 4.045 + 0.356 * sin(1.36 * x) * smooth(1.33, 3.75, Math.abs(x));
      const open = smooth(0.118, 0.168, t) * smooth(0.326, 0.234, t);
      const slit = open * 0.267 * bump(12 * x);
      const pulse = bump((x - arriving) * 1.46) * smooth(0.24, 0.114, t);
      for (const g of [shaft, plane]) {
        for (let j = 0; j <= g.columns; j++) {
          const u = j / g.columns,
            k = i * (g.columns + 1) + j;
          const a = pi * u,
            b = g === shaft ? cos(a) : 1 - 2 * u;
          g.points.setXYZ(
            k,
            x,
            y + (r - 0.032 * slit) * b + slit * smooth(0.64, 1, u),
            g === shaft ? -r * sin(a) : 0.017 * cos(23 * x + 4 * u),
          );
          const shade =
            (g === shaft ? 0.79 : 0.58) + 0.167 * cos(13 * x + 4 * u) * sin(7 * x - u) + 0.24 * cos(17 * u);
          g.color.setXYZ(k, shade + 0.41 * pulse, shade * 0.46 + 0.56 * pulse, shade * 0.15 + 0.33 * pulse);
        }
      }
    }
    shaft.finish();
    plane.finish();
    const dock = smooth(0.034, 0.144, t),
      gone = smooth(0.136, 0.23, t);
    granule.position.set(0.009, 3.74 - 0.396 * dock, 0.139);
    granule.scale.set(1 + 0.16 * gone, 1 - 0.94 * gone, 1);
    granule.visible = t < 0.229;
    for (let i = 0; i < 36; i++) {
      const a = i * 2.399,
        c = 0.116 * Math.sqrt(noise(i + 9));
      const begin = 0.109 + 0.056 * noise(i + 87);
      const u = smooth(begin, begin + 0.129, t),
        out = smooth(0.424 + 0.033 * noise(i + 78), 0.27, t);
      const at = ((i % 3) - 1) * 0.357;
      const x =
        c * cos(a) * (1 - u) + at * u + 0.039 * sin(i * 6.29 + 8 * u) * sin(u * pi) + 0.047 * cos(a) * u;
      const y = granule.position.y * (1 - u) + (2.967 + 0.032 * sin(a)) * u + c * sin(a) * (1 - u);
      const r = 0.033 * out;
      if (r > 0.001) signal.put(x, y, 0.191 + 0.028 * sin(7 * a), r, r * 0.84, r, 2 * a);
    }
    signal.end();
  };
}
const gap = (y: number) => 0.915 + 0.034 * sin(y * 8.61) + 0.021 * cos(y * 17);
export function clearCell(s: Section) {
  const fire = terminal(s);
  const receptor = shine(0xfac873, 0xf7ba29),
    store = shine(0x75ae84, 0x9af43e);
  const pore = shine(0x987bd2, 0x9b5adc),
    tight = shine(0xee743b, 0xff8732);
  for (const x of [-0.356, 0, 0.356]) {
    for (const side of [-1, 1]) {
      fibre(
        s,
        "ach",
        receptor,
        [
          [x + 0.125 * side, 2.998, 0.188],
          [x + 0.101 * side, 2.872, 0.22],
          [x + 0.053 * side, 2.8, 0.238],
          [x + 0.113 * side, 2.693, 0.31],
          [x + 0.074 * side, 2.633, 0.35],
        ],
        0.051,
      );
    }
  }
  for (let i = 0; i < 5; i++) {
    const arc: Point[] = [];
    for (let j = 0; j < 22; j++) {
      const x = (j / 21) * (0.61 + 0.15 * noise(i + 0.6)) - 0.125 + 0.041 * sin(i * 5);
      const y =
        2.42 -
        0.081 * i +
        0.051 * sin(13 * x + 0.81 * i) +
        0.12 * x +
        0.042 * cos(17 * x + i * 1.1) +
        0.016 * cos(33 * x + i * 2.71);
      arc.push([x, y, 0.396 + 0.056 * sin(12 * x + 1.93 * i)]);
    }
    fibre(s, "calcium", store, arc, 0.028);
  }
  const gates = [-0.42, 0.37].map((x) =>
    [-1, 1].map((side) => {
      const g = fibre(
        s,
        "chloride",
        pore,
        [
          [side * 0.14, -0.209, 0],
          [side * 0.086, -0.07, 0],
          [side * 0.081, 0.07, 0],
          [side * 0.137, 0.176, 0],
        ],
        0.073,
      );
      g.position.set(x, 1.07, 0.279);
      return { g, x, side };
    }),
  );
  for (const side of [-1, 1]) {
    const seam: Point[] = [];
    for (let j = 0; j <= 36; j++) {
      const y = 1.032 + (1.74 * j) / 36;
      seam.push([
        gap(y) + side * (0.067 + 0.014 * cos(y * 16) + 0.019 * sin(y * 9)),
        y,
        0.295 + 0.029 * sin(y * 12),
      ]);
    }
    fibre(s, "sodium", tight, seam, 0.019);
  }
  const ca = scatter(s, "calcium", smallBall(), shine(0xc5f878, 0x9ef650), 80);
  const cl = scatter(s, "chloride", smallBall(), shine(0xcf96ff, 0x9c4afb), 64);
  const na = scatter(s, "sodium", smallBall(), shine(0xffb04c, 0xff6521), 44);
  for (const ions of [ca, cl, na]) (ions.mesh.material as T.MeshStandardMaterial).emissiveIntensity = 0.9;
  return (t: number, off: boolean) => {
    fire(t);
    const { message, calcium, gate, sodium } = coilBurst(t, off);
    receptor.emissiveIntensity = 0.136 + (off ? 0 : 0.88 * message);
    store.emissiveIntensity = 0.047 + 0.68 * calcium;
    pore.emissiveIntensity = 0.087 + 0.83 * gate;
    tight.emissiveIntensity = 0.044 + 0.87 * sodium;
    for (const { g, x, side } of gates.flat()) {
      g.position.x = x + side * (0.062 * gate - 0.025);
      g.rotation.z = -side * 0.13 * gate;
    }
    for (let i = 0; i < 80 && !off; i++) {
      const u = smooth(0.253 + 0.135 * noise(2 + i * 3.22), 0.531 + 0.077 * noise(i + 19), t);
      const start = 0.17 + 0.254 * cos(i * 4.12);
      const goalX = (noise(i + 45) - 0.5) * 1.31;
      const goalY = 1.301 + 0.529 * noise(8 * i);
      const x = start * (1 - u) + goalX * u + 0.083 * sin(27 * t + i) * u;
      const y = (2.29 + 0.163 * sin(i * 3.41)) * (1 - u) + goalY * u;
      const r = (0.013 + 0.022 * noise(i * 7.44)) * calcium;
      if (r > 0.001) ca.put(x, y, 0.463 + 0.065 * sin(i), r);
    }
    ca.end();
    for (let i = 0; i < 52 && !off; i++) {
      const start = 0.416 + 0.288 * noise(2 * i + 0.27),
        u = smooth(start, start + 0.191, t);
      const channel = i % 2 === 0 ? -0.42 : 0.37,
        a = i * 2.39,
        fade = smooth(0.973, 0.876, t);
      const x =
        channel +
        0.197 * sin(a) * (1 - smooth(0, 0.41, u)) +
        (1.029 + noise(i) * 3.68) * smooth(0.766, 1, u) * smooth(0.49, 1, t);
      const y =
        1.657 - 1.079 * u + 0.11 * sin(a * 3) * (1 - u) + 0.133 * cos(a) * smooth(0.7, 1, u) + coilLift(x);
      const r = 0.044 * smooth(0.367, 0.446, t) * fade;
      if (r > 0.002) cl.put(x, y, 0.405 - 0.16 * u, r);
    }
    cl.end();
    for (let i = 0; i < 38 && !off; i++) {
      const a = 0.536 + 0.197 * noise(i + 0.99),
        u = smooth(a, a + 0.174, t);
      const x =
        gap(2.77 - 2.11 * u) +
        0.021 * sin(8 * u + i) +
        (1 + 2.27 * noise(3.46 + i * 1.41)) * smooth(0.775, 1, u) * smooth(0.55, 1, t);
      const y = 2.77 - 2.11 * u + coilLift(x) + 0.09 * sin(i * 3) * u;
      const r = 0.034 * smooth(a - 0.026, a + 0.026, t) * smooth(0.962, 0.832, t);
      if (r > 0.002) na.put(x, y, 0.379 - 0.15 * u, r);
    }
    na.end();
  };
}
