import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { diorama, type InteriorScene, sheet, v3, pi, cos, sin, smooth, noise, tissue, sat } from "./tissue";
import { scatter, smallBall, spot, disc, type Section } from "./cells";

// A section below the arterial endothelium. Particle and carrier sizes
// are enlarged independently. t indexes events, never seconds or plaque age.
const mix = T.MathUtils.lerp;
const tau = 2 * pi;
export function foamAt(t: number) {
  const bind = smooth(0.115, 0.229, t),
    wrap = smooth(0.25, 0.386, t),
    seal = smooth(0.366, 0.45, t);
  const detach = smooth(0.418, 0.48, t);
  const transport = smooth(0.448, 0.624, t);
  const release = smooth(0.57, 0.735, t);
  const storage = smooth(0.755, 0.969, t);
  return {
    x: mix(-1.39, -0.968, bind) + 0.346 * wrap + 0.163 * detach + 0.627 * transport,
    z: 0.119 * detach,
    y: mix(0.22, -0.19, bind) - 0.072 * sin(pi * transport) + 0.146 * transport,
    indent: seal < 0.68 ? wrap : 0,
    recoil: seal < 0.68 ? 0 : 1 - smooth(0.419, 0.468, t),
    wrap,
    transport,
    seal,
    intact: 1 - release,
    release,
    storage,
  };
}
type Uptake = ReturnType<typeof foamAt>;
const sphere = (n = 26) => new T.SphereGeometry(1, n, Math.round(n * 0.72));
const paint = (hue: number, scale = 19, rough = 0.44) => tissue(hue, "vessel", rough, scale, 0.0095);
function strand(path: T.Vector3[], radius: number, segments = 28, closed = false) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(path, closed), segments, radius, 6, closed);
}
function taper(pts: T.Vector3[], r: number, length: number, process = false) {
  const g = strand(pts, r, length),
    p = g.getAttribute("position");
  const delta = v3(),
    base = v3();
  for (let k = 0; k <= length; k++) {
    const t = k / length;
    const f =
      (process ? 1 - 0.79 * smooth(0.15, 1, t) : 0.93 + 0.073 * sin(t * 11.6)) *
      Math.sqrt(smooth(0, 0.135, t) * smooth(0, 0.135, 1 - t));
    base.copy(g.parameters.path.getPointAt(t));
    for (let i = k * 7; i < (k + 1) * 7; i++) {
      delta.fromBufferAttribute(p, i).sub(base).multiplyScalar(f).add(base);
      p.setXYZ(i, delta.x, delta.y, delta.z);
    }
  }
  g.computeVertexNormals();
  return g;
}
function bundle(d: Section, key: string, lines: T.BufferGeometry[], material: T.Material, parent?: T.Group) {
  const geo = mergeGeometries(lines);
  for (const g of lines) g.dispose();
  return d.add(key, new T.Mesh(geo, material), parent);
}
const surface = (x: number, z: number) => 1.074 + 0.057 * sin(2.18 * x + 0.8 * z) + 0.056 * cos(4 * z + x);
function outside(d: Section) {
  // The lumen is above the seam. The cut retains a deep bed of wavy
  // supporting fibres behind the cell. Two layers turn around the cut.
  const bed = sheet(98, 60);
  for (let i = 0; i <= bed.rows; i++) {
    const x = 6.56 * (i / bed.rows - 0.5);
    for (let j = 0; j <= bed.columns; j++) {
      const v = j / bed.columns;
      const rad = (v < 0.74 ? 0 : (v - 0.74) / 0.26) * pi * 0.5;
      const z = -1.17 + 0.084 * sin(9 * x + 7 * v) + 0.051 * sin(21 * x + 5 * v) + 0.77 * (1 - cos(rad));
      const y = surface(x, z) - 0.17 - 3.29 * (1 - v) + 0.16 * sin(rad);
      const a = i * (bed.columns + 1) + j;
      bed.points.setXYZ(a, x, y, z);
      const value = 0.34 + (0.44 * Math.abs(x)) / 3.3 + 0.17 * noise(i * 69 + j);
      bed.color.setXYZ(a, value, value * 0.82, value * 0.99);
    }
  }
  bed.finish();
  d.add("matrix", new T.Mesh(bed.g, tissue(0xb36165, "muscle", 0.54, 19, 0.022)));
  const bands: T.BufferGeometry[][] = [[], [], []];
  for (let i = 0; i < 146; i++) {
    const level = i < 105 ? -0.95 + noise(i) * 1.86 : 0;
    const slope = 0.24 * (noise(i + 52) - 0.5);
    const near = i >= 105;
    const zBase = near ? noise(i + 113) * 1.24 - 0.94 : -0.944 - 0.155 * noise(217 + i);
    const line = Array.from({ length: 26 }, (_, n) => {
      const x = (n / 25 - 0.5) * 6.6,
        z = zBase + 0.075 * sin(5 * x + i);
      const wave = 0.04 * sin(6.1 * x + 4 * i) + 0.056 * sin(2.1 * x + i) + 0.015 * sin(21 * x - 0.75 * i);
      const y = near
        ? i < 130
          ? surface(x, z) - 0.157 - 0.2 * noise(37 * i)
          : -1.37 - 0.35 * noise(53 * i)
        : level - 0.34 + slope * x + 0.12 * sin(1.5 * x + i);
      return v3(x, y + wave, z);
    });
    bands[i % 3].push(strand(line, 0.006 + 0.025 * noise(i + 26), 52));
  }
  for (let j = 0; j < bands.length; j++)
    bundle(d, "matrix", bands[j], paint([0x8e424c, 0x633546, 0xb86759][j], 32, 0.42));
  // A row of flattened cells separates the tissue from flowing blood.
  const ceil = sheet(80, 21);
  for (let i = 0; i <= ceil.rows; i++)
    for (let j = 0; j <= ceil.columns; j++) {
      const x = 6.6 * (i / ceil.rows - 0.5),
        z = 1.06 - (3.46 * j) / ceil.columns;
      ceil.points.setXYZ(i * (ceil.columns + 1) + j, x, surface(x, z) - 0.042, z);
    }
  ceil.finish();
  d.add("lining", new T.Mesh(ceil.g, paint(0x953335)));
  const layer = scatter(d, "lining", sphere(30), paint(0xdd7367, 28), 52);
  const nuclei = scatter(d, "lining", sphere(), paint(0x923449, 29, 0.37), 52);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.861 + (j % 2) * 0.423,
        z = 0.76 - 0.67 * j;
      const y = surface(x, z) + 0.067,
        angle = (surface(x + 0.1, z) - surface(x - 0.1, z)) * 5;
      layer.put(x, y, z, 0.49, 0.13 + 0.029 * noise(38 * i + j), 0.46, angle, 0.06);
      nuclei.put(
        x + 0.1 * sin(i),
        y + 0.018,
        z + 0.358,
        0.181,
        0.067,
        0.091,
        angle - 0.15 * noise(i),
        0,
        0.2 * cos(i),
      );
    }
  layer.end();
  nuclei.end();
  // A proteoglycan-rich strand holds a group of enlarged particles.
  const matrix: T.BufferGeometry[] = [];
  const trunk = (t: number) =>
    v3(-2.9 + 0.68 * t + 0.83 * t * t, 0.92 - 0.71 * t - 0.38 * t * t, 0.21 + 0.08 * sin(7 * t));
  matrix.push(
    strand(
      Array.from({ length: 16 }, (_, i) => trunk(i / 15)),
      0.024,
    ),
  );
  for (let k = 0; k < 15; k++) {
    const p = trunk((k + 0.4) / 16);
    for (const s of [-1, 1]) {
      const len = 0.19 + 0.128 * noise(k + s);
      const end = p.clone().add(v3(s * len * 0.56, s * len, 0.085 * sin(k) + 0.04));
      matrix.push(
        strand(
          [
            p,
            p
              .clone()
              .lerp(end, 0.51)
              .add(v3(0.045, -0.015, 0.025)),
            end,
          ],
          0.009,
          9,
        ),
      );
    }
  }
  bundle(d, "matrix", matrix, paint(0xd79bca, 38));
  const back = new T.Mesh(new T.PlaneGeometry(6.6, 1.82), paint(0x74232b));
  back.position.set(0, 1.81, -1.53);
  d.add("red", back);
  const blood = scatter(d, "red", disc(28), paint(0xbb302e, 7, 0.28), 40);
  return (t: number) => {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 10; i++) {
        const f = i + 10 * j;
        const a = (noise(123 + f) - 0.5) * 0.73;
        const x = 8 * (((i + 0.38 * (j % 2) + 0.14 * noise(f)) / 10 + t * (1 + 0.2 * j)) % 1) - 4;
        const z = -1.11 + j * 0.56 + 0.1 * cos(6 * t + f);
        const y = surface(x, z) + 0.53 + 0.12 * sin(f + 3 * t) + 0.12 * noise(f);
        const r = 0.284 + 0.075 * noise(f);
        blood.put(x, y, z, r, r * 0.86, r, a, 0.49 + f + 1.3 * t, 0.4 * cos(f));
      }
    blood.end();
  };
}

