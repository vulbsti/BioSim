import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { diorama, tissue, sheet, sat, smooth, bump, noise, sin, cos, pi, type InteriorScene } from "./tissue";
import { conduit, type Point } from "./ducts";
import { scatter, type Section } from "./cells";

const x0 = -4.52,
  inner = 1.08,
  outer = 3.89,
  mouth = 0.368;
const start = x0 + inner * cos(mouth),
  end = 8.54;
const turn = (x: number) => smooth(start, -0.2, x) * (0.28 * sin(0.78 * x - 0.37) - 0.09 * x + 0.29);
const bore = (x: number) => 0.397 + 0.431 * smooth(0.94, 2.3, x) + 0.047 * sin(x * 3.34);
const wide = (x: number) => smooth(1.1, 2.48, x);
const bank = (x: number) => bore(x) + 0.91 + 0.88 * wide(x) + 0.081 * cos(x * 3.96);
const edge = (a: number) => outer + 0.137 * cos(4 * a) + 0.073 * sin(7 * a) - 0.118 * cos(3 * a);
const p = (a: number, r: number, z: number): Point => [x0 + r * cos(a), r * sin(a), z];
function join(parts: T.BufferGeometry[]) {
  const g = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return g;
}

// One enlarged lobule. The wave records order and direction in one
// illustrative chewing sequence. No local volume or transit time is inferred.
export function parotidAt(t: number) {
  const active = smooth(0.02, 0.186, t) * (1 - smooth(0.686, 0.915, t));
  const wash = sat((t - 0.258) / 0.352);
  const front = x0 + (end - x0) * wash;
  return {
    active,
    wash,
    front,
    wet: 0.22 + 0.78 * active,
    shine: smooth(0.185, 0.32, t) * (1 - smooth(0.61, 0.757, t)),
  };
}

function rosette(s: Section) {
  const cells: T.BufferGeometry[] = [],
    ridges: T.BufferGeometry[] = [];
  const nuclei = scatter(
    s,
    "acinus",
    new T.SphereGeometry(1, 18, 16),
    tissue(0x934964, "vessel", 0.36, 1.97, 0.04),
    16,
  );
  const dots = scatter(
    s,
    "acinus",
    new T.SphereGeometry(1, 8, 6),
    tissue(0x4d1f4a, "vessel", 0.44, 1, 0.1),
    255,
  );
  const packets = scatter(
    s,
    "granules",
    new T.SphereGeometry(1, 14, 10),
    tissue(0xe39842, "vessel", 0.276, 1, 0.08),
    188,
  );
  const seeds: { a: number; r: number; z: number; h: number; at: number }[] = [];
  const sites = 11;
  const angle = (i: number) =>
    mouth + ((pi * 2 - 2 * mouth) * (i + 0.08 * sin((2 * pi * i * 3) / sites))) / sites;
  const seam = (i: number, u: number) =>
    angle(i) + 0.049 * sin(u * 6 + i) * sin(pi * u) + 0.019 * cos(13 * u + i * 0.47) * sin(pi * u);
  for (let i = 0; i < sites; i++) {
    const mesh = sheet(31, 43);
    const light = 0.7 + 0.27 * noise(71 + i);
    const a0 = (angle(i) + angle(i + 1)) * 0.5;
    const width = angle(i + 1) - angle(i);
    const radius = 2.947 + 0.163 * sin(14 * i);
    const [x, y] = p(a0, radius, 0);
    nuclei.put(x, y, 1.046, 0.412, 0.483, 0.21, a0);
    for (let j = 0; j < 19; j++) {
      const a = 2 * pi * noise(i * 37 + j),
        r = 0.347 * Math.sqrt(noise(i * 47 + 188 + j));
      dots.put(x + r * cos(a), y + r * sin(a), 1.249 - r * r * 0.64, 0.017 + 0.025 * noise(i * 18 + j + 124));
    }
    for (let k = 0; k < 14; k++) {
      const n = i * 14 + k,
        a = a0 + width * (noise(n + 40) - 0.5) * 0.78;
      const at = k < 3 ? 0.26 + 0.096 * noise(184 + n) : -1;
      const r = inner + 0.16 + (at > 0 ? 0.28 : 0.91) * noise(n + 866);
      seeds.push({ a, r, z: 0.976 + 0.077 * noise(78 + n), h: 0.073 + 0.088 * noise(n), at });
    }
    const lip: Point[] = [];
    for (let j = 0; j <= mesh.rows; j++) {
      const f = j / mesh.rows;
      for (let k = 0; k <= mesh.columns; k++) {
        const u = k / mesh.columns;
        const a = seam(i, u) * (1 - f) + seam(i + 1, u) * f;
        const r = inner + (edge(a) - inner) * u + 0.031 * sin(14 * a + 3 * u);
        const dome = Math.pow(Math.max(0, sin(pi * f) * sin(pi * u)), 0.32);
        const z =
          0.692 + dome * 0.405 + 0.039 * cos(14 * u + 2 * i) * sin(4 * f) + 0.028 * sin(19 * a - 5 * u);
        const [x, y] = p(a, r, z);
        const index = j * (mesh.columns + 1) + k;
        mesh.points.setXYZ(index, x, y, z);
        const c = light * (0.51 + 0.56 * dome + 0.08 * sin(28 * u + 7 * f) + 0.052 * noise(19 * j + k));
        mesh.color.setXYZ(index, c * (1 - 0.28 * u), c * (0.94 - 0.22 * u), c * (0.76 + 0.51 * u));
        if (!k) lip.push([x, y, z + 0.101]);
      }
    }
    mesh.finish();
    cells.push(mesh.g);
    ridges.push(conduit(lip, 0.074, 31, 8));
  }
  nuclei.end();
  dots.end();
  s.add("acinus", new T.Mesh(join(cells), tissue(0xee908b, "mucosa", 0.41, 2.16, 0.068)));
  s.add("acinus", new T.Mesh(join(ridges), tissue(0xffab89, "vessel", 0.27, 2, 0.077)));
  return (t: number) => {
    for (const seed of seeds) {
      const { a, h, r, z, at } = seed;
      const release = at > 0 ? smooth(at - 0.041, at + 0.012, t) : 0;
      const flat = at > 0 ? smooth(at, at + 0.033, t) : 0;
      if (flat >= 0.99) continue;
      const [x, y] = p(a, r + (inner - 0.032 - r) * release, z);
      packets.put(x, y, z + 0.048 * release, h * (1 - flat), h * (1 + 0.59 * flat), h * (1 - 0.42 * flat), a);
    }
    packets.end();
  };
}

