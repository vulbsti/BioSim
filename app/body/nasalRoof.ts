import * as T from "three";
import { tissue, pi, noise, sin, cos, sheet, v3 } from "./tissue";
import { processes } from "./neurite";
import { scatter, smallBall, type Section } from "./cells";

// An oblique sample of the cribriform plate. Place the six holes
// from intersections with the actual bundles, including the more
// posterior pair. Cut away the near margin to expose each passage.
const height = (x: number) => 1.63 - 0.171 * x;
export function foramen(g: T.BufferGeometry) {
  const p = g.getAttribute("position"),
    idx = g.index!;
  const box = new T.Box3();
  for (let i = 0; i < idx.count; i += 3)
    for (let j = 0; j < 3; j++) {
      const a = v3().fromBufferAttribute(p, idx.getX(i + j)),
        b = v3().fromBufferAttribute(p, idx.getX(i + ((j + 1) % 3)));
      const h = a.y - height(a.x),
        k = b.y - height(b.x);
      if (h * k <= 0 && h !== k) box.expandByPoint(a.lerp(b, h / (h - k)));
    }
  const center = box.getCenter(v3()),
    size = box.getSize(v3());
  return { x: center.x, z: center.z, r: 0.29 + Math.hypot(size.x, size.z) * 0.5 };
}
export function roofPlate(s: Section, bundles: T.BufferGeometry[]) {
  const holes = bundles.map(foramen);
  const a = new T.Shape();
  a.moveTo(-7, -1.33);
  for (const { x, z, r } of holes) {
    for (let i = 0; i <= 38; i++) {
      const t = -0.06 * pi + (1.12 * pi * i) / 38;
      a.lineTo(x - r * cos(t), -z + r * sin(t));
    }
  }
  a.lineTo(13.13, -0.48);
  a.lineTo(13.45, 2.62);
  a.quadraticCurveTo(9.1, 3.91, 4.6, 3.88);
  a.quadraticCurveTo(-5.92, 3.77, -7.37, 2.44);
  a.closePath();
  for (let i = 0; i < 14; i++) {
    const h = new T.Path(),
      r = 0.13 + noise(i + 2) * 0.241;
    h.absellipse(-5.79 + i * 1.37, 2.12 + 0.45 * sin(2 * i), r * 1.18, r, 0, 2 * pi, true, i);
    a.holes.push(h);
  }
  const g = new T.ExtrudeGeometry(a, {
    depth: 0.79,
    bevelThickness: 0.048,
    bevelSize: 0.051,
    bevelSegments: 3,
    steps: 2,
    curveSegments: 12,
  });
  g.rotateX(-pi / 2);
  const p = g.getAttribute("position");
  const shade = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      j = p.getY(i);
    const f = 0.7 + 0.17 * sin(x * 1.3 + z * 2) + 0.082 * cos(x * 19 + z * 2) + 0.16 * j;
    p.setY(i, j - 0.395 + height(x) + 0.049 * sin(1.35 * x + z) + 0.06 * cos(z * 2.8));
    shade.setXYZ(i, f, f * 0.96, f * 0.89);
  }
  g.setAttribute("color", shade);
  g.computeVertexNormals();
  s.add("plate", new T.Mesh(g, tissue(0xeacea5, "edge", 0.6, 4, 0.025))).userData.openings = holes;
}

