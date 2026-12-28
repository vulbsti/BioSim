import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { spot, type Section } from "./cells";
import { contour, section } from "./incision";
import { sin, cos, pi, v3, noise, smooth, tissue } from "./tissue";

function strand(a: T.Vector3[], r: number, n = 23, loop = false) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(a, loop), n, r, 7, loop);
}
function joined(a: T.BufferGeometry[]) {
  const g = mergeGeometries(a);
  for (const child of a) child.dispose();
  return g;
}
// A small cut through several curved mitochondria. The internal
// folds are continuous with the inner edge at alternating sides.
function mitochondria() {
  const shadow: T.BufferGeometry[] = [],
    outside: T.BufferGeometry[] = [],
    membrane: T.BufferGeometry[] = [],
    folds: T.BufferGeometry[] = [];
  for (const [i, [x, y, angle, length, r]] of [
    [0.39, -6.63, -0.39, 1.92, 0.73],
    [-2.24, -4.32, 0.48, 1.35, 0.56],
    [2.57, -3.09, -0.43, 1.52, 0.53],
    [2.62, -9.45, 0.24, 1.38, 0.49],
    [-2.5, -9.14, -0.23, 1.6, 0.61],
    [-2.74, -17.56, -0.1, 1.46, 0.42],
    [1.19, -20.44, 1.4, 1.36, 0.46],
  ].entries()) {
    const at = (u: number, w: number, z: number) => {
      const a = w * r + (0.16 + 0.13 * cos(i)) * cos(pi * u + 0.47 * i),
        b = u * length;
      return v3(x + a * cos(angle) - b * sin(angle), y + a * sin(angle) + b * cos(angle), z);
    };
    const perimeter = (scale: number, z: number) =>
      Array.from({ length: 52 }, (_, j) => {
        const v = (j * 2 * pi) / 52,
          u = cos(v);
        return at(scale * u, scale * sin(v) * (1 + 0.47 * u * u), z);
      });
    const floor = perimeter(1.103, 0.12);
    shadow.push(
      new T.ShapeGeometry(new T.Shape(floor.map((p) => new T.Vector2(p.x, p.y)))).translate(0, 0, 0.106),
      strand(floor, 0.078, 52, true),
    );
    const path = perimeter(1, 0.42);
    const face = new T.ShapeGeometry(new T.Shape(path.map((p) => new T.Vector2(p.x, p.y))));
    outside.push(face.translate(0, 0, 0.301), strand(path, 0.088, 64, true));
    membrane.push(strand(perimeter(0.975, 0.354), 0.081, 62, true));
    membrane.push(strand(perimeter(0.83, 0.515), 0.047, 56, true));
    for (let j = -3; j <= 3; j++) {
      const u = 0.191 * j + 0.014 * sin(8 * j + i),
        sign = (j + i) % 2 === 0 ? 1 : -1;
      const end = 0.29 + 0.27 * cos(2 * j + i);
      const w = Math.sqrt(1 - u * u) * sign;
      // Leave relief beneath each profile so a fold has depth in side views.
      membrane.push(
        strand([at(u, 0.783 * w, 0.41), at(u - 0.009, 0.16 * w, 0.42), at(u, -end * w, 0.449)], 0.078, 12),
      );
      folds.push(
        strand(
          [
            at(u - 0.04, 0.8 * w, 0.532),
            at(u - 0.048, 0.31 * w, 0.59),
            at(u - 0.04, -end * w, 0.59),
            at(u + 0.025, -(end + 0.13) * w, 0.593),
            at(u + 0.06, 0.18 * w, 0.56),
            at(u + 0.056, 0.8 * w, 0.532),
          ],
          0.045,
          16,
        ),
      );
    }
  }
  return {
    shadow: joined(shadow),
    outside: joined(outside),
    membrane: joined(membrane),
    folds: joined(folds),
  };
}