// Keep the two shoulders of the mouth in the same section as the
// particle. During invagination the membrane between them draws in.
const gauss = (x: number) => Math.exp(-x * x);
function macrophage(d: Section) {
  const shell = sheet(84, 288),
    edge = sheet(6, 288);
  const material = paint(0x419591, 24, 0.35);
  material.vertexColors = true;
  const border = paint(0x9ce1cb, 29, 0.32);
  border.vertexColors = true;
  d.add("macrophage", new T.Mesh(shell.g, material));
  const lip = d.add("macrophage", new T.Mesh(edge.g, border));
  const strands: T.BufferGeometry[] = [];
  // Processes extend from the cell down into the supporting mesh.
  for (let i = 0; i < 35; i++) {
    const a = (tau * (i + 0.42 * noise(i))) / 35;
    if (Math.abs(pi - a) < 0.32) continue;
    const dx = cos(a),
      dy = sin(a);
    const extent = 1.1 + 0.18 * noise(78 + i) + 0.065 * sin(9 * a);
    const z = -0.124 - 0.26 * noise(i + 132);
    const pts = Array.from({ length: 12 }, (_, j) => {
      const t = j / 11,
        k = 0.76 + (extent - 0.76) * t;
      const s = 0.131 * sin(1.8 * pi * t + 6 * a) + 0.031 * sin(11 * t + i);
      return v3(
        0.65 + 1.47 * dx * k - s * dy,
        Math.min(0.81, -0.19 + 0.99 * dy * k + s * dx),
        z - 0.33 * t + 0.062 * sin(i + t * 6),
      );
    });
    strands.push(taper(pts, 0.064, 36, true));
    const fork = pts[8];
    strands.push(
      taper(
        [
          fork,
          pts[9].clone().add(v3(0.04 * dy, -0.075 * dx, 0.025)),
          pts[11].clone().add(v3(0.22 * dy, -0.185 * dx, 0.139)),
        ],
        0.014,
        9,
      ),
    );
  }
  bundle(d, "macrophage", strands, paint(0x377b77, 17));
  // Folds against the inside of the cut. Leave a clear path for the sac.
  const inner: T.BufferGeometry[] = [];
  for (let i = 0; i < 62; i++) {
    const a = tau * noise(3 * i + 17);
    const r = 0.43 + 0.413 * noise(287 + i);
    inner.push(
      taper(
        Array.from({ length: 19 }, (_, j) => {
          const f = a + j * 0.033;
          const k = r + 0.051 * sin(11 * f + i) + 0.013 * sin(38 * f);
          return v3(
            0.65 + 1.43 * k * cos(f),
            -0.19 + 0.95 * k * sin(f),
            -0.59 * Math.sqrt(1 - k * k) + 0.084 * sin(11 * f + 5 * i),
          );
        }),
        0.009 + 0.023 * noise(683 + i),
        28,
      ),
    );
  }
  bundle(d, "macrophage", inner, paint(0x599e9a, 25));
  const receptors = scatter(d, "macrophage", smallBall(), paint(0xa7dfc9, 9, 0.33), 100);
  let pinch = -1,
    recoil = -1,
    last = -1,
    fold = -1;
  return (q: Uptake, opening: number) => {
    if (last === opening && fold === q.indent && pinch === q.seal && recoil === q.recoil) return;
    recoil = q.recoil;
    pinch = q.seal;
    last = opening;
    fold = q.indent;
    const cut = sat(opening) * pi * 0.5;
    lip.visible = cut > 0.01;
    for (let j = 0; j <= shell.columns; j++) {
      const base = (tau * j) / shell.columns;
      // Pack samples near the pinching rim without refining the whole cell.
      const a = base - 0.51 * sin(base - pi);
      const dx = cos(a),
        dy = sin(a);
      const dist = a - pi;
      for (let i = 0; i <= shell.rows; i++) {
        const angle = mix(cut, pi, i / shell.rows);
        const front = cos(angle),
          rad = sin(angle);
        const atMouth = gauss(dist / 0.285) * gauss(front / 0.381);
        const undulation =
          0.058 * sin(5 * a + 3 * front) +
          0.031 * sin(11 * a - 4 * front) +
          0.021 * cos(21 * a + 8 * front) +
          0.014 * sin(38 * a + 4 * front);
        const wave = 1 + rad * rad * undulation * (1 - atMouth);
        const relief =
          0.027 * sin(15 * dx * rad + 7 * front) * cos(14 * dy * rad - 5 * front) +
          0.017 * cos(22 * dy * rad - 11 * dx * rad + 2 * front);
        let x = 0.65 + dx * 1.45 * rad * wave;
        let y = -0.19 + dy * 0.986 * rad * wave;
        let z =
          front * (0.806 * wave + relief) + 0.012 * sin(11 * angle + 14 * a) * rad * rad * (1 - atMouth);
        const r = Math.sqrt(dist * dist + 0.66 * front * front);
        const pocket = 1 - smooth(0.23, 0.364, r);
        x -= 0.086 * recoil * gauss(r / 0.238);
        if (pocket > 0 && fold > 0) {
          // At the neck the two sides approach behind the particle.
          // At closure the arc transfers to the independent vesicle shell.
          const arc = Math.min(1, r / 0.231) * (1.92 + 1.195 * smooth(0.024, 0.68, pinch));
          const radius = 0.178;
          const side = (radius * sin(arc)) / Math.max(r, 0.00001);
          const w = pocket * fold;
          x = mix(
            x,
            -0.622 + radius * cos(arc) - 0.103 * (1 - smooth(0.06, 0.65, pinch)) * smooth(0.226, 0.29, r),
            w,
          );
          x -= 0.062 * smooth(0.18, 0.62, pinch) * smooth(0.215, 0.266, r) * pocket;
          y = mix(y, -0.19 - side * dist, w);
          z = mix(z, side * front * 0.812, w);
        }
        const index = i * (shell.columns + 1) + j;
        shell.points.setXYZ(index, x, y, z);
        const shade =
          0.83 +
          rad * rad * (0.115 * sin(6 * a + 11 * front) + 0.09 * sin(19 * a - 5 * front)) -
          0.26 * fold * pocket +
          2.73 * relief;
        shell.color.setXYZ(index, shade * (0.84 + 0.16 * rad), shade, shade * 1.04);
      }
    }
    const rad = sin(cut);
    for (let j = 0; j <= shell.columns; j++) {
      const before = (j + shell.columns - 1) % shell.columns,
        after = (j + 1) % shell.columns;
      const vx = shell.points.getX(after) - shell.points.getX(before);
      const vy = shell.points.getY(after) - shell.points.getY(before);
      const dir = Math.atan2(-vx, vy),
        dx = cos(dir),
        dy = sin(dir);
      const x = shell.points.getX(j),
        y = shell.points.getY(j),
        z = shell.points.getZ(j);
      const a = (tau * j) / shell.columns - pi;
      const near = gauss(a / 0.77);
      const thick =
        0.031 -
        0.011 * near * fold -
        0.017 * near * smooth(0.095, 0.623, pinch) * (1 - smooth(0.724, 1, pinch));
      for (let k = 0; k <= edge.rows; k++) {
        const b = (pi * k) / edge.rows,
          width = thick * (1 - cos(b)) * rad;
        const ix = k * (edge.columns + 1) + j;
        edge.points.setXYZ(ix, x - dx * width, y - dy * width, z + thick * sin(b));
        const h = 0.85 + 0.14 * sin(b) - 0.42 * smooth(1.93, pi, b);
        edge.color.setXYZ(ix, h * 0.85, h, h);
      }
      if (j % 6 === 0 && Math.abs(a) < 1.27 && cut > 0.51) {
        const f = 1 - 0.62 * near;
        receptors.put(
          x + dx * 0.019 * f,
          y + dy * 0.019 * f,
          z + 0.004,
          0.046 * f,
          0.016 * f,
          0.014 * f,
          dir,
        );
        receptors.put(
          x + dx * 0.061 * f,
          y + dy * 0.061 * f,
          z + 0.006,
          0.018 * f,
          0.024 * f,
          0.019 * f,
          dir,
        );
      }
    }
    shell.finish();
    edge.finish();
    receptors.end();
  };
}

