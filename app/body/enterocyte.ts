import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cos, noise, pi, sheet, sin, tissue, v3 } from "./tissue";

// An enlarged section of one lining cell. +X faces the meal. The
// opening faces +Z. Keep the middle clear for the moving sample.
type SectionDetail = <M extends T.Mesh>(mesh: M, part: string, parent: T.Group) => M;
type Pieces = T.BufferGeometry[];
function tint(g: T.BufferGeometry, tone: number) {
  const c = new T.Color(tone);
  const n = g.getAttribute("position").count;
  const a = new T.BufferAttribute(new Float32Array(n * 3), 3);
  for (let k = 0; k < n; k++) a.setXYZ(k, c.r, c.g, c.b);
  return g.setAttribute("color", a);
}
function join(pieces: Pieces) {
  const geometry = mergeGeometries(pieces);
  for (const g of pieces) g.dispose();
  return geometry;
}
function thread(
  points: T.Vector3[],
  radius: number,
  tone: number,
  closed = false,
  segments = points.length * 2,
) {
  return tint(new T.TubeGeometry(new T.CatmullRomCurve3(points, closed), segments, radius, 6, closed), tone);
}
// An oblique cut through two membranes. Each crista starts on the
// inner wall and folds in towards the opposite side of the matrix.
export function mitochondrion() {
  const pieces: Pieces = [];
  const arch = (x: number) => 0.087 * cos(x * 3.25) - 0.025 * sin(x * 5.8);
  const radius = (x: number) =>
    0.318 * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** 3.35)) * (1 + 0.073 * sin(6 * x) + 0.028 * cos(x * 17));
  for (const inner of [false, true]) {
    const section = sheet(28, 14),
      r = inner ? 0.814 : 1,
      end = inner ? 0.951 : 1;
    const point = (u: number, v: number) => {
      const x = sin((u - 0.5) * pi),
        a = pi * (v - 0.5) * 1.12 + 0.21 * sin(5 * x),
        w = r * radius(x);
      return v3(end * x, arch(x) + w * sin(a), -w * cos(a) + 0.02 * x);
    };
    for (let i = 0; i <= section.rows; i++)
      for (let j = 0; j <= section.columns; j++) {
        const p = point(i / section.rows, j / section.columns);
        section.points.setXYZ(i * (section.columns + 1) + j, p.x, p.y, p.z);
      }
    section.finish();
    pieces.push(tint(section.g, inner ? 0x9d3930 : 0xcd642f));
    const rim = Array.from({ length: 56 }, (_, i) => point(i < 28 ? i / 28 : 2 - i / 28, i < 28 ? 0 : 1));
    pieces.push(thread(rim, inner ? 0.016 : 0.034, inner ? 0xf19555 : 0xffbd73, true, 60));
  }
  for (let i = 0; i < 8; i++) {
    const d = i % 2 ? 1 : -1,
      x = -0.72 + i * 0.205,
      w = radius(x) * d * 0.81,
      y = arch(x),
      a = 0.09 * sin(i * 3.87);
    const tip = y - w * (0.24 + 0.29 * noise(i * 13 + 2));
    const lip = [
      v3(x - 0.059, y + w, 0),
      v3(x - 0.036 + a * 0.32, y + w * 0.48, 0.024),
      v3(x + a - 0.021, tip, 0.027),
      v3(x + a + 0.031, tip, 0.018),
      v3(x + 0.044 + a * 0.26, y + w * 0.55, 0.022),
      v3(x + 0.061, y + w, 0.01),
    ];
    const g = sheet(5, 3);
    for (let j = 0; j <= 5; j++) {
      const p = lip[j];
      for (let k = 0; k <= 3; k++)
        g.points.setXYZ(j * 4 + k, p.x + 0.016 * sin(j * 2 + k), p.y - 0.019 * d * k, p.z - 0.058 * k);
    }
    g.finish();
    pieces.push(tint(g.g, 0xcb583b), thread(lip, 0.021, i % 3 ? 0xffad62 : 0xffc677, false, 11));
  }
  return join(pieces);
}

export function cellInterior(parent: T.Group, detail: SectionDetail) {
  internalMembranes(parent, detail);
  const paint = tissue(0xffffff, "vessel", 0.34, 6, 0.026);
  paint.vertexColors = true;
  // Vary the depth, bend and angle. The section exposes several
  // cristae beside the nucleus and just beneath the brush.
  const sites = [
    [1.21, -1.45, 0.52, 1.03, 0.198, 0.17],
    [2.83, -1.18, -0.76, 0.59, 0.75, -0.74],
    [1.77, 1.43, 0.33, 0.95, 0.18, -0.28],
    [0.21, 1.59, -0.66, 0.63, -0.51, 0.69],
    [-2.52, 1.24, 0.45, 0.8, -0.29, -0.17],
    [-3.1, 0.44, -1.17, 0.51, 0.84, -1.12],
    [-1.54, 1.68, -0.92, 0.59, -0.51, 0.45],
    [-1.83, -0.47, -1.35, 0.77, 0.125, 1.65],
    [-3.06, -0.9, -0.88, 0.63, -0.69, 0.93],
    [0.82, -1.62, -0.7, 0.59, -0.39, -0.52],
    [0.55, 0.62, -1.64, 0.76, 0.13, -0.16],
    [2.54, 0.16, -1.14, 0.67, -0.625, -1.65],
  ];
  const folds = detail(new T.InstancedMesh(mitochondrion(), paint, sites.length), "mitochondria", parent);
  const obj = new T.Object3D();
  sites.forEach(([x, y, z, length, turn, tilt], i) => {
    obj.position.set(x, y, z);
    obj.rotation.set(tilt, 0.21 * sin(1.2 * i), turn, "ZYX");
    obj.scale.set(length, 0.85 + 0.21 * noise(i + 4), 0.85);
    obj.updateMatrix();
    folds.setMatrixAt(i, obj.matrix);
    folds.setColorAt(i, new T.Color().setScalar(z > 0 ? 1 : 0.47));
  });
  return folds;
}

