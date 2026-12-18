import * as T from "three";
import { diorama, sheet, sin, cos, noise, smooth, pi, tissue, v3, type InteriorScene } from "./tissue";
import { cell, smallBall, spot, scatter, channel, type Section } from "./cells";
import { bed, releaseAt, granule, type Fusion } from "./granule";

const curve = (rows: number[][]) => new T.CatmullRomCurve3(rows.map(([x, y, z = 0.1]) => v3(x, y, z)));
function outline() {
  return curve([
    [-11.49, -10.3],
    [-13.5, -7.8],
    [-14.2, -3.8],
    [-14.7, 0.2],
    [-13.5, 4.2],
    [-11, 7.3],
    [-7.2, 8.8],
    [-4.7, 9.12],
    [-1, 8.94],
    [3.2, 9.3],
    [6.45, 9.35],
    [10.65, 7.45],
    [13.63, 4.82],
    [14.68, 1.68],
    [14.13, -4.21],
    [12.72, -8.25],
    [11.49, -10.3],
  ]);
}
function body(s: Section) {
  const edge = outline(),
    g = sheet(44, 140);
  for (let j = 0; j <= g.columns; j++) {
    const b = edge.getPointAt(j / g.columns);
    for (let i = 0; i <= g.rows; i++) {
      const u = i / g.rows,
        gap = u ** 0.9;
      const x = b.x * gap,
        y = -10.3 + (b.y + 10.3) * gap;
      // Let the cut recede behind the lipid section, including the curved
      // underside of the fusion pore when the two surfaces meet.
      const recess = smooth(5.6, 3.2, Math.abs(x + 1.58)) * smooth(-2.7, -6.1, y);
      const z =
        -0.87 - 3.54 * recess - 0.19 * cos(y * 2.42 + x * 0.88) * sin(x * 0.7) + 0.76 * smooth(0.9, 1, u);
      g.points.setXYZ(i * (g.columns + 1) + j, x, y, z);
      const shade =
        0.66 + 0.093 * sin(x * 1.12 + cos(y)) + 0.084 * cos(y * 1.53) + 0.095 * noise(i * 200 + j);
      g.color.setXYZ(i * (g.columns + 1) + j, shade + 0.13, shade + 0.1, shade);
    }
  }
  g.finish();
  s.add("cell", new T.Mesh(g.g, tissue(0xae5b51, "mucosa", 0.42, 2.56, 0.13)));
  const sleeve = sheet(130, 22);
  for (let i = 0; i <= sleeve.rows; i++) {
    const u = i / sleeve.rows,
      p = edge.getPointAt(u),
      d = edge.getTangentAt(u);
    for (let j = 0; j <= sleeve.columns; j++) {
      const t = j / sleeve.columns,
        roll = 0.44 * sin(4.35 * t) - 0.92 * t;
      sleeve.points.setXYZ(i * (sleeve.columns + 1) + j, p.x + d.y * roll, p.y - d.x * roll, 0.16 - 6 * t);
      sleeve.color.setXYZ(i * (sleeve.columns + 1) + j, 1, 1, 1);
    }
  }
  sleeve.finish();
  s.add("membrane", new T.Mesh(sleeve.g, tissue(0x637199, "edge", 0.47, 2.2, 0.12)));
  const heads = scatter(s, "membrane", smallBall(), spot(0x6999c5, 0.085), 690);
  for (let i = 0; i <= 276; i++) {
    const u = i / 276,
      p = edge.getPointAt(u),
      d = edge.getTangentAt(u);
    for (const side of [-1, 1]) heads.put(p.x + 0.177 * side * d.y, p.y - 0.177 * side * d.x, 0.25, 0.123);
  }
  heads.end();
  const outlineLight = spot(0x87efff, 1.15);
  const sparks = [-1, 1].map(() =>
    s.add("membrane", new T.Mesh(new T.SphereGeometry(1, 18, 10), outlineLight)),
  );
  return (t: number) => {
    const wave = smooth(0.15, 0.335, t);
    for (const [idx, x] of sparks.entries()) {
      const u = 0.506 + (idx === 0 ? -0.506 : 0.494) * wave;
      x.position.copy(edge.getPointAt(u)).z = 0.48;
      x.quaternion.setFromUnitVectors(v3(1, 0, 0), edge.getTangentAt(u));
      const size = 0.62 * sin(wave * pi) ** 0.5;
      x.scale.set(size * 3, size * 0.68, size * 0.44);
      x.visible = size > 0.005;
    }
  };
}
function contents(s: Section) {
  const nucleus = s.add("cell", new T.Mesh(cell(7), tissue(0x875697, "mucosa", 0.41, 7.7, 0.056)));
  nucleus.scale.set(5.05, 4.55, 4.6);
  nucleus.position.set(-5.2, 1.63, -1);
  const spotty = scatter(s, "cell", smallBall(), tissue(0x532f6a, "fluid", 0.38, 2.9), 32);
  for (let i = 0; i < 29; i++) {
    const r = 3.6 * Math.sqrt(noise(i + 9)),
      a = i * 2.4;
    spotty.put(-5.2 + r * cos(a), 1.62 + r * sin(a), 0.37, 0.13 + 0.29 * noise(i + 543));
  }
  spotty.end();
  const golgi = tissue(0xb88372, "vessel", 0.33, 1.9);
  for (let i = 0; i < 7; i++) {
    const line = curve([
      [0.55 + i * 0.39, -2.9, 0.01],
      [2.5 + i * 0.47, -1.96, 0.14],
      [2.7 + i * 0.52, -0.5, 0.13],
      [2.25 + 0.49 * i, 1.34, 0.11],
      [1.2 + 0.42 * i, 2, 0.02],
    ]);
    s.add("cell", new T.Mesh(new T.TubeGeometry(line, 36, 0.205, 7), golgi));
  }
  const res = scatter(s, "vesicle", smallBall(), spot(0x8b88a8, 0.037), 247);
  const middle = scatter(s, "hormone", smallBall(), spot(0xe3924e, 0.057), 247);
  const p: T.Vector3[] = [];
  for (let k = 0; k < 235; k++) {
    const x = (noise(k + 9341) - 0.5) * 26,
      y = -8.5 + 16.31 * noise(5445 + k);
    if (
      Math.hypot(x + 5, y - 1.6) < 5.86 ||
      (Math.abs(x) > 11.1 && Math.abs(y) > 4) ||
      (y < -3 && Math.abs(x + 1.58) < 6.1) ||
      (x > 0 && x < 6.42 && y > -3.15 && y < 2.44) ||
      Math.hypot(x, y * 1.28) > 13 ||
      p.some((q) => Math.hypot(q.x - x, q.y - y) < 1.38)
    )
      continue;
    p.push(v3(x, y));
    const r = 0.43 + 0.31 * noise(k + 29);
    res.put(x, y, 0.003, r, r, r * 0.61);
    middle.put(x, y, 0.256, r * 0.72, r * 0.72, r * 0.48);
  }
  res.end();
  middle.end();
}
function nerveEnding(s: Section) {
  const ending = s.add("nerve", new T.Mesh(cell(2), tissue(0x94759e, "mucosa", 0.43, 11.52, 0.034)));
  ending.scale.set(7.3, 3.6, 3.5);
  ending.position.set(-1.1, 14.82, -0.85);
  ending.rotation.z = 0.03;
  const fibre = curve([
    [-25, 19, -2],
    [-17, 17, -1.6],
    [-12.5, 15.12, -1.6],
    [-6, 14.77, -2.2],
  ]);
  s.add("nerve", new T.Mesh(new T.TubeGeometry(fibre, 52, 1.43, 18), tissue(0x907195, "vessel", 0.39, 1.7)));
  const flash = s.add("nerve", new T.Mesh(smallBall(), spot(0xffc5ff, 1.1)));
  const stores = scatter(s, "nerve", smallBall(), spot(0xbb9cc4, 0.16), 38);
  for (let i = 0; i < 28; i++) {
    const r = Math.sqrt(noise(245 + i)),
      a = i * 2.42;
    stores.put(-1 + 5.42 * r * cos(a), 14.7 + 2.46 * r * sin(a), 0.11, 0.34 + 0.17 * noise(78 + i));
  }
  stores.end();
  const switchG = tissue(0x58bfb6, "vessel", 0.27, 1.8);
  const receive = scatter(s, "ach", smallBall(), switchG, 28);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const x = i * 1.82 - 4.2,
        a = (j * 2 * pi) / 5;
      receive.put(
        x + 0.39 * cos(a),
        9.12 + x * 0.03 + 0.09 * cos(x * 1.3),
        0.22 + 0.36 * sin(a),
        0.24,
        0.75,
        0.24,
        -0.14 * cos(a),
      );
    }
  receive.end();
  const released = scatter(s, "ach", smallBall(), spot(0x99f2ae, 0.64), 25);
  return (t: number, b: Fusion) => {
    flash.visible = t < 0.117;
    flash.position.copy(fibre.getPointAt(smooth(0, 0.096, t))).z = 0.38;
    flash.scale.set(1.81, 0.72, 0.45);
    for (let k = 0; k < 25; k++) {
      const u = smooth(0.07 + 0.023 * noise(k), 0.152 + 0.015 * noise(k + 2), t);
      const x = (k % 5) * 1.82 - 4.2;
      const size = 0.16 * smooth(0, 0.11, u) * smooth(0.306, 0.183, t);
      if (size > 0)
        released.put(
          x + (1 - u) * (0.55 * sin(k * 7.33) - 0.15 * x) + 0.12 * cos(k * 2),
          11.82 - 2.35 * u + 0.1 * sin(k),
          0.46 + 0.21 * cos(k * 5.1),
          size,
        );
    }
    released.end();
    switchG.emissive.setHex(0x54fdb4).multiplyScalar(0.52 * b.arrival * smooth(0.38, 0.18, t));
  };
}
function calciumEntry(s: Section) {
  const pore = scatter(s, "calcium", smallBall(), tissue(0x3bbaba, "vessel", 0.34, 2.3), 22);
  const ions = scatter(s, "calcium", smallBall(), spot(0x67f1ff, 1.04), 40);
  return (t: number, a: Fusion, closed: boolean) => {
    const response = (closed ? 0 : a.impulse) * smooth(0.579, 0.443, t);
    for (const x of [-6.4, 3.3]) {
      for (let k = 0; k < 6; k++) {
        const angle = (k * pi) / 3,
          d = 0.402 + 0.245 * response;
        pore.put(
          x + d * cos(angle),
          -10.3,
          0.1 + d * sin(angle),
          0.29,
          0.916,
          0.29,
          0.148 * sin(2 * angle),
          0,
          0.12 * cos(angle),
        );
      }
      for (let i = 0; i < 18; i++) {
        const phase = t - i * 0.015;
        const approach = smooth(0.19, 0.32, phase),
          travel = closed ? 0 : smooth(0.32, 0.455, phase);
        const interrupted = closed ? smooth(0.301, 0.42, phase) : 0;
        const size = 0.14 * smooth(0.12, 0.19, phase) * smooth(0.54, 0.397, phase);
        if (!size) continue;
        ions.put(
          x + (1 - approach) * 1.13 * sin(12 * i) + travel * ((-1.5 - x) * 0.63 + 0.66 * cos(i * 2)),
          -12.81 + 1.62 * approach + (4.25 + 0.69 * sin(i)) * travel - 1.1 * interrupted,
          0.23 + 0.21 * cos(7 * i),
          size,
        );
      }
    }
    pore.end();
    ions.end();
  };
}
export function chromaffinCell(): InteriorScene {
  const s = diorama(),
    surface = body(s),
    blood = channel(s, "blood", bed, 3.13, 12, true);
  contents(s);
  const pulse = nerveEnding(s),
    calcium = calciumEntry(s),
    fuse = granule(s);
  return {
    group: s.group,
    pick: s.pick,
    dispose: s.dispose,
    update(_f, _dt, _breath, target, _opening, t = 0, _delayed, d) {
      const blocked = !!d?.blocked,
        b = releaseAt(t, blocked);
      pulse(t, b);
      surface(t);
      calcium(t, b, blocked);
      s.focus(target);
      fuse(t, b, target);
      blood(t * 0.81);
    },
  };
}
