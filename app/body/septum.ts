import * as T from "three";
import { diorama, sin, cos, pi, sheet, tissue, smooth, noise, sat } from "./tissue";

type Scene = ReturnType<typeof diorama>;
const tau = 2 * pi;
export const span = 4.87;
export function axis(x: number) {
  return -0.58 + 0.105 * sin(x * 1.28) + 0.039 * cos(3.6 * x + 0.56);
}
// Make the change in available space legible over about four cell lengths.
export function confinement(x: number) {
  return 0.5 + 0.5 * cos(1.77 * (x - 0.38) + 0.19 * sin(2 * x));
}
export function bore(x: number) {
  return 0.483 - 0.1 * confinement(x);
}
export const barrier = 0.177;
export function surfaceHeight(x: number, side = 1) {
  return axis(x) + side * (bore(x) + barrier);
}
// A single enlarged path through the wider shared wall. Hold the
// central channel in register with its cells while the section exposes
// the surrounding tissue and its air-facing surfaces. At full opening
// the layers of the exposed rim lie on the same plane as the air spaces.
export function septum(d: Scene, parent: T.Group) {
  const lumen = sheet(192, 60);
  const inner = tissue(0xffffff, "edge", 0.46, 16, 0.002);
  d.add("vessel", new T.Mesh(lumen.g, inner), parent);
  const edge = tissue(0xffffff, "edge", 0.36, 23, 0.006);
  const segments = [
    { id: "vessel", a: 0, b: 0.069, rgb: [0.72, 0.219, 0.163] },
    { id: "tissue", a: 0.069, b: 0.093, rgb: [0.99, 0.621, 0.432] },
    { id: "tissue", a: 0.093, b: 0.158, rgb: [0.79, 0.373, 0.251] },
    { id: "tissue", a: 0.158, b: barrier, rgb: [0.99, 0.775, 0.497] },
  ];
  const lips = [-1, 1].flatMap((side) =>
    segments.map(({ id, a, b, rgb }) => {
      const strip = sheet(192, 5);
      const obj = d.add(id, new T.Mesh(strip.g, id === "tissue" ? edge : edge.clone()), parent);
      return { side, a, b, rgb, strip, obj };
    }),
  );
  const ends = [-1, 1].map((side) => {
    const cap = sheet(6, 60);
    d.add("vessel", new T.Mesh(cap.g, tissue(0xffffff, "edge", 0.34, 19, 0.003)), parent);
    return { side, cap };
  });
  const back = sheet(192, 96);
  d.add("tissue", new T.Mesh(back.g, tissue(0xffffff, "mucosa", 0.36, 13, 0.007)), parent);
  // Flattened nuclei sit within the cut, below the air-facing surface.
  const lining = new T.MeshStandardMaterial({ color: 0xb26779, roughness: 0.42 });
  const blood = new T.MeshStandardMaterial({ color: 0x953451, roughness: 0.4 });
  const nuclei = Array.from({ length: 23 }, (_, i) => {
    const isLining = !!(i % 2),
      side = i % 4 < 2 ? 1 : -1;
    const x = -4.37 + 8.74 * ((i + noise(i + 1) * 0.45) / 22);
    const mesh = d.add(
      isLining ? "tissue" : "vessel",
      new T.Mesh(new T.SphereGeometry(1, 14, 9), isLining ? lining : blood),
      parent,
    );
    mesh.scale.set(0.12 + 0.061 * noise(i + 0.1), 0.036 + 0.016 * noise(i + 0.3), 0.032);
    return { x, side, mesh, isLining };
  });
  const wallDepth = 1.7;
  // Keep the reference wall visible as a translucent section while a
  // single cell is in focus. The surrounding air spaces still recede.
  const wall = new Set([inner, blood, lining, ...lips.map(({ obj }) => obj.material)]);
  function section(cut: number, following = false) {
    // The camera rides close to both edges of the sample. Continue the
    // same wall outside it without extending the exchange interval.
    const reach = following ? 1.85 * span : span;
    const cross = (smooth(0.28, 1, cut) * pi) / 2;
    const shoulder = Math.acos(sat((1.97 * (1 - cut)) / wallDepth));
    // The outer faces broaden behind the cut into a sheet of tissue.
    // Cells stay in the enlarged channel, never in the air spaces.
    const face = (a: number) => sin(a) * (1 + 0.46 * cos(a) ** 2);
    for (let i = 0; i <= 192; i++) {
      const x = (i / 96 - 1) * reach,
        y = axis(x),
        r = bore(x);
      for (let j = 0; j <= 60; j++) {
        const a = cross + ((tau - 2 * cross) * j) / 60;
        const k = i * 61 + j;
        lumen.points.setXYZ(k, x, y - r * sin(a), r * cos(a));
        // Follow the same elongated lining around both sides of the cut.
        const seam = weave(
          0.74 * x + 0.05 * sin(4 * a + x),
          1.42 * sin(a + 0.25 * x),
          1.42 * cos(a + 0.25 * x),
        );
        const ripple = sin(17 * a + 3 * cos(4 * x + a)) + 0.63 * cos(9 * a - 7 * x);
        const shade =
          (0.78 + 0.13 * cos(a + 1.22) + 0.08 * ripple + 0.05 * cos(24 * x + a)) * (1 - 0.46 * seam);
        lumen.color.setXYZ(k, 0.25 * shade, 0.026 * shade, 0.046 * shade);
        if (i === 0 || i === 192) {
          const cap = ends[Number(i > 0)].cap;
          for (let b = 0; b <= 6; b++) {
            const beta = shoulder + ((tau - 2 * shoulder) * j) / 60;
            const t = b / 6;
            cap.points.setXYZ(
              b * 61 + j,
              x,
              y - r * sin(a) * (1 - t) - (r + barrier) * face(beta) * t,
              r * cos(a) * (1 - t) + wallDepth * cos(beta) * t,
            );
            cap.color.setXYZ(b * 61 + j, 0.59, 0.127, 0.103);
          }
        }
      }
      for (let j = 0; j <= 96; j++) {
        const a = shoulder + ((tau - 2 * shoulder) * j) / 96,
          k = i * 97 + j;
        const z = wallDepth * cos(a),
          h = face(a);
        const vein = weave(1.81 * x + 0.16 * cos(4 * z), h, 1.68 * z + 0.15 * sin(x * 4));
        const blend = smooth(0.07, 0.55, Math.abs(z)) * sin((pi * j) / 96);
        const grain = sin(13 * x + 5 * z) * cos(17 * z + x);
        back.points.setXYZ(k, x, y - h * (r + barrier + (0.034 * vein + 0.015 * grain) * blend), z);
        back.color.setXYZ(k, 0.44 - 0.27 * vein + 0.041 * grain, 0.118 - 0.11 * vein, 0.112 - 0.056 * vein);
      }
      for (const { strip, a, b, side, rgb } of lips)
        for (let j = 0; j <= 5; j++) {
          const k = i * 6 + j,
            depth = a + ((b - a) * j) / 5,
            s = r + depth;
          const grain =
            0.79 +
            0.094 * sin(36 * x + depth * 42) +
            0.054 * cos(18 * x + depth * 25) +
            0.105 * cos(41 * depth) -
            0.265 * weave(1.34 * x, 4 * depth + side, 0.086 * cos(12 * x + 10 * depth));
          const t = smooth(0.091, barrier, depth);
          strip.points.setXYZ(
            k,
            x,
            y + side * s * (sin(cross) * (1 - t) + face(shoulder) * t),
            s * cos(cross) * (1 - t) + wallDepth * cos(shoulder) * t,
          );
          strip.color.setXYZ(k, rgb[0] * grain, rgb[1] * grain, rgb[2] * grain);
        }
    }
    for (const { x, side, mesh, isLining } of nuclei) {
      const r = bore(x) + (isLining ? 0.122 : 0.035);
      mesh.position.set(x, axis(x) + side * r * sin(cross), r * cos(cross) + 0.011);
      mesh.rotation.z = Math.atan(
        (axis(x + 0.001) - axis(x - 0.001) + side * (bore(x + 0.001) - bore(x - 0.001)) * sin(cross)) / 0.002,
      );
      mesh.visible = cross > 0.12;
    }
    lumen.finish();
    back.finish();
    for (const { strip } of lips) strip.finish();
    for (const { cap } of ends) cap.finish();
  }
  return { section, wall };
}

