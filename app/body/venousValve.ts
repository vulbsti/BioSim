import * as T from "three";
import { diorama, tissue, noise, sheet, pi, cos, sin, smooth, type InteriorScene } from "./tissue";
import { duplexAt, type ValveView } from "../simulation/duplex";

const half = 11.85;
type Kit = ReturnType<typeof diorama>;
const radius = (y: number) => 4 + 0.95 * Math.exp(-(((y - 1.7) / 3.4) ** 2));
const wall = 0.82;
// Vertical vein. The lower opening faces the calf. The front portion
// of wall and leaflets shares the same transverse cut angle.
function envelope(d: Kit, parent: T.Group) {
  const outside = sheet(100, 82),
    inside = sheet(100, 82);
  const add = (s: ReturnType<typeof sheet>, m: T.Material) => d.add("wall", new T.Mesh(s.g, m), parent);
  add(outside, tissue(0xffffff, "muscle", 0.4, 4, 0.11));
  add(inside, tissue(0xffffff, "edge", 0.39, 3.5, 0.09));
  const edge = tissue(0xffffff, "edge", 0.36, 4.5, 0.17);
  const margins = [sheet(100, 9), sheet(100, 9)];
  const ends = [sheet(9, 82), sheet(9, 82)];
  for (const m of [...margins, ...ends]) add(m, edge);
  function lip(p: ReturnType<typeof sheet>, k: number, u: number, y: number, a: number) {
    const r = radius(y) + u * wall;
    p.points.setXYZ(k, r * sin(a), y, r * cos(a));
    const band = 0.7 + 0.15 * sin(u * pi * 5.85) + 0.07 * cos(6 * a - 5 * y);
    p.color.setXYZ(k, 0.95 * band, 0.54 * band, 0.44 * band);
  }
  return (cut: number) => {
    const turn = cut * pi * 0.5;
    for (let i = 0; i <= outside.rows; i++) {
      const y = half * ((2 * i) / outside.rows - 1),
        r = radius(y);
      for (let j = 0; j <= outside.columns; j++) {
        const k = i * (outside.columns + 1) + j;
        const a = turn + ((2 * pi - 2 * turn) * j) / outside.columns;
        const ridge = sin(14 * y + 1.5 * cos(8 * a));
        const r2 =
          r +
          wall +
          (0.051 * ridge + 0.056 * cos(9 * a + 1.4 * y)) *
            sin((pi * j) / outside.columns) *
            sin((pi * i) / outside.rows);
        const fine = 0.87 + 0.09 * ridge + 0.065 * sin(27 * a + y * 5);
        outside.points.setXYZ(k, r2 * sin(a), y, r2 * cos(a));
        outside.color.setXYZ(k, 0.145 * fine, 0.223 * fine, 0.345 * fine);
        inside.points.setXYZ(k, r * sin(a), y, r * cos(a));
        const bounce = 0.58 + 0.35 * Math.abs(sin(a)) + 0.12 * sin(8 * a + sin(y * 0.6));
        inside.color.setXYZ(k, 0.31 * bounce, 0.047 * bounce, 0.082 * bounce);
        if (!i || i === outside.rows) for (let h = 0; h <= 9; h++) lip(ends[+!!i], h * 83 + j, h / 9, y, a);
      }
      for (const side of [0, 1])
        for (let j = 0; j <= 9; j++) lip(margins[side], i * 10 + j, j / 9, y, side ? -turn : turn);
    }
    for (const s of [inside, outside, ...margins, ...ends]) s.finish();
  };
}
function leaflet(d: Kit, root: T.Group, side: number) {
  const flap = sheet(28, 56),
    rim = sheet(6, 56);
  const m = tissue(0xffffff, "edge", 0.36, 5, 0.064);
  const lip = tissue(0xffd396, "vessel", 0.3, 3, 0.035);
  d.add("cusps", new T.Mesh(flap.g, m), root);
  d.add("cusps", new T.Mesh(rim.g, lip), root);
  return (open: number, cut: number) => {
    for (let j = 0; j <= flap.columns; j++) {
      const a = -pi / 2 + (pi * (1 - 0.5 * cut) * j) / flap.columns,
        c = cos(a),
        s = sin(a);
      const end = 2.15 - 0.28 * open + 0.63 * c * c;
      const start = end - 6.62 * c;
      for (let i = 0; i <= flap.rows; i++) {
        const u = i / flap.rows,
          k = i * (flap.columns + 1) + j;
        const y = start + (end - start) * u;
        const r = radius(y);
        const inset = (1 - open) * u * (0.4 + 0.6 * u);
        const x = side * r * c * (1 - inset - 0.05 * sin(u * pi) * c);
        const shade = 0.68 + 0.27 * u + 0.038 * sin(a * 20 + u * 2);
        flap.points.setXYZ(k, x, y, r * s);
        flap.color.setXYZ(k, 0.91 * shade, 0.59 * shade, 0.36 * shade);
        if (i === flap.rows)
          for (let l = 0; l <= rim.rows; l++) {
            const theta = -pi * 0.74 + (1.7 * pi * l) / rim.rows;
            const h = l * (rim.columns + 1) + j;
            rim.points.setXYZ(h, x + side * c * 0.093 * (1 + cos(theta)), y + sin(theta) * 0.09, r * s);
          }
      }
    }
    flap.finish();
    rim.finish();
  };
}
// Coarser biconcave profile for the enlarged cells in both samples.
function bloodCells() {
  const rim = Array.from({ length: 17 }, (_, i) => {
    const a = (i * pi) / 16,
      s = sin(a);
    return new T.Vector2(s, cos(a) * (0.22 + 0.74 * s * s));
  });
  return new T.LatheGeometry(rim, 20);
}
function segment(d: Kit, index: number, cells: T.BufferGeometry) {
  const group = new T.Group();
  d.group.add(group);
  group.name = index ? "b" : "a";
  const wall = envelope(d, group);
  const surfaces = group.children.slice() as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[];
  const valves = new T.Group();
  group.add(valves);
  const left = leaflet(d, valves, -1),
    right = leaflet(d, valves, 1);
  const o = new T.Object3D(),
    count = 92;
  const red = new T.MeshStandardMaterial({
    color: 0xc8272c,
    emissive: 0x570112,
    emissiveIntensity: 0.18,
    roughness: 0.32,
    side: T.DoubleSide,
  });
  const stream = d.add("cells", new T.InstancedMesh(cells, red, count), group);
  const color = new T.Color();
  for (let i = 0; i < count; i++)
    stream.setColorAt(
      i,
      color.setHex(i % 13 === 0 ? 0xffd690 : 0xffffff).multiplyScalar(0.68 + noise(i + 17) * 0.64),
    );
  let lastCut = -1;
  return (mode: ValveView, sample: ReturnType<typeof duplexAt>["b"], cut: number) => {
    const both = mode === "paired" || mode === "missing";
    group.visible = both || mode === group.name;
    if (!group.visible) return;
    group.position.x = both ? (index === 0 ? -7.29 : 7.29) : 0;
    if (lastCut !== cut) {
      wall(cut);
      lastCut = cut;
    }
    for (const piece of surfaces) piece.material.color.setHex(sample ? 0xffffff : 0x6599ac);
    stream.visible = valves.visible = !!sample;
    if (!sample) return;
    const { distance, opening } = sample;
    left(opening, cut);
    right(opening, cut);
    let n = 0;
    for (let i = 0; i < count; i++) {
      const col = i % 4,
        row = (i - col) / 4;
      const a = (col * pi) / 2 + 0.82 * row + noise(i) * 0.47;
      const r = 0.23 + 0.61 * noise(2.4 * i + 3);
      const advect = distance * 10 * (0.84 + 0.15 * (1 - r * r));
      const y = (row + 0.53 * noise(i + 0.54)) * ((2 * half) / 23) + advect;
      const pos = y - Math.floor(y / (2 * half)) * 2 * half - half;
      const rawX = r * cos(a),
        rawZ = r * sin(a);
      const z = rawZ * 3.87;
      if (z > cos(cut * pi * 0.5) * Math.sqrt(Math.max(0, 16 - rawX * rawX * 16))) continue;
      // Route central cells through the current aperture. As it closes,
      // the illustration no longer resolves a cell at the meeting edges.
      const near = smooth(-5.1, 1.3, pos) * (1 - smooth(2.85, 6.4, pos));
      const width = 1 - (1 - opening) * near;
      const size =
        (0.43 + 0.18 * noise(i + 33)) * smooth(0, 0.65, half - Math.abs(pos)) * smooth(0.02, 0.31, width);
      if (size < 0.01) continue;
      o.position.set(3.85 * rawX * width, pos, z);
      o.scale.set(size * Math.min(1, width * 2.9), size, size);
      o.rotation.set(0.91 + 1.42 * sin(i * 3 + pos * 0.25), i + pos * 0.19, a + 0.22 * pos);
      o.updateMatrix();
      stream.setMatrixAt(n++, o.matrix);
    }
    stream.boundingSphere = null;
    stream.count = n;
    stream.instanceMatrix.needsUpdate = true;
  };
}
export function duplexScene(): InteriorScene {
  const d = diorama(),
    red = bloodCells();
  const a = segment(d, 0, red),
    b = segment(d, 1, red);
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hit = ray.intersectObjects(d.group.children, true).find((h) => {
        let p: T.Object3D | null = h.object;
        while (p && p !== d.group) {
          if (!p.visible) return false;
          p = p.parent;
        }
        return true;
      });
      return hit?.object.name;
    },
    update(_f, _seconds, _breath, target, cut, t = 0, _delayed, study) {
      const mode = study?.duplex ?? "paired",
        now = duplexAt(mode, t);
      a(mode, now.a, cut);
      b(mode, now.b, cut);
      d.focus(target);
    },
  };
}