export function openColonocyte(d: Section, g: T.BufferGeometry, apex: T.Vector3, r: number) {
  const { x, y, z } = apex;
  const at = z + 0.38;
  const back = new T.Plane(v3(0, 0, -1), at);
  const lower = new T.Plane(v3(0, -1, 0), y + 1);
  const upper = new T.Plane(v3(0, 1, 0), -y - 1);
  const shell = tissue(0xc36b5c, "mucosa", 0.39, 2.51, 0.053);
  shell.clippingPlanes = [back, lower];
  shell.clipIntersection = true;
  g.scale(r, 5.15, r).translate(x, y - 11.6, z);
  d.add("cells", new T.Mesh(g, shell));
  const inside: T.Mesh[] = [];
  function add(name: string, shape: T.BufferGeometry, m: T.MeshStandardMaterial) {
    m.clippingPlanes = [upper];
    const part = d.add(name, new T.Mesh(shape, m));
    inside.push(part);
    return part;
  }
  const loops = contour(g, "z", at);
  const body = tissue(0x984640, "vessel", 0.43, 1.96, 0.11);
  add("cells", section(loops).translate(0, 0, at), body);
  if (loops.length) {
    const rim = loops[0].map((p) => v3(p.x, p.y, at + 0.064));
    add("cells", strand(rim, 0.115, 129, true), tissue(0xf6996e, "vessel", 0.29, 2));
  }
  const edge = tissue(0xd68859, "vessel", 0.36, 1.42, 0.037);
  edge.clippingPlanes = [new T.Plane(v3(0, 0, 1), -at)];
  const cap = d.add("cells", new T.Mesh(new T.CircleGeometry(1, 44).rotateX(-pi / 2), edge));
  const rim: T.Vector3[] = [],
    nucleus: T.BufferGeometry[] = [],
    speckles: T.BufferGeometry[] = [];
  for (let n = 0; n < 69; n++) {
    const a = (n * 2 * pi) / 69,
      s = 1 + 0.029 * cos(3 * a) + 0.018 * sin(7 * a);
    rim.push(v3(x + 2.19 * s * cos(a), y - 15 + 3.44 * s * sin(a), z + 0.63 + 0.06 * cos(8 * a)));
  }
  add("nucleus", strand(rim, 0.12, 94, true), tissue(0xcf847e, "vessel", 0.33, 3.48));
  const chromatin = new T.SphereGeometry(1, 48, 38);
  const xyz = chromatin.getAttribute("position");
  for (let j = 0; j < xyz.count; j++) {
    const p = v3().fromBufferAttribute(xyz, j);
    p.multiplyScalar(1 + 0.027 * sin(6 * p.y + 3 * p.x) + 0.018 * cos(8 * p.x + 4 * p.z));
    xyz.setXYZ(j, p.x, p.y, p.z);
  }
  chromatin.computeVertexNormals();
  add(
    "nucleus",
    chromatin.scale(2.16, 3.38, 1.16).translate(x, y - 15, z + 0.53),
    tissue(0x995783, "vessel", 0.4, 2.64, 0.135),
  );
  nucleus.push(new T.SphereGeometry(0.703, 23, 15).translate(x + 0.58, y - 14.46, z + 1.56));
  for (let j = 0; j < 123; j++) {
    const a = j * 2.4,
      s = 0.68 + 0.286 * noise(455 + j);
    const rx = cos(a) * s,
      ry = sin(a) * s;
    const p = v3(x + 2.106 * rx, y - 15 + 3.31 * ry, z + 0.51 + 1.153 * Math.sqrt(1 - s * s));
    (j % 4 ? speckles : nucleus).push(
      new T.SphereGeometry(0.059 + 0.147 * noise(j + 107), 8, 6).scale(1, 1.2, 0.81).translate(p.x, p.y, p.z),
    );
  }
  add("nucleus", joined(nucleus), tissue(0x623664, "vessel", 0.44, 2.29));
  add("nucleus", joined(speckles), tissue(0xb87997, "vessel", 0.49, 1.95));
  const packets: T.BufferGeometry[] = [],
    fibres: T.BufferGeometry[] = [];
  // Short rootlets behind the apical brush and a folded perinuclear network.
  for (let i = 0; i < 32; i++) {
    const a = x + 3.52 - i * 0.221;
    const b = y - 0.02 - 0.047 * (a - x) ** 2;
    fibres.push(
      strand(
        [
          v3(a, b, z + 0.61),
          v3(a - 0.04, b - 0.51, z + 0.67),
          v3(a + 0.14 * sin(i), b - 1.25 - 0.52 * noise(i + 521), z + 0.62),
        ],
        0.044,
        6,
      ),
    );
  }
  for (let i = 0; i < 14; i++) {
    const sign = i % 2 === 0 ? 1 : -1;
    const p = Array.from({ length: 21 }, (_, n) => {
      const a = -1.12 + n * 0.13 + 0.26 * noise(i + 7);
      const r = 0.18 * Math.floor(i / 2) + 0.1 * sin(9 * a + 1.3 * i) + 0.063 * cos(6 * a);
      return v3(
        x + sign * (2.55 + r) * cos(a),
        y - 15 + (3.58 + r) * sin(a),
        z + 0.59 + 0.055 * sin(0.38 * n + 2 * i),
      );
    });
    fibres.push(strand(p, 0.061, 31));
  }
  add("cells", joined(fibres), tissue(0xbd6a65, "vessel", 0.35, 2.4));

  for (let k = 0; k < 7; k++) {
    const a = Array.from({ length: 13 }, (_, j) =>
      v3(
        x - 1.26 + j * 0.244 + 0.13 * sin(k * 2 + j * 0.48),
        y - 9.3 - k * 0.28 + 0.39 * cos(0.38 * j + 0.42 * k),
        z + 0.72 + 0.08 * sin(k + j),
      ),
    );
    packets.push(strand(a, 0.081, 19));
    for (const end of [a[0], a[12]]) {
      packets.push(new T.SphereGeometry(0.122 + 0.05 * noise(k), 10, 7).translate(end.x, end.y, end.z));
    }
  }
  add("cells", joined(packets), tissue(0xcb746a, "vessel", 0.33, 2.66));
  const grains: T.BufferGeometry[] = [];
  for (let j = 0; j < 390; j++) {
    const a = x + 7 * (noise(421 + j) - 0.5),
      b = y - 1.6 - noise(901 + j) * 19.7;
    if (Math.hypot(a - x, (b - y + 15) * 0.61) < 2.28) continue;
    grains.push(
      new T.SphereGeometry(0.031 + noise(j + 278) * 0.091, 7, 5).translate(
        a,
        b,
        z + 0.49 + 0.21 * noise(558 + j),
      ),
    );
  }
  add("cells", joined(grains), tissue(0xd28b7e, "vessel", 0.38, 1.84));
  const { shadow, outside, membrane, folds } = mitochondria();
  const inner = spot(0xffbd62, 0.11);
  add("mitochondria", shadow.translate(x, y, at), tissue(0x623233, "vessel", 0.48, 2.22));
  add("mitochondria", outside.translate(x, y, at), tissue(0xc15c32, "vessel", 0.33, 1.76));
  add("mitochondria", membrane.translate(x, y, at), tissue(0xd98246, "vessel", 0.29, 2.1, 0.136));
  add("mitochondria", folds.translate(x, y, at), inner);
  // Slide a section downwards, leaving both neighbouring cells whole.
  function open(q: number) {
    const u = smooth(0.764, 0.896, q);
    const level = y + 0.79 - 24.7 * u;
    lower.constant = level;
    upper.constant = -level;
    const f = (level - y + 11.6) / 5.15;
    cap.visible = u > 0 && Math.abs(f) < 2.22;
    if (cap.visible) {
      const s = r * (1 - 0.66 * smooth(1.99, 2.33, Math.abs(f)));
      cap.scale.set(s, 1, s * 0.97);
      cap.position.set(x, level, z);
    }
    for (const part of inside) part.visible = u > 0;
    inner.emissiveIntensity = 0.13 + smooth(0.898, 0.962, q) * (0.59 + 0.16 * sin(q * 165));
  }
  // Discard the removed portion of the shell for picking too.
  function pick(ray: T.Raycaster) {
    const hit = ray.intersectObjects(d.group.children, true).find(({ object, point }) => {
      if (!object.visible || !object.name || !(object instanceof T.Mesh)) return false;
      const m = object.material as T.Material;
      const planes = m.clippingPlanes;
      if (!planes) return true;
      return m.clipIntersection
        ? planes.some((p) => p.distanceToPoint(point) >= 0)
        : planes.every((p) => p.distanceToPoint(point) >= 0);
    });
    return hit?.object.name;
  }
  return { open, pick };
}