// The pattern of small vessels underneath the surface is fixed in tissue
// coordinates. The irregular cell borders keep their position as the wall
// opens. They are texture cues and carry no modeled local flow.
const jitter = Float32Array.from({ length: 4096 }, (_, i) => 0.18 + 0.64 * noise(i + 0.77));
function weave(x: number, y: number, z: number) {
  const a = Math.floor(x),
    b = Math.floor(y),
    c = Math.floor(z);
  let first = 100,
    second = 100;
  for (let u = a - 1; u <= a + 1; u++)
    for (let v = b - 1; v <= b + 1; v++)
      for (let w = c - 1; w <= c + 1; w++) {
        const n = 151 * u + 1737 * v + 37 * w;
        const s = x - u - jitter[n & 4095],
          t = y - v - jitter[(n + 71) & 4095],
          l = z - w - jitter[(n + 544) & 4095];
        const q = s * s + t * t + l * l;
        if (q < first) {
          second = first;
          first = q;
        } else if (q < second) second = q;
      }
  return 1 - smooth(0.002, 0.185, Math.sqrt(second) - Math.sqrt(first));
}

// A patch of neighboring air spaces supported by one continuous septum.
// Each shared polygon edge gives rise to two air-facing surfaces. Cut the
// entire patch at the same depth, including the narrow sections at its rim.
// All lengths are illustration coordinates. The central channel is enlarged.
type Point = [number, number];
type Half = 1 | -1;
const upperSpaces: Point[][] = [
  [
    [-2.65, 0],
    [1.91, 0],
    [2.31, 1.38],
    [1.31, 2.6],
    [-0.71, 2.21],
    [-2.05, 1.56],
  ],
  [
    [1.91, 0],
    [4.78, 0],
    [4.69, 0.92],
    [3.68, 2.11],
    [2.31, 1.38],
  ],
  [
    [-4.73, 0],
    [-2.65, 0],
    [-2.05, 1.56],
    [-3.52, 2.25],
    [-4.71, 1.33],
  ],
  [
    [-3.52, 2.25],
    [-2.05, 1.56],
    [-0.71, 2.21],
    [-0.89, 3.54],
    [-2.72, 3.49],
  ],
  [
    [-0.71, 2.21],
    [1.31, 2.6],
    [1.77, 3.72],
    [0.06, 4.05],
    [-0.89, 3.54],
  ],
  [
    [1.31, 2.6],
    [2.31, 1.38],
    [3.68, 2.11],
    [3.29, 3.2],
    [1.77, 3.72],
  ],
];
const lowerSpaces: Point[][] = [
  [
    [-1.96, 0],
    [2.47, 0],
    [2.02, 1.74],
    [0.43, 2.45],
    [-1.38, 2.22],
    [-2.44, 1.21],
  ],
  [
    [-4.58, 0],
    [-1.96, 0],
    [-2.44, 1.21],
    [-3.65, 1.93],
    [-4.81, 0.77],
  ],
  [
    [2.47, 0],
    [4.72, 0],
    [4.52, 1.27],
    [3.24, 2.29],
    [2.02, 1.74],
  ],
  [
    [-3.65, 1.93],
    [-2.44, 1.21],
    [-1.38, 2.22],
    [-1.68, 2.77],
    [-3.16, 2.5],
  ],
];