// Cut strip below the fibers. Two ridges and a wet free surface keep
// the ends embedded when the specimen is viewed from either side.
export function lining(s: Section) {
  const wall = sheet(118, 54),
    R = (x: number) => 4.74 + 1.29 * sin(x * 0.29) + 0.32 * sin(x * 1.76);
  for (let i = 0; i <= wall.rows; i++) {
    const t = i / wall.rows;
    const x = 3.9 - 11.9 * cos(pi * t),
      wrap = Math.pow(sin(pi * t), 0.42);
    for (let j = 0; j <= wall.columns; j++) {
      const a = (j / wall.columns) * 2 * pi,
        b = R(x) * wrap,
        k = i * (wall.columns + 1) + j;
      const shade =
        0.63 + 0.27 * sin(a) * sin(a) + 0.045 * sin(a * 14 + x * 0.53) + 0.061 * cos(22 * t + 3 * a);
      const z = 2.36 - 0.165 * x + wrap * (1.96 * cos(a) + 0.23 * cos(x * 1.8 + a));
      wall.points.setXYZ(k, x, -15.03 + b * sin(a) + 0.23 * sin(2.65 * x + 0.4 * a), z);
      wall.color.setXYZ(k, shade, shade * 0.84, shade * 0.77);
    }
  }
  wall.finish();
  s.add("lining", new T.Mesh(wall.g, tissue(0xc2716c, "mucosa", 0.4, 2, 0.073)));
  const gland = scatter(s, "lining", smallBall(), tissue(0xd29173, "vessel", 0.41, 5, 0.023), 370);
  for (let i = 0; i < 368; i++) {
    const t = 0.09 + 0.8 * noise(i * 2 + 25);
    const x = 3.9 - 11.9 * cos(pi * t),
      a = 0.32 + 1.05 * noise(i * 3.2);
    const w = 0.08 + 0.23 * noise(i + 902);
    const y = -15.1 + R(x) * Math.pow(sin(pi * t), 0.42) * sin(a);
    const z = 2.36 - 0.165 * x + Math.pow(sin(pi * t), 0.42) * (1.96 * cos(a) + 0.23 * cos(x * 1.8 + a));
    gland.put(x, y, z, w, 0.91 * w, w * 0.72);
  }
  gland.end();
}

// An illustrated cut through the connective tissue surrounding the
// olfactory bundles. The front is recessed so the path stays traceable.
export function bed(s: Section) {
  const w = sheet(95, 68),
    ball = scatter(s, "lining", smallBall(), tissue(0xb06e65, "vessel", 0.45, 2, 0.06), 1600);
  const front = (x: number, y: number) =>
    -0.86 - 0.139 * x + 0.17 * sin(0.81 * x + y * 0.52) + 0.06 * cos(3 * x + 0.72 * y);
  for (let i = 0; i <= w.rows; i++) {
    const a = i / w.rows;
    for (let j = 0; j <= w.columns; j++) {
      const b = j / w.columns,
        t = 2 * pi * b;
      const x = 3.19 + 10.46 * Math.tanh(3.1 * cos(t)) + 0.39 * sin(3 * t + 3 * a);
      const y = -15.4 + a * (15 + height(x));
      const z = front(x, y) + 1.46 * (Math.tanh(2.33 * sin(t)) - 1);
      const v = 0.62 + 0.12 * cos(x * 0.58 + y * 0.73) + 0.04 * sin(11.4 * x - y) + 0.15 * a;
      w.points.setXYZ(i * (w.columns + 1) + j, x, y, z);
      w.color.setXYZ(i * (w.columns + 1) + j, v, v * 0.87, v * 0.81);
    }
  }
  w.finish();
  s.add("lining", new T.Mesh(w.g, tissue(0xb46c75, "mucosa", 0.46, 3.25, 0.094)));
  for (let i = 0; i < 1530; i++) {
    const x = -6.68 + 19.3 * noise(i + 43),
      y = -13.1 + (height(x) + 12.44) * noise(i + 5.41);
    const z = front(x, y) - 0.094;
    const r = 0.042 + 0.103 * noise(i + 9);
    ball.put(x, y, z, r, r * 1.28, r, 0.45 * sin(i));
  }
  ball.end();
  const veins = processes(s, "lining", tissue(0x964557, "vessel", 0.47, 1, 0.04), 1410);
  for (let i = 0; i < 9; i++) {
    const x = -5.5 + 2.04 * i;
    const at = (u: number) => {
      const a = x + 0.61 * cos(4 * u + i * 12) + 0.23 * cos(18 * u + i),
        b = -11.83 + u * (11.11 + height(a));
      return v3(a, b, front(a, b) + 0.07);
    };
    veins.join(
      Array.from({ length: 13 }, (_, k) => at(k / 12)),
      0.132,
      27,
    );
    for (let limb = 0; limb < 8; limb++) {
      const t = 0.069 + 0.095 * limb,
        q = at(t),
        dx = (limb % 2 ? -1 : 1) * (0.49 + 0.88 * noise(i + limb * 26));
      const pts = [q];
      for (let j = 1; j <= 6; j++) {
        const a = q.x + dx * (0.21 * j + 0.11 * sin(3 * j)),
          b = q.y + 0.34 * j + 0.21 * sin(j * 4.3 + i);
        pts.push(v3(a, b, front(a, b) + 0.081));
      }
      veins.join(pts, 0.064, 13);
    }
  }
}
