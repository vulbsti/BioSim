import * as T from "three";
import type { Section } from "./cells";
import { smooth, bump, v3, pi, sin, cos, sheet } from "./tissue";
import { eyeZ, lidY, type TearState } from "./tearModel";

// The highlighted volume follows the sac and duct in the atlas. It ends
// beneath the inferior concha. Interpolate between the sampled sections.
const stations = [
  [-14.9, -2.1, 11.95],
  [-14.9, -5.8, 10.71],
  [-14.72, -9.1, 9.59],
  [-14.34, -14.1, 9.02],
  [-14.7, -17.8, 8.89],
  [-14.4, -20.5, 8.93],
  [-14.7, -23.1, 7.63],
  [-15.6, -25.8, 5.1],
  [-16.3, -28.5, 3.36],
  [-16.1, -30.9, 3.41],
  [-16.31, -32.56, 4.24],
];
function fluid(s: Section, name: string, root: T.Group, points: number[][], radius: number) {
  const path = new T.CatmullRomCurve3(points.map((p) => v3(p[0], p[1], p[2])));
  const g = new T.TubeGeometry(path, 80, radius, 16);
  const uv = g.getAttribute("uv"),
    p = g.getAttribute("position");
  const c = new T.BufferAttribute(new Float32Array(3 * uv.count), 3);
  g.setAttribute("color", c);
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      a = path.getPointAt(u);
    const q = v3().fromBufferAttribute(p, i).sub(a);
    if (name === "duct")
      q.multiplyScalar(0.83 + 0.56 * bump((u - 0.14) / 0.13) + 0.28 * smooth(0.66, 0.87, u));
    q.add(a);
    p.setXYZ(i, q.x, q.y, q.z);
  }
  const m = new T.MeshPhongMaterial({
    color: 0x69edff,
    emissive: 0x156885,
    shininess: 65,
    specular: 0xdfffff,
    vertexColors: true,
    side: T.DoubleSide,
  });
  const tube = s.add(name, new T.Mesh(g, m), root);
  tube.renderOrder = 2;
  return (front: number, tail = 0) => {
    const a = Math.round(80 * front),
      b = Math.round(80 * tail);
    tube.visible = a > b;
    g.setDrawRange(96 * b, 96 * Math.max(0, a - b));
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i);
      const brightness =
        0.49 +
        0.5 * bump((u - front) / 0.09) +
        0.22 * sin(26 * u - front * 18 + 0.42 * cos(uv.getY(i) * pi * 2));
      c.setXYZ(i, brightness * 0.89, brightness, brightness * 1.08);
    }
    c.needsUpdate = true;
  };
}
export function tearDrainage(s: Section, root: T.Group) {
  const down = fluid(s, "duct", root, stations, 0.69);
  const through = [-1, 1].map((d) =>
    fluid(
      s,
      "corner",
      root,
      [
        [-10.76, -2.46 + d * 0.82, 13.16],
        [-11.4, -2.52 + d * 1.62, 12.92],
        [-13.35, -2.77 + d * 1.03, 12.67],
        [-14.25, -2.61 + d * 0.41, 12.59],
        stations[0],
      ],
      0.19,
    ),
  );
  const plugs = [-1, 1].map((d) => {
    const m = s.add(
      "corner",
      new T.Mesh(
        new T.SphereGeometry(0.47, 28, 20),
        new T.MeshStandardMaterial({ color: 0xeb8247, roughness: 0.34 }),
      ),
      root,
    );
    m.position.set(-10.76, -2.46 + d * 0.82, 13.32);
    return m;
  });
  const supply = [0, 1, 2, 3].map((i) =>
    fluid(
      s,
      "gland",
      root,
      [
        [6.6 + i * 1.5, 12.9 - i, 7.1 - i * 0.24],
        [6.7 + i * 1.2, 10.2 - i * 0.84, 8.1 - i * 0.22],
        [5 + i * 1.6, 7.9 - i, 10.31 - i * 0.5],
        [4 + i * 1.72, 5.32 - i * 0.55, 12.04 - i * 0.86],
      ],
      0.154,
    ),
  );
  const puddle = s.add(
    "corner",
    new T.Mesh(
      new T.SphereGeometry(1, 42, 20),
      new T.MeshPhongMaterial({
        color: 0x55c9eb,
        specular: 0xc8fcff,
        shininess: 48,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      }),
    ),
    root,
  );
  puddle.position.set(-11.19, -2.42, 13.42);
  puddle.renderOrder = 7;
  const exit = s.add(
    "duct",
    new T.Mesh(
      new T.SphereGeometry(1, 30, 24),
      new T.MeshPhongMaterial({ color: 0x69edff, shininess: 65, specular: 0xdfffff }),
    ),
    root,
  );
  const drop = sheet(60, 24);
  const glob = s.add(
    "film",
    new T.Mesh(
      drop.g,
      new T.MeshPhongMaterial({
        color: 0x5fc8de,
        specular: 0xc8fcff,
        shininess: 65,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    ),
    root,
  );
  glob.renderOrder = 8;
  return (f: TearState) => {
    const { t, closed } = f;
    const front = closed ? 0 : smooth(0.427, 0.863, t);
    down(front, closed ? 0 : 0.63 * smooth(0.68, 1, t));
    through.forEach((flow, i) =>
      flow(closed ? 0 : smooth(0.361 + 0.02 * i, 0.462, t), closed ? 0 : smooth(0.61, 0.78, t)),
    );
    plugs.forEach((p) => (p.visible = closed));
    for (let i = 0; i < supply.length; i++)
      supply[i](smooth(0.013 * i, 0.14 + 0.013 * i, t), smooth(0.165, 0.325, t));
    const q = f.corner;
    puddle.scale.set(0.47 + 1.5 * q, 0.57 + 1.73 * q, 0.35 + q);
    const end = smooth(0.79, 0.99, t);
    exit.visible = !closed && end > 0;
    exit.position.set(-16.3, -32 - end * 1.6, 4.2);
    exit.scale.set(0.84 * end, 1.45 * end, 0.79 * end);
    glob.visible = f.spill > 0;
    if (!glob.visible) return;
    const startX = -7.1,
      startY = lidY(startX, false, 0);
    const extent = 1.16 + f.slide * 11.1;
    for (let i = 0; i <= drop.rows; i++) {
      const u = i / drop.rows;
      const x = startX + 0.39 * sin(3 * u * f.slide);
      const y = startY - u * extent;
      const z = eyeZ(x, y) + 1.18 + 0.96 * bump((u - 0.91) / 0.13);
      const r =
        Math.sqrt(f.spill / 0.3) *
        (0.19 + 0.99 * bump((u - 0.91) / 0.115)) *
        Math.sqrt(Math.min(1, 13 * (1 - u)));
      for (let j = 0; j <= drop.columns; j++) {
        const a = (2 * pi * j) / drop.columns;
        drop.points.setXYZ(i * (drop.columns + 1) + j, x + r * cos(a), y, z + 0.84 * r * sin(a));
      }
    }
    drop.finish();
  };
}