// Round the corners without altering the positions of the shared faces.
function outline(polygon: Point[], steps: number, sharp = false) {
  const at = (i: number) => polygon[(i + polygon.length) % polygon.length];
  const pts: Point[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = at(i - 1),
      b = at(i),
      c = at(i + 1);
    for (let k = 0; k < steps; k++) {
      const t = k / steps - 0.5;
      // A quadratic fillet on either side of a short straight section.
      const left = sharp ? Math.max(0, -t) : t <= -0.24 ? -t : Math.max(0, 0.24 - t) ** 2 / 0.96;
      const right = t + left;
      pts.push([
        a[0] * left + b[0] * (1 - right - left) + c[0] * right,
        a[1] * left + b[1] * (1 - right - left) + c[1] * right,
      ]);
    }
  }
  return pts;
}
// Form recesses that stay attached to the cut wall. The thin blood-filled
// regions and their connective pillars are fixed to the wall, even in an
// oblique section. They carry no estimate of local flow.
function pocket(d: Scene, parent: T.Group, side: Half, poly: Point[], n: number) {
  const upper = side > 0,
    large = n === 0;
  const step = 20;
  const outlinePoints = outline(poly, step),
    support = outline(poly, step, true);
  const cols = outlinePoints.length,
    rows = large ? 106 : 62;
  const inside = sheet(rows, cols),
    outside = sheet(rows, cols),
    margin = sheet(4, cols);
  // In the paired cut only, show the volume difference as height
  // above or below the shared channel. Every neighboring air space
  // deforms around the same interface, including the exposed edge.
  const collapse = [inside, outside, margin].map((layer) => {
    const motion = new T.BufferAttribute(new Float32Array(layer.points.count * 3), 3);
    layer.g.morphTargetsRelative = true;
    layer.g.morphAttributes.position = [motion];
    return { motion, p: layer.points };
  });
  const wallMesh = d.add("tissue", new T.Mesh(inside.g, tissue(0xffffff, "mucosa", 0.33, 17, 0.004)), parent);
  const casing = d.add("tissue", new T.Mesh(outside.g, tissue(0xffffff, "mucosa", 0.38, 18, 0.005)), parent);
  const lip = d.add("tissue", new T.Mesh(margin.g, tissue(0xffffff, "edge", 0.32, 25, 0.004)), parent);
  wallMesh.material.side = upper ? T.BackSide : T.FrontSide;
  casing.material.side = upper ? T.FrontSide : T.BackSide;
  const id = (upper ? 0 : upperSpaces.length) + n + 1;
  const materials = new Set<T.Material>();
  for (const piece of [wallMesh, casing, lip]) {
    piece.userData.space = "space-" + id;
    materials.add(piece.material);
  }
  const cx = poly.reduce((x, a) => x + a[0], 0) / poly.length;
  const cy = poly.reduce((x, a) => x + a[1], 0) / poly.length;
  const hue = noise(n + side * 3.4);
  const depth = large ? 1.97 : 1.22 + 0.36 * hue;
  const shared = poly.map(
    ([x, y]) =>
      y === 0 ||
      (upper ? upperSpaces : lowerSpaces).some(
        (other) => other !== poly && other.some(([j, k]) => j === x && k === y),
      ),
  );
  const col = new T.Color(upper ? 0xe38572 : 0xe68270);
  for (let i = 0; i <= rows; i++) {
    const t = (pi * i) / rows,
      u = i === rows ? 0 : sin(t),
      v = cos(t);
    const z = depth * v;
    const s = u * (1 + 0.33 * v * v);
    for (let j = 0; j <= cols; j++) {
      const [a, b] = outlinePoints[j % cols],
        k = i * (cols + 1) + j;
      const px = cx + (a - cx) * s,
        py = cy + (b - cy) * s;
      // The same deformation is applied on either side of a partition.
      const x = px + 0.109 * sin(1.94 * py + 0.94 * px + 1.38 * z) + 0.065 * cos(2.57 * py - 1.46 * z + px);
      const h =
        py * (1 + 0.045 * sin(2.02 * px + 0.78 * py + 0.9 * z) + 0.024 * cos(2.64 * py + 2.13 * z - x));
      const y = surfaceHeight(x, side) + side * h;
      const vein = weave(
        1.66 * x + 0.13 * cos(4 * y - 2 * z),
        1.92 * y + 0.1 * sin(x * 5),
        1.7 * z + 0.11 * cos(x * 4 + y),
      );
      const grain = sin(15 * x + 4 * z) * cos(13 * y + z * 12) + cos(16 * z + x * 12);
      const blend = smooth(0.01, 0.51, py);
      const lift = 0.054 + 0.044 * vein + 0.0095 * grain;
      const dx = (a - cx) * s * 0.81,
        dy = side * (b - cy) * s;
      const scale = 1 / Math.max(0.17, Math.hypot(dx, dy, v));
      const ox = dx * scale,
        oy = dy * scale;
      inside.points.setXYZ(k, x - ox * lift, y - oy * lift * blend, z - v * lift);
      // At a junction the connective tissue reaches the same wall
      // from either side. Blend toward a rounded back beyond it.
      const [sx, sy] = support[j % cols];
      const fit = (shared[Math.floor((j % cols) / step)] ? 1 : 0.09) * (1 - smooth(0.46, 0.95, Math.abs(v)));
      const X = sx + 0.109 * sin(1.94 * sy + 0.94 * sx + 1.38 * z) + 0.065 * cos(2.57 * sy - 1.46 * z + sx);
      const H =
        sy * (1 + 0.045 * sin(2.02 * sx + 0.78 * sy + 0.9 * z) + 0.024 * cos(2.64 * sy + 2.13 * z - X));
      const Y = surfaceHeight(X, side) + side * H;
      outside.points.setXYZ(
        k,
        x + (X - x) * fit + 0.018 * ox * (1 - fit),
        y + (Y - y) * fit + 0.018 * oy * blend * (1 - fit),
        z + v * 0.035 * (1 - fit),
      );
      const shadow =
        (0.27 + 0.68 * u ** 1.42 + 0.071 * cos(9 * y + t * 7)) * (0.95 + 0.13 * hue) * (0.82 + 0.18 * blend);
      const gloss = 1 + 0.069 * grain;
      inside.color.setXYZ(
        k,
        shadow * gloss * col.r * (1 - 0.45 * vein),
        shadow * gloss * col.g * (1 - 0.73 * vein),
        shadow * gloss * col.b * (1 - 0.53 * vein),
      );
      const light = 0.81 + 0.09 * sin(z * 12 + 3 * x) + 0.07 * grain;
      outside.color.setXYZ(
        k,
        (0.56 - 0.31 * vein) * light,
        (0.15 - 0.132 * vein) * light,
        (0.115 - 0.079 * vein) * light,
      );
    }
  }
  inside.finish();
  outside.finish();
  for (const layer of [inside, outside]) {
    const normals = layer.g.getAttribute("normal");
    for (let j = 0; j <= cols; j++) {
      normals.setXYZ(j, 0, 0, side);
      normals.setXYZ(rows * (cols + 1) + j, 0, 0, -side);
    }
  }
  // Preserve geometry while opening. Only interpolate the boundary ring
  // and advance the first visible row of triangles. No wall rebuild or
  // changing texture during a drag.
  const rings = [inside, outside].map((s) => ({ s, points: s.points.array.slice() }));
  // Keep a set of actual positions on the inner epithelium where
  // exchange continues away from the magnified channel.
  const contacts = Array.from({ length: 17 }, (_, i) => {
    const row = Math.round(rows * (0.69 + 0.11 * noise(i + id)));
    return new T.Vector3().fromBufferAttribute(inside.points, row * (cols + 1) + Math.floor((i * cols) / 17));
  });
  // At full opening the middle row is the section plane. Sample the
  // casing itself before it moves. Skip the shared edges of a cluster.
  function edge() {
    const vertex = (i: number) =>
      new T.Vector3().fromBufferAttribute(outside.points, (rows / 2) * (cols + 1) + (i % cols));
    return poly.flatMap((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const outer =
        !(p[1] === 0 && q[1] === 0) &&
        !(upper ? upperSpaces : lowerSpaces).some(
          (other) => other !== poly && [p, q].every(([x, y]) => other.some(([u, v]) => x === u && y === v)),
        );
      return Array.from({ length: step / 2 }, (_, j) => {
        const at = i * step + step / 2 + j * 2;
        const a = vertex(at),
          b = vertex(at + 2);
        return { a, b, outer, baseA: surfaceHeight(a.x, side), baseB: surfaceHeight(b.x, side) };
      });
    });
  }
  let previous = 0,
    prepared = false;
  return {
    materials,
    contacts,
    edge,
    fill(height: number) {
      // The comparison always uses the same fully open plane.
      if (height !== 1 && !prepared) {
        for (const { motion, p } of collapse) {
          for (let i = 0; i < p.count; i++) {
            const y = p.getY(i);
            motion.setY(i, surfaceHeight(p.getX(i), side) - y);
          }
          motion.needsUpdate = true;
        }
        prepared = true;
      }
      for (const piece of [wallMesh, casing, lip]) piece.morphTargetInfluences![0] = 1 - height;
    },
    reveal(cut: number) {
      const at = (Math.acos(sat((1.97 * (1 - sat(cut))) / depth)) * rows) / pi,
        row = Math.floor(at),
        f = at - row;
      const count = (cols + 1) * 3;
      for (const { s, points } of rings) {
        const a = s.points.array,
          start = row * count;
        if (previous !== row)
          a.set(points.subarray(previous * count, (previous + 1) * count), previous * count);
        for (let k = start; k < start + count; k++) a[k] = points[k] * (1 - f) + points[k + count] * f;
        s.points.needsUpdate = true;
        s.g.setDrawRange(row * cols * 6, (rows - row) * cols * 6);
        s.g.boundingSphere = null;
      }
      previous = row;
      for (let j = 0; j <= cols; j++) {
        const a = (tau * j) / cols,
          b = row * (cols + 1) + j,
          p = inside.points,
          q = outside.points;
        for (let n = 0; n <= 4; n++) {
          const l = n * (cols + 1) + j,
            f = n / 4;
          const glint = 0.86 + 0.15 * sin(f * 19) + 0.073 * cos(37 * a + f * 6);
          margin.points.setXYZ(
            l,
            p.getX(b) * (1 - f) + q.getX(b) * f,
            p.getY(b) * (1 - f) + q.getY(b) * f,
            p.getZ(b) * (1 - f) + q.getZ(b) * f + 0.015 * sin(f * pi),
          );
          margin.color.setXYZ(l, glint * 0.73, glint * 0.335, glint * 0.236);
        }
      }
      margin.finish();
    },
  };
}

