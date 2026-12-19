import * as T from "three";
import { type Section, scatter, disc, smallBall } from "./cells";
import { v3, tissue, noise, sheet, sin, cos, pi, sat, smooth } from "./tissue";
import type { selectionAt } from "../simulation/thymocyte";
import { spans } from "./thymicLobules";

export function thymocyte(d: Section, loop: T.Vector2[], offset = 0) {
  const vessel = (y: number) => spans(loop, y + offset).left;
  // In each lobe the route follows the edge between its own inner
  // and outer tissue. Only the illustrative timing is shared.
  const marks = offset
    ? [
        [0, vessel(-16), -16],
        [0.045, vessel(-11.6), -11.6],
        [0.108, 7.53, -11.1],
        [0.157, 5.44, -9.61],
        [0.207, 4.52, -9.08],
        [0.242, 4.79, -7.12],
        [0.321, 5.26, -6.95],
        [0.423, 5.26, -6.95],
        [0.465, 6.19, -8.42],
        [0.534, 9.31, -8.75],
        [0.588, 11.84, -7.66],
        [0.66, 11.23, -5.63],
        [0.756, 11.23, -5.63],
        [0.807, 9.54, -4.27],
        [0.847, 8.56, -3.23],
        [0.914, vessel(-2.93), -2.93],
        [1, vessel(1.023), 1.023],
      ]
    : [
        [0, vessel(-16), -16],
        [0.045, vessel(-11.6), -11.6],
        [0.108, -16.02, -11.1],
        [0.157, -18.03, -9.61],
        [0.207, -21.75, -9.08],
        [0.242, -21.5, -7.12],
        [0.321, -19.58, -6.95],
        [0.423, -19.58, -6.95],
        [0.465, -18.62, -8.42],
        [0.534, -14.9, -8.75],
        [0.588, -12, -7.66],
        [0.66, -11.22, -5.63],
        [0.756, -11.22, -5.63],
        [0.807, -13.54, -4.27],
        [0.847, -15.19, -3.23],
        [0.914, vessel(-2.93), -2.93],
        [1, vessel(1.023), 1.023],
      ];
  function position(t: number) {
    let i = 1;
    while (i < marks.length - 1 && t > marks[i][0]) i++;
    const [s, x, y] = marks[i - 1],
      [e, a, b] = marks[i];
    const f = smooth(s, e, t);
    const h = y + f * (b - y);
    return v3(t < 0.045 || t > 0.914 ? vessel(h) : x + f * (a - x), h + offset, 1.18);
  }
  const lumen = sheet(130, 21),
    edges: T.Vector3[][] = [[], []];
  for (let i = 0; i <= lumen.rows; i++) {
    const y = -20.75 + (22.68 * i) / lumen.rows,
      x = vessel(y);
    const w = 0.89 + 0.052 * sin(4 * y);
    for (let j = 0; j <= lumen.columns; j++) {
      const u = (j / lumen.columns) * 2 - 1;
      const v = v3(x + u * w, y + offset, 0.381 + 0.443 * u * u);
      if (j === 0 || j === lumen.columns) edges[j === 0 ? 0 : 1].push(v);
      lumen.points.setXYZ(i * (lumen.columns + 1) + j, v.x, v.y, v.z);
    }
  }
  lumen.finish();
  d.add("vein", new T.Mesh(lumen.g, tissue(0x791732, "fluid", 0.31, 4, 0.02)));
  const lining = tissue(0xd24a56, "vessel", 0.33, 4, 0.013);
  for (const side of edges)
    d.add("vein", new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(side), 178, 0.135, 10), lining));
  const red = scatter(d, "vein", disc(), tissue(0xca1926, "fluid", 0.31, 1.28, 0.0016), 19);
  const nucleus = tissue(0x046960, "vessel", 0.36, 4.7, 0.005),
    membrane = tissue(0x56d4ad, "fluid", 0.29, 4.6, 0.006);
  membrane.transparent = true;
  membrane.side = T.FrontSide;
  membrane.opacity = 0.54;
  const surface = new T.SphereGeometry(1, 48, 32),
    pts = surface.getAttribute("position");
  for (let i = 0; i < pts.count; i++) {
    const x = pts.getX(i),
      y = pts.getY(i),
      z = pts.getZ(i);
    const s = 1 + 0.051 * sin(7 * x - 5 * y) * cos(3 * z) + 0.027 * cos(17 * y + 11 * z);
    pts.setXYZ(i, x * s, y * s, z * s);
  }
  surface.computeVertexNormals();
  const cell = d.add("cell", new T.Mesh(surface, membrane));
  const core = d.add("cell", new T.Mesh(new T.SphereGeometry(0.65, 32, 21), nucleus));
  const vesicles = scatter(d, "cell", smallBall(), tissue(0x9be9c2, "fluid", 0.41, 3.9, 0.002), 24);
  // A sparse network of epithelial processes extends into the lobule.
  function partner(x: number, y: number, zone: string, direction: number) {
    const paint = tissue(0xd79b70, "vessel", 0.42, 5.69, 0.005);
    const g = new T.SphereGeometry(1, 104, 68),
      a = g.getAttribute("position");
    const arms = Array.from({ length: 8 }, (_, i) => {
      const theta = direction + (i - 3.5) * 0.593 + noise(i + 7 * x) * 0.39;
      return { vx: cos(theta), vy: sin(theta), reach: 0.45 + 1.38 * noise(i - 36 * x) };
    });
    for (let k = 0; k < a.count; k++) {
      const u = a.getX(k),
        v = a.getY(k),
        w = a.getZ(k);
      let r =
        0.842 + 0.068 * sin(5 * u + direction) * cos(v * 6) + 0.072 * sin(7 * v + direction) * sin(3 * w);
      for (const { vx, vy, reach } of arms) r += reach * Math.pow(Math.max(0, vx * u + vy * v), 47);
      const offset = 0.128 * sin(2 * r + u * 4 + direction);
      a.setXYZ(k, x + r * u + offset * v, y + r * v - offset * u, 1.09 + 0.69 * w - 0.29 * (r - 0.8));
    }
    g.computeVertexNormals();
    d.add(zone, new T.Mesh(g, paint));
    d.add(
      zone,
      new T.Mesh(
        new T.SphereGeometry(0.409, 22, 16).scale(1, 0.77, 0.8),
        tissue(0x8f5544, "fluid", 0.34, 3.8, 0.005),
      ),
    ).position.set(x + 0.13, y + 0.1, 1.525);
    return paint;
  }
  const first = partner(offset ? 5.39 : -19.45, -5.36 + offset, "cortex", pi / 2),
    second = partner(offset ? 12.8 : -9.647, -5.61 + offset, "medulla", 0);
  const debris = scatter(d, "cell", smallBall(), tissue(0x3c9b77, "fluid", 0.32, 2.4, 0.002), 9);
  const scavenger = d.add("cell", new T.Mesh(surface.clone(), tissue(0xb7814e, "vessel", 0.42, 5.8, 0.013)));
  const cleanCore = d.add(
    "cell",
    new T.Mesh(new T.SphereGeometry(0.48, 18, 14), tissue(0x704240, "fluid", 0.42, 4.3, 0.009)),
  );
  function update(v: ReturnType<typeof selectionAt>, t: number) {
    const p = position(v.phase),
      a = v.clearance;
    const size = (1 - a * 0.912) * (0.74 + 0.064 * sin(74 * t) + 0.084 * v.contact);
    const s = smooth(0.03, 0.123, t) * (1 - v.exit);
    p.z = 0.956 + 0.397 * s;
    const squash = 0.24 * sin(t * 92) * (1 - v.contact);
    cell.position.copy(p);
    cell.scale.set(size * (1 + 0.14 * v.contact + squash), size * (1 - 0.134 * v.contact - squash), size);
    const clearing = smooth(0.015, 0.85, a);
    const retreat = 1 - smooth(0.6, 1, a);
    core.position.copy(p).add(v3(-0.106, 0.01, 0.125).multiplyScalar(1 - a));
    core.scale.setScalar(size);
    cell.visible = core.visible = a < 0.99;
    cell.userData.site = v.site;
    const color = new T.Color(v.signal > 0.8 ? 0xff733d : 0x18eeba);
    membrane.emissive.copy(color).multiplyScalar(0.34 + 0.74 * v.signal);
    nucleus.emissive.copy(color).multiplyScalar(0.083 + 0.23 * v.signal);
    for (const [i, m] of [first, second].entries())
      m.emissive
        .setRGB(0.87, 0.29, 0.02)
        .multiplyScalar((v.phase < 0.5 ? i === 0 : i === 1) ? v.contact * 0.73 : 0);
    for (let j = 0; j < 24; j++) {
      const ang = j * 2.39,
        h = (j + 0.5) / 24,
        r = size * Math.sqrt(1 - h * h) * 0.84;
      vesicles.put(p.x + cos(ang) * r, p.y + sin(ang) * r, p.z + size * h * 0.81, size * 0.062);
    }
    vesicles.end();
    vesicles.mesh.visible = cell.visible;
    for (let j = 0; j < 9; j++) {
      const r = 0.9 * clearing * retreat;
      debris.put(p.x + r * cos(j * 2.4), p.y + r * sin(j * 2.4), p.z + 0.18, 0.23 * clearing * retreat);
    }
    debris.end();
    debris.mesh.visible = a > 0 && a < 1;
    scavenger.visible = cleanCore.visible = a > 0;
    scavenger.position.copy(p).add(v3(-1.81 + 1.618 * clearing, -0.25, clearing - 0.54));
    scavenger.scale.set(1.17 * clearing, clearing, 0.82 * clearing);
    cleanCore.position.copy(scavenger.position).add(v3(-0.32, 0.22, 0.64));
    cleanCore.scale.setScalar(clearing);
    for (let j = 0; j < 19; j++) {
      const u = (1 + t * 2.57 + (j + 0.27 * noise(j * 12 + 7)) / 19) % 1;
      const y = -20.72 + u * 22.57,
        x = vessel(y);
      const r = (0.382 + 0.084 * noise(j + 4)) * sat(36 * Math.min(u, 1 - u));
      red.put(
        x + 0.254 * sin(j + y * 3.41),
        y + offset,
        0.65,
        r,
        r,
        r,
        0.2 * cos(j + 2 * y),
        pi / 2 + 1.13 * sin(j * 17 + y),
        0.2 * sin(y),
      );
    }
    red.end();
  }
  return { update, position };
}
