import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { noise, pi, sheet, sin, cos, smooth, tissue, v3 } from "./tissue";
import { scatter, type Section } from "./cells";

// A torn piece of plant tissue. The cut faces share boundaries. Use
// independent scales for the wall layers, microbes and products.
function polygon(center: T.Vector2, others: T.Vector2[]) {
  const { x, y } = center;
  let rim = [
    [-10, -8],
    [10, -8],
    [10, 8],
    [-10, 8],
  ].map(([a, b]) => new T.Vector2(x + a, y + b));
  for (const point of others) {
    if (point === center || center.distanceToSquared(point) > 27 ** 2) continue;
    const normal = point.clone().sub(center),
      mid = center.clone().lerp(point, 0.5);
    const cut: T.Vector2[] = [];
    for (let i = 0; i < rim.length; i++) {
      const a = rim[i],
        b = rim[(i + 1) % rim.length];
      const left = normal.dot(a) - normal.dot(mid),
        right = normal.dot(b) - normal.dot(mid);
      if (left <= 0) cut.push(a);
      if (left > 0 !== right > 0) cut.push(a.clone().lerp(b, left / (left - right)));
    }
    rim = cut;
  }
  return rim;
}

// Bend both sides of a shared seam together, then roll the wet edge
// back over the hollow. Broken lips expose the walls behind them.
function fragment() {
  const seeds: T.Vector2[] = [];
  for (let i = -6; i <= 6; i++)
    for (let j = -3; j <= 3; j++) {
      const k = (i + 6) * 7 + j + 7;
      seeds.push(
        new T.Vector2(
          11.1 * i + 6.1 * (noise(k) - 0.5) + 2.5 * sin(j * 3.5),
          7.35 * j + 5.4 * (noise(k + 173) - 0.5),
        ),
      );
    }
  const cross = [
    [0.003, -6.5, 0.27],
    [0.54, -7.75, 0.53],
    [0.89, -7.5, 0.63],
    [0.995, -6.7, 0.53],
    [1, -4.7, 0.57],
    [1, 0.5, 0.62],
    [0.988, 4.9, 0.83],
    [0.945, 6.1, 1.1],
    [0.85, 6.5, 1.1],
    [0.766, 6.03, 0.91],
    [0.744, 5.16, 0.83],
    [0.791, 4.7, 0.86],
    [0.784, 3.83, 0.58],
    [0.716, 1.71, 0.52],
    [0.685, -1.9, 0.39],
    [0.58, -3.7, 0.31],
    [0.37, -4.59, 0.33],
    [0.002, -4.99, 0.3],
  ];
  const pieces: T.BufferGeometry[] = [],
    ends: T.Vector3[] = [];
  for (const [n, c] of seeds.entries()) {
    const reach = (c.x / 45) ** 2 + ((c.y - 2.3 * sin(0.16 * c.x)) / 14.4) ** 2;
    if (reach > 0.85 + 0.42 * noise(902 + n)) continue;
    const poly = polygon(c, seeds);
    const rim: T.Vector2[] = [];
    for (const [i, p] of poly.entries()) {
      const q = poly[(i + 1) % poly.length],
        count = Math.max(1, Math.ceil(p.distanceTo(q) / 0.79));
      for (let j = 0; j < count; j++) rim.push(p.clone().lerp(q, j / count));
    }
    const form = sheet(cross.length - 1, rim.length);
    const hue = 0.7 + 0.28 * noise(216 + n),
      tip = noise(560 + n) * 2 * pi;
    for (let i = 0, k = 0; i < cross.length; i++) {
      const [amount, z, depth] = cross[i];
      for (let j = 0; j <= rim.length; j++, k++) {
        const p = rim[j % rim.length],
          a = (j * 2 * pi) / rim.length;
        const edge = smooth(-1, 6, z);
        const split = 2.45 * smooth(0.7, 0.985, sin(a * 2 + tip)) + 0.56 * cos(a * 7 + tip);
        const x = c.x + (p.x - c.x) * amount,
          y = c.y + (p.y - c.y) * amount;
        const ridge =
          0.43 * sin(0.6 * x + 0.47 * y) + 0.26 * sin(1.14 * y - 0.37 * x) + 0.095 * cos(2 * x + 3.2 * y);
        const fold =
          1.74 * sin(x * 0.197) + 1.68 * cos(0.29 * y - 0.11 * x) + 0.93 * sin(0.76 * y + 0.21 * x);
        const v = v3(
          x + 0.65 * sin(0.33 * y + 0.55 * z),
          y + 1.53 * sin(0.201 * x + 0.19 * z) + 0.76 * cos(0.43 * x) + 0.82 * ridge,
          z + fold + ridge - edge * (split + reach * 1.25) + 0.76 * cos(0.24 * x + z * 0.27),
        );
        if (i === 8 && j === Math.floor(noise(n + 52) * rim.length)) ends.push(v.clone());
        form.points.setXYZ(k, v.x, v.y, v.z);
        const light =
          hue * depth * (0.86 + 0.08 * ridge + 0.11 * sin(a * 3 + tip) + 0.09 * cos(a * 12 + 0.3 * z));
        form.color.setXYZ(
          k,
          light,
          light * (0.68 + 0.39 * noise(n + 72)),
          light * (0.62 + 0.33 * noise(n + 207)),
        );
      }
    }
    form.finish();
    pieces.push(form.g);
  }
  const g = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  g.computeBoundingSphere();
  return { g, ends };
}