function striated(s: Section) {
  const tiles: T.BufferGeometry[] = [],
    folds: T.BufferGeometry[] = [],
    paths: T.BufferGeometry[] = [];
  const nuclei = scatter(
    s,
    "duct",
    new T.SphereGeometry(1, 14, 12),
    tissue(0x963759, "vessel", 0.391, 1.88, 0.1),
    44,
  );
  const count = 17;
  for (const side of [-1, 1]) {
    const outerPath: Point[] = [],
      innerPath: Point[] = [];
    for (let i = 0; i < count; i++) {
      const m = sheet(20, 32);
      const at = (row: number, v: number) => {
        // Fan out from the tapered secretory cells into the smaller duct.
        const a = (i + row) / count;
        const joint = start + (edge(side * mouth) - inner) * cos(mouth) * v;
        const x = joint + (end - joint) * a + 0.046 * sin(2 * pi * a * 4 + v * 2) * sin(pi * a);
        const align = mouth * (1 - smooth(0, 0.15, a));
        const launch = (inner + v * (edge(side * mouth) - inner)) * sin(mouth);
        const y = turn(x) + side * (bore(x) + (bank(x) - bore(x)) * v);
        return [x, (y * (mouth - align) + side * launch * align) / mouth];
      };
      const [x, y] = at(0.52, 0.51);
      nuclei.put(x, y, 0.921, 0.155 + 0.023 * sin(i * 24), 0.22 + 0.039 * wide(x), 0.113, 0.28 * sin(i));
      const bright = 0.67 + 0.26 * noise(i * 28 + side);
      for (let j = 0; j <= m.rows; j++) {
        const u = j / m.rows;
        const fold: Point[] = [];
        for (let k = 0; k <= m.columns; k++) {
          const v = k / m.columns;
          const [x, y] = at(u, v);
          const dome = Math.max(0, sin(u * pi) * sin(v * pi)) ** 0.336;
          const z = 0.619 + 0.312 * dome + 0.022 * cos(u * 11 + i + side) * sin(v * 18) + 0.036 * sin(x * 13);
          const n = j * (m.columns + 1) + k;
          m.points.setXYZ(n, x, y, z);
          const striation = wide(x) * smooth(0.42, 0.68, v);
          const c =
            bright * (0.6 + 0.59 * dome + 0.045 * noise(n + i) + 0.22 * cos(37 * u + 3 * v) * striation);
          m.color.setXYZ(n, c, c * (0.87 + 0.11 * v), c * (1.03 - 0.28 * v));
          if (!k && j < m.rows) innerPath.push([x, y, z + 0.163]);
          if (k === m.columns && j < m.rows) outerPath.push([x, y, z + 0.064]);
          if (j % 4 === 2 && k > 18 && x > 1.51) fold.push([x, y, z + 0.018]);
        }
        if (fold.length >= 5) folds.push(conduit(fold, 0.013, 9, 5));
      }
      m.finish();
      tiles.push(m.g);
    }
    paths.push(conduit(innerPath, 0.074, 178, 9), conduit(outerPath, 0.069, 166, 7));
  }
  nuclei.end();
  s.add("duct", new T.Mesh(join(tiles), tissue(0xff9d7c, "mucosa", 0.42, 2.93, 0.081)));
  s.add("duct", new T.Mesh(join(folds), tissue(0xf5b174, "vessel", 0.405, 1.82, 0.044)));
  s.add("duct", new T.Mesh(join(paths), tissue(0xfc9e85, "vessel", 0.369, 1.87, 0.084)));
}