export function airSpaces(d: Scene, parent: T.Group) {
  const patch = [
    ...upperSpaces.map((p, n) => pocket(d, parent, 1, p, n)),
    ...lowerSpaces.map((p, n) => pocket(d, parent, -1, p, n)),
  ];
  let outline: ReturnType<typeof comparisonEdge> | undefined;
  return {
    reference(height: number, selected: number) {
      if (height && !outline)
        outline = comparisonEdge(
          d,
          parent,
          patch.map((p) => p.edge()),
        );
      outline?.(height, selected);
    },
    cut(amount: number) {
      for (const { reveal } of patch) reveal(amount);
    },
    pockets: patch,
  };
}

// A broken line at the same point in the open breath, registered to
// the septum. It must never catch a pick intended for the wall behind it.
type Dashes = ReturnType<ReturnType<typeof pocket>["edge"]>;
function comparisonEdge(d: Scene, parent: T.Group, edges: Dashes[]) {
  const m = new T.MeshBasicMaterial({
    color: 0x9bffeb,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  const trace = d.add(
    "",
    new T.InstancedMesh(
      new T.CylinderGeometry(0.029, 0.029, 1, 5),
      m,
      edges.reduce((n, e) => n + e.length, 0),
    ),
    parent,
  );
  trace.renderOrder = 20;
  trace.userData.openEdge = true;
  trace.raycast = () => {};
  const dash = new T.Object3D(),
    up = new T.Vector3(0, 1, 0),
    p = new T.Vector3(),
    v = new T.Vector3();
  return (height: number, selected: number) => {
    trace.visible = !!height;
    if (!height) return;
    m.opacity = 0.94;
    let count = 0;
    for (const [i, ring] of edges.entries()) {
      if (selected && selected !== i + 1) continue;
      for (const { a, b, outer, baseA, baseB } of ring) {
        if (!selected && !outer) continue;
        p.copy(a).y = baseA + height * (a.y - baseA);
        v.copy(b).y = baseB + height * (b.y - baseB);
        v.sub(p);
        dash.position.copy(p).addScaledVector(v, 0.5);
        dash.scale.y = v.length() * 0.63;
        dash.quaternion.setFromUnitVectors(up, v.normalize());
        dash.updateMatrix();
        trace.setMatrixAt(count++, dash.matrix);
      }
    }
    trace.count = count;
    trace.instanceMatrix.needsUpdate = true;
  };
}