// Joined membranes around the nucleus and under the brush. Keep
// the front of the section open where the carriers and cargo meet.
function internalMembranes(parent: T.Group, detail: SectionDetail) {
  function add(parts: Pieces, key: string) {
    const mat = tissue(0xffffff, "vessel", 0.43, 7, 0.017);
    mat.vertexColors = true;
    return detail(new T.Mesh(join(parts), mat), key, parent);
  }
  const envelope: Pieces = [],
    network: Pieces = [],
    web: Pieces = [];
  const near = (a: number, r: number, z: number) => {
    const w = 1 + 0.033 * sin(4 * a) + 0.022 * sin(13 * a);
    return v3(-1.84 + 1.49 * r * w * cos(a), -1.19 + 0.89 * r * w * sin(a), z + 0.035 * cos(9 * a));
  };
  // A thin outer nuclear envelope with pores at varying angles.
  for (let i = 0; i < 2; i++)
    envelope.push(
      thread(
        Array.from({ length: 64 }, (_, j) => near((pi * j) / 32, 1.01 - 0.082 * i, 0.41 + 0.21 * i)),
        0.039,
        i ? 0xc16471 : 0xe3857b,
        true,
        76,
      ),
    );
  for (let i = 0; i < 26; i++) {
    const z = 0.41 + 0.5 * noise(140 + 2 * i),
      a = i * 2.39996;
    const d = Math.sqrt(1 - z * z),
      c = near(a, d, 0.21 + z);
    const pore = new T.TorusGeometry(0.039 + noise(4.21 * i) * 0.038, 0.013, 4, 9);
    pore.lookAt(v3(0.66 * d * cos(a), 1.12 * d * sin(a), z));
    envelope.push(tint(pore.translate(c.x, c.y, c.z), 0xde8394));
  }
  add(envelope, "nucleus");
  // Flattened sacs of rough ER follow the lower edge of the nucleus.
  for (let i = 0; i < 4; i++) {
    const g = sheet(22, 3);
    const turn = (u: number) => pi * (1.2 - 0.023 * i + u * (0.92 - i * 0.061));
    const r = 1.13 + 0.112 * i;
    const at = (u: number, v: number) =>
      near(turn(u), r - 0.076 * v, 0.25 - 0.21 * i - 0.17 * v + 0.095 * sin(u * 9 + 2 * i));
    for (let a = 0; a <= g.rows; a++)
      for (let j = 0; j <= 3; j++) {
        const p = at(a / g.rows, j / 3);
        g.points.setXYZ(a * 4 + j, p.x, p.y, p.z);
      }
    g.finish();
    network.push(
      tint(g.g, 0xa4424d),
      thread(
        Array.from({ length: 24 }, (_, j) => at(j / 23, 0)),
        0.025,
        0xd7746d,
      ),
    );
  }
  // A branching system of tubules, recessed behind the sample.
  const branch = (i: number, t: number) =>
    v3(
      -0.56 + 4.1 * t + 0.098 * sin(14 * t + i),
      -0.98 + 0.27 * i + 0.18 * cos(t * 9 + i * 0.86) + 0.04 * sin(43 * t + 0.9 * i),
      -1.5 + 0.068 * Math.abs(i - 4) + 0.215 * sin(t * 11 + i * 0.6),
    );
  for (let i = 0; i < 9; i++) {
    network.push(
      thread(
        Array.from({ length: 22 }, (_, j) => branch(i, 0.04 + j * 0.042)),
        0.032,
        i % 2 ? 0xc0644d : 0xdd835e,
        false,
        29,
      ),
    );
    if (!i) continue;
    for (let j = 0; j < 3; j++) {
      const t = 0.13 + 0.27 * j + 0.12 * noise(i + j * 12);
      const a = branch(i - 1, t),
        b = branch(i, t + 0.08);
      network.push(
        thread(
          [
            a,
            a
              .clone()
              .lerp(b, 0.53)
              .add(v3(0.04, 0, 0.093)),
            b,
          ],
          0.029,
          0xc76852,
          false,
          5,
        ),
      );
    }
  }
  add(network, "cell");
  // Microvilli are rooted in the terminal web. The carrier cuts
  // through an enlarged patch of it at the centre of the section.
  for (let i = 0; i < 10; i++) {
    const offset = (i - 4.5) * 0.22;
    const points = Array.from({ length: 23 }, (_, j) => {
      const y = (j / 11 - 1) * 1.86;
      return v3(
        3.8 + 0.21 * cos(1.3 * y) - 0.12 * offset * offset + 0.049 * sin(2 * j + i),
        y,
        offset - 0.35 + 0.088 * sin(0.79 * j + 3 * i),
      );
    });
    web.push(thread(points, 0.028, i % 2 ? 0xf2ae67 : 0xcb6f45, false, 32));
  }
  add(web, "brush");
}