function nucleus(d: Section) {
  // One deeply indented, asymmetric nucleus with folds in its envelope.
  const body = sheet(56, 87);
  const pt = (a: number, b: number) => {
    const y = sin(b),
      x = cos(a) * cos(b),
      z = sin(a) * cos(b);
    const fold = 0.23 * gauss((y - 0.09) / 0.349);
    const r = 1 + 0.04 * sin(7 * a + 6 * b) * cos(b) + 0.024 * sin(17 * b + 2 * a) * cos(b);
    return v3(
      1.12 + 0.436 * x * r - 0.19 * y + fold * (1 - x) * 0.53,
      -0.253 + 0.54 * y + 0.078 * x,
      0.054 + 0.352 * z * r * (1 - 1.18 * fold),
    );
  };
  for (let i = 0; i <= body.rows; i++)
    for (let j = 0; j <= body.columns; j++) {
      const a = (tau * j) / body.columns,
        b = pi * (i / body.rows - 0.5);
      const p = pt(a, b);
      const index = i * (body.columns + 1) + j;
      body.points.setXYZ(index, p.x, p.y, p.z);
      const c = 0.64 + 0.22 * cos(7 * a + 5 * b) * cos(b) + 0.1 * sin(27 * b - 8 * a);
      body.color.setXYZ(index, c, c, c);
    }
  body.finish();
  const ink = paint(0xb18bcf, 35, 0.42);
  ink.vertexColors = true;
  d.add("nucleus", new T.Mesh(body.g, ink));
  const pores = scatter(d, "nucleus", smallBall(), paint(0xc5acde, 8, 0.32), 318);
  for (let i = 0; i < 318; i++) {
    const a = tau * noise(825 + i),
      b = Math.asin(2 * noise(i + 413) - 1);
    const { x, y, z } = pt(a, b);
    pores.put(x, y, z, 0.008 + 0.011 * noise(i));
  }
  pores.end();
}