// Capillaries run along the basal faces and outside the acinus.
// They have no opening into the channel carrying saliva.
function capillary(s: Section) {
  const paths: T.BufferGeometry[] = [];
  for (let loop = 0; loop < 3; loop++) {
    const vessel: Point[] = [];
    for (let k = 0; k < 45; k++) {
      const a = 0.47 + ((pi * 2 - 0.94) * k) / 44;
      vessel.push(
        p(
          a,
          edge(a) + 0.18 - 0.15 * loop + 0.162 * sin(6 * a + 3 * loop),
          0.43 + 0.12 * cos(9 * a + loop) + 0.18 * loop,
        ),
      );
    }
    paths.push(conduit(vessel, 0.084 - 0.015 * loop, 170, 10));
  }
  for (const side of [-1, 1]) {
    const outside: Point[] = [p(side * 0.47, edge(side * 0.47) + 0.18, 0.5)];
    for (let i = 0; i <= 36; i++) {
      const x = -0.44 + (8.98 * i) / 36;
      const y = turn(x) + side * (bank(x) + 0.108 + 0.081 * sin(x * 7));
      const z = 0.671 + 0.067 * sin(i * 0.68);
      outside.push([x, y, z]);
      if (i % 5 === 3) {
        const join = (a: number) => (side === 1 ? -a : -pi + a);
        paths.push(
          conduit(
            [
              [x, y, z],
              contour(x + 0.137, join(0.13)),
              contour(x + 0.245, join(0.239)),
              contour(x + 0.54, join(0.435)),
              contour(x + 0.675, join(0.624)),
            ],
            (t) => 0.046 * (1 - 0.61 * t),
            14,
            7,
          ),
        );
      }
    }
    paths.push(conduit(outside, (t) => 0.094 + 0.019 * sin(t * 35), 144, 10));
  }
  s.add("blood", new T.Mesh(join(paths), tissue(0xbc263f, "vessel", 0.29, 2.3, 0.13)));
}