export function plantRemnant(d: Section) {
  const { g, ends } = fragment();
  const plant = d.add("fibre", new T.Mesh(g, tissue(0xdfa454, "chyme", 0.36, 1.56, 0.135)));
  // Fine free ends remain tethered to the cut faces.
  const paint = tissue(0xffc15b, "chyme", 0.42, 2.4, 0.19);
  const fray = ends.flatMap((p, i) => {
    const many = p.x > 19 ? 5 : 1;
    return Array.from({ length: many }, (_, j) => {
      const strand = sheet(22, 6),
        m = d.add("fibre", new T.Mesh(strand.g, paint));
      return { p, strand, m, j, seed: 8 * i + j };
    });
  });
  const shreds = scatter(
    d,
    "fibre",
    new T.CapsuleGeometry(1, 1.38, 4, 7),
    tissue(0xffcb71, "morsel", 0.44, 2.8),
    72,
  );
  const onEdge = (i: number) => ends[i % ends.length].clone().applyMatrix4(plant.matrix);
  function draw(t: number, fraction: number) {
    plant.visible = fraction > 0;
    plant.position.set(-9 + 3.7 * sin(0.48 * t), 32 + 1.72 * cos(0.66 * t), 7 + 1.45 * sin(0.62 * t));
    plant.rotation.set(-0.13 + 0.09 * cos(0.83 * t), 0.15 * sin(0.58 * t), 0.09 + 0.063 * cos(0.5 * t));
    const span = Math.sqrt(fraction);
    plant.scale.set(fraction, span, span);
    plant.updateMatrix();
    for (const { p, strand, m, j, seed } of fray) {
      m.visible = plant.visible;
      if (!plant.visible) continue;
      const base = onEdge(Math.floor(seed / 8)),
        outer = p.x > 19;
      const size = (outer ? 11 + 24 * noise(418 + seed) : 4 + 8 * noise(437 + seed)) * span;
      const wave = seed * 1.32 + t * 0.88;
      for (let i = 0, k = 0; i <= strand.rows; i++) {
        const u = i / strand.rows;
        const x = base.x + u * size;
        const y = base.y + span * (u * (1.9 * (j - 1) + 2.7 * sin(2 * seed)) + 1.73 * sin(6 * u + wave) * u);
        const z = base.z + span * u * (3.25 * cos(wave + 3 * u) + 2 * cos(seed) - 2 * u);
        const radius = (0.21 + 0.34 * noise(seed + 488)) * (1 - 0.94 * u * u) * span;
        for (let j = 0; j <= strand.columns; j++, k++) {
          const a = (2 * pi * j) / strand.columns;
          strand.points.setXYZ(k, x, y + radius * sin(a), z + 0.67 * radius * cos(a));
        }
      }
      strand.finish();
    }
    for (let i = 0; i < fraction * 56; i++) {
      const p = onEdge(i),
        u = (noise(90 + i) + t * 0.24) % 1;
      const r = (0.35 + 0.32 * noise(738 + i)) * (1 - u ** 2);
      shreds.put(
        p.x + 9 * u,
        p.y + 5.2 * sin(i + 2 * u) * u,
        p.z + u * 3.8,
        r,
        1.36 * r,
        r * 0.67,
        1.38 * i + u,
        4 * u,
      );
    }
    shreds.end();
  }
  return { draw, onEdge };
}