function particle(d: Section) {
  const group = new T.Group();
  d.group.add(group);
  const core = paint(0xf09720, 11, 0.31);
  const head = spot(0xffd050, 0.2);
  const protein = paint(0xbd6122, 23, 0.38);
  const bulk = d.add("ldl", new T.Mesh(sphere(30), core), group);
  bulk.scale.setScalar(0.113);
  const studs: T.BufferGeometry[] = [];
  // A coat and a sinuous protein ribbon distinguish the particle
  // at the cell margin from the smooth droplets already in the cell.
  for (let i = 0; i < 160; i++) {
    const a = i * 2.39996,
      z = (i + 0.5) / 80 - 1;
    const r = 0.109 * Math.sqrt(1 - z * z);
    const f = 0.016 + noise(37 * i) * 0.004;
    studs.push(new T.SphereGeometry(f, 10, 7).translate(r * cos(a), r * sin(a), 0.109 * z));
  }
  bundle(d, "ldl", studs, head, group);
  const bends = Array.from({ length: 60 }, (_, i) => {
    const a = (tau * i) / 60,
      u = 0.83 * sin(2 * a) + 0.224 * sin(5 * a);
    return v3(0.127 * cos(a) * cos(u), 0.127 * sin(a) * cos(u), 0.127 * sin(u));
  });
  d.add("ldl", new T.Mesh(strand(bends, 0.014, 100, true), protein), group);
  const rest = scatter(d, "ldl", sphere(), paint(0xd59137, 9, 0.39), 13);
  for (let i = 0; i < 13; i++) {
    const f = 0.14 + 0.63 * noise(i + 184);
    rest.put(
      -2.9 + 0.68 * f + 0.83 * f * f + 0.1 * sin(i * 6.83),
      0.92 - 0.71 * f - 0.38 * f * f + 0.12 * cos(i),
      0.27 + 0.216 * cos(2 * i),
      0.044 + 0.034 * noise(618 + i),
    );
  }
  rest.end();
  return (q: Uptake) => {
    group.position.set(q.x, q.y, q.z);
    group.scale.setScalar(Math.max(0.001, q.intact));
    group.rotation.set(0.42 + 0.92 * q.transport, -0.39 + 0.7 * q.wrap, -0.44 * q.wrap - 1.2 * q.transport);
    group.children.forEach((m) => (m.visible = q.intact > 0.012));
  };
}
function film(color: number, opacity: number) {
  const m = paint(color, 19, 0.21);
  m.opacity = opacity;
  m.transparent = true;
  m.depthWrite = false;
  return m;
}
function digestion(d: Section) {
  const sac = d.add("sac", new T.Mesh(sphere(32), film(0x80e7db, 0.34)));
  const coat = scatter(d, "sac", smallBall(), paint(0xa7e9d5, 9, 0.33), 185);
  const lysosomes = scatter(d, "lysosome", sphere(32), film(0xe76862, 0.46), 4);
  const grains = scatter(d, "lysosome", smallBall(), spot(0xfa8a67, 0.08), 270);
  const units = [
    [0.168, -0.044, 0.083, 0.249],
    [0.68, -0.66, 0.02, 0.124],
    [1.45, 0.15, 0.052, 0.148],
    [0.012, -0.72, -0.114, 0.099],
  ];
  for (const [x, y, z, r] of units) {
    lysosomes.put(x, y, z, r, r * 0.95, r);
    for (let j = 0; j < 62; j++) {
      const a = 2.39996 * j,
        s = 2 * noise(j + 809) - 1;
      const h = r * (0.82 + 0.164 * noise(362 + j)),
        w = h * Math.sqrt(1 - s * s);
      grains.put(x + w * cos(a), y + w * 0.95 * sin(a), z + h * s, 0.009 + 0.071 * r * noise(j));
    }
  }
  grains.end();
  lysosomes.end();
  const bits = scatter(d, "lysosome", smallBall(), spot(0xffdf60, 0.14), 31);
  return (q: Uptake) => {
    const size = q.seal < 0.68 ? 0 : 0.172 * q.intact;
    sac.visible = size > 0.01;
    sac.position.set(q.x, q.y, q.z);
    sac.scale.set(size, size * (0.932 + 0.1 * q.transport), size);
    if (sac.visible)
      for (let j = 0; j < 148; j++) {
        const a = j * 2.39996 + 1.6 * q.transport,
          z = (j + 0.5) / 74 - 1;
        const w = size * Math.sqrt(1 - z * z);
        coat.put(q.x + w * cos(a), q.y + w * sin(a), q.z + size * z, size * (0.04 + 0.036 * noise(j)));
      }
    coat.end();
    if (q.release > 0.02)
      for (let j = 0; j < 31; j++) {
        const a = j * 2.39996 + 1.13 * q.release,
          s = (j + 0.5) / 15.5 - 1;
        const h = (0.1 + 0.117 * noise(873 + j)) * q.release,
          w = h * Math.sqrt(1 - s * s);
        const r = (0.009 + 0.017 * noise(j)) * smooth(0.02, 0.49, q.release) * (1 - q.storage * 0.85);
        bits.put(0.168 + w * cos(a), -0.044 + w * sin(a), 0.09 + h * s, r, r * 1.53, r, a);
      }
    bits.end();
  };
}