function stream(s: Section) {
  const top = sheet(142, 31);
  const paint = tissue(0x88d5d4, "fluid", 0.19, 1.76, 0.064);
  paint.vertexColors = true;
  s.add("fluid", new T.Mesh(top.g, paint));
  const wall = sheet(112, 28);
  for (let i = 0; i <= wall.rows; i++) {
    const x = start + ((end - start) * i) / wall.rows;
    for (let j = 0; j <= wall.columns; j++) {
      const a = (j / wall.columns) * pi;
      wall.points.setXYZ(
        i * (wall.columns + 1) + j,
        x,
        turn(x) + bore(x) * cos(a),
        0.754 - bore(x) * 0.68 * sin(a),
      );
    }
  }
  wall.finish();
  s.add("fluid", new T.Mesh(wall.g, tissue(0x408490, "fluid", 0.21, 2.2, 0.052)));
  return (t: number) => {
    const q = parotidAt(t);
    for (let i = 0; i <= top.rows; i++) {
      const x = x0 - inner + ((end - x0 + inner) * i) / top.rows;
      const r = Math.max(x < start ? 0 : bore(x), Math.sqrt(Math.max(0.00012, inner ** 2 - (x - x0) ** 2)));
      const base = x < start ? 0 : turn(x);
      for (let j = 0; j <= top.columns; j++) {
        const k = i * (top.columns + 1) + j;
        const f = j / top.columns,
          v = f * 2 - 1;
        const x1 = x + 0.67 * v * v + 0.132 * sin(12 * f + t * 29 + x);
        const wave = q.shine * bump((x1 - q.front) / 1.17);
        const y = base + v * r;
        const water =
          sin(x * 7 + v * 5 - 94 * t) * 0.042 +
          cos(17 * v + 2 * x - t * 61) * 0.022 +
          0.018 * sin(15 * x - 83 * t + 7 * v);
        const h =
          0.767 +
          (1 - v * v) *
            (0.014 + 0.109 * q.wet + 0.118 * wave + 0.12 * q.active * bump((x - x0) / 1.19) + water);
        top.points.setXYZ(k, x, y, h);
        const light =
          0.396 +
          0.235 * q.active +
          0.99 * wave +
          0.14 * sin(9 * f + x * 6 - t * 31) +
          0.16 * cos(41 * f + x - t * 72);
        const ribbon = expRibbon(x, x0, t, f, q.front);
        top.color.setXYZ(
          k,
          light * 0.52 + 3.4 * ribbon,
          light + 0.032 + 0.43 * ribbon,
          light + water + 0.126 - 0.12 * ribbon,
        );
      }
    }
    top.finish();
  };
}
function expRibbon(x: number, origin: number, t: number, f: number, front: number) {
  const flow = 0.42 + 0.17 * sin(2 * x - 17 * t) + 0.094 * sin(4 * x + 13 * t);
  return (
    (smooth(0.25, 0.34, t) - smooth(0.49, 0.65, t)) *
    smooth(origin - 0.94, origin, x) *
    (1 - smooth(front - 0.4, front + 1, x)) *
    (0.84 * bump((f - flow) / 0.087) + 0.55 * bump((f - 0.127 - flow) / 0.047)) *
    (1 - 0.43 * wide(x))
  );
}

// The back, the retracting surface and the projecting vessels all
// share an outside contour. The duct end exposes a transverse section.
const left = x0 - 4.23;
function contour(x: number, a: number): Point {
  const head = Math.sqrt(Math.max(0.0000001, 4.23 ** 2 - (x - x0) ** 2));
  const r = Math.max(x > start ? bank(x) + 0.105 : 0, head);
  const flare = Math.min(1, r) * sin(a);
  const folded =
    (0.117 * sin(4.63 * a + x * 1.634) * cos(4.04 * x - 3.7 * a) +
      0.042 * sin(8 * x + a * 17) +
      0.037 * sin(14 * a - 5 * x)) *
    flare;
  return [
    x,
    (x < start ? 0 : turn(x)) + cos(a) * (r + folded),
    0.64 + (0.68 * r + 0.395 * Math.min(1, r)) * sin(a) + folded,
  ];
}
function mantle(s: Section) {
  const front = sheet(153, 58),
    back = sheet(158, 58);
  function surface(face: ReturnType<typeof sheet>, begin: number, sign: number) {
    for (let i = 0; i <= face.rows; i++) {
      const t = begin + ((1 - begin) * i) / face.rows,
        x = left + (end - left) * t;
      for (let j = 0; j <= face.columns; j++) {
        const k = i * (face.columns + 1) + j,
          a = (sign * pi * j) / face.columns;
        const [X, Y, Z] = contour(x, a);
        face.points.setXYZ(k, X, Y, Z);
        const c =
          0.704 +
          0.142 * sin(3 * x + 1.048 * a) * cos(8.55 * a - 2 * x) +
          0.094 * noise(i * 37 + j) +
          0.122 * sin(7 * a + x);
        face.color.setXYZ(k, c, c * 0.85, c * 0.88);
      }
    }
    face.finish();
    face.g.boundingSphere = null;
  }
  surface(back, 0, -1);
  s.add("acinus", new T.Mesh(back.g, tissue(0xc97062, "mucosa", 0.467, 2.15, 0.154)));
  const frontFace = s.add("acinus", new T.Mesh(front.g, tissue(0xd67263, "mucosa", 0.412, 2.12, 0.113)));
  const cross = sheet(58, 17);
  const bevel = s.add("acinus", new T.Mesh(cross.g, tissue(0xd88778, "edge", 0.4, 2.11, 0.112)));
  const base = sheet(121, 16);
  for (let i = 0; i <= base.rows; i++) {
    const x = left + ((end - left) * i) / base.rows;
    const a = contour(x, -pi),
      b = contour(x, 0);
    for (let j = 0; j <= base.columns; j++) {
      const k = i * (base.columns + 1) + j;
      base.points.setXYZ(k, x, a[1] + ((b[1] - a[1]) * j) / base.columns, 0.635);
    }
  }
  base.finish();
  s.add("duct", new T.Mesh(base.g, tissue(0x903546, "vessel", 0.51, 1.92, 0.144)));
  const net: T.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) {
    const path: Point[] = [];
    for (let j = 0; j <= 68; j++) {
      const u = j / 68;
      const x = left + 0.245 + (end - left - 0.353) * u;
      const a =
        -0.023 -
        pi * (0.043 + (0.91 * i) / 8) -
        0.094 * sin(x * (1 + i * 0.09) + i * 2.79) -
        0.063 * cos(x * 5.83 - i);
      path.push(contour(x, Math.max(-pi, Math.min(-0.015, a))));
    }
    net.push(conduit(path, (t) => 0.022 + 0.026 * (0.5 + 0.5 * sin(t * 29 + i)), 119, 7));
  }
  s.add("blood", new T.Mesh(join(net), tissue(0xad2539, "vessel", 0.344, 1.9, 0.071)));
  const terminal = sheet(54, 14);
  for (let i = 0; i <= terminal.rows; i++) {
    const a = (-pi * i) / terminal.rows;
    const [, y, z] = contour(end, a);
    for (let j = 0; j <= terminal.columns; j++) {
      const k = i * (terminal.columns + 1) + j,
        t = j / terminal.columns;
      const h = turn(end) + bore(end) * cos(a);
      const w = 0.754 + bore(end) * 0.68 * sin(a);
      terminal.points.setXYZ(k, end, h + (y - h) * t, w + (z - w) * t);
      const c = 0.67 + 0.22 * cos(a * 48 + sin(t * 6) * 0.39) + 0.05 * sin(t * 14);
      terminal.color.setXYZ(k, c, 0.85 * c, 0.71 * c);
    }
  }
  terminal.finish();
  s.add("duct", new T.Mesh(terminal.g, tissue(0xe08676, "mucosa", 0.44, 2.85, 0.12)));
  let old = -1;
  return (cut: number) => {
    if (cut === old) return;
    old = cut;
    frontFace.visible = cut < 0.999;
    bevel.visible = frontFace.visible;
    if (!frontFace.visible) return;
    surface(front, cut, 1);
    const x = left + (end - left) * cut;
    for (let i = 0; i <= cross.rows; i++) {
      const a = (pi * i) / cross.rows;
      const [, y, z] = contour(x, a);
      for (let j = 0; j <= cross.columns; j++) {
        const u = j / cross.columns,
          k = i * (cross.columns + 1) + j;
        cross.points.setXYZ(k, x - 0.042 * sin(pi * u) * cos(7 * a + u), y, 0.64 + (z - 0.64) * u);
        const c = 0.648 + 0.25 * noise(i * 61 + j) + 0.17 * cos(17 * a + 3 * u);
        cross.color.setXYZ(k, c, c * 0.83, c * 0.77);
      }
    }
    cross.finish();
    cross.g.boundingSphere = null;
  };
}

export function salivaryScene(): InteriorScene {
  const scene = diorama();
  const release = rosette(scene),
    liquid = stream(scene),
    uncover = mantle(scene);
  striated(scene);
  capillary(scene);
  scene.group.rotation.set(0.08, -0.072, 0.042);
  let previous = -1;
  return {
    ...scene,
    update(_f, _dt, _breath, target, cut, t = 0.31) {
      if (t !== previous) {
        release(t);
        liquid(t);
        previous = t;
      }
      uncover(cut);
      scene.focus(target);
    },
  };
}