function droplets(d: Section) {
  const bodies = [
    [-0.364, 0.228, 0.019, 0.153],
    [-0.15, 0.332, -0.04, 0.104],
    [-0.092, 0.179, -0.024, 0.055],
    [0.16, 0.42, -0.044, 0.175],
    [0.374, 0.34, 0.103, 0.098],
    [0.47, 0.501, 0.02, 0.09],
    [0.68, 0.227, 0.068, 0.153],
    [0.784, 0.413, 0.015, 0.068],
    [1.054, 0.448, -0.067, 0.095],
    [0.545, 0.028, 0.11, 0.074],
    [0.707, -0.062, -0.074, 0.102],
    [0.576, -0.249, 0.08, 0.106],
    [-0.32, -0.49, -0.012, 0.123],
    [-0.126, -0.439, -0.012, 0.067],
    [0.126, -0.451, 0.03, 0.146],
    [0.366, -0.465, 0.119, 0.089],
    [0.236, -0.758, -0.033, 0.153],
    [0.485, -0.817, 0.017, 0.106],
    [0.728, -0.944, 0.016, 0.134],
    [0.947, -0.832, 0.082, 0.106],
    [1.73, -0.224, 0.012, 0.127],
    [1.786, -0.492, -0.016, 0.091],
    [1.691, 0.037, -0.017, 0.073],
  ];
  const gold = paint(0xf9b43a, 6, 0.205);
  gold.emissive.setHex(0xd97c08);
  gold.emissiveIntensity = 0.14;
  const drops = scatter(d, "stores", sphere(28), gold, bodies.length);
  return (q: Uptake) => {
    for (const [i, [x, y, z, r]] of bodies.entries()) {
      const start = i % 3 === 0 ? 0.88 : 0.13 + 0.45 * noise(i + 61);
      const f = mix(start, 1, smooth(0.05 * noise(281 + i), 0.756 + 0.24 * noise(i), q.storage));
      const a = r * f;
      drops.put(x, y, z, a, a * (0.95 + 0.09 * noise(i)), a, 2 * noise(601 + i));
    }
    drops.end();
  };
}

export function foamScene(): InteriorScene {
  const d = diorama(),
    blood = outside(d),
    cell = macrophage(d);
  nucleus(d);
  const follow = v3();
  const ldl = particle(d),
    process = digestion(d),
    store = droplets(d);
  return {
    group: d.group,
    follow,
    pick: d.pick,
    dispose: d.dispose,
    update(_frame, _seconds, _breath, target, opening, t = 0.06) {
      const q = foamAt(t);
      // Keep the pocket just ahead of the particle. Once the cargo
      // breaks down, hold on its destination and the adjacent droplets.
      const drift = smooth(0.708, 0.936, t);
      follow.set(q.x + 0.086 * (1 - q.transport) + 0.048 * drift, q.y + 0.174 * drift, q.z);
      cell(q, opening);
      ldl(q);
      process(q);
      store(q);
      blood(t);
      // Outside its brief lifetime, keep the source or receiving
      // compartment lit until the viewer chooses the vesicle step.
      d.focus(
        target === "sac" && (q.seal < 0.68 || q.intact <= 0.057)
          ? q.seal < 0.68
            ? "macrophage"
            : "lysosome"
          : target,
      );
    },
  };
}
