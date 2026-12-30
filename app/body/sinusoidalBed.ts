import * as T from "three";
import type { Flow } from "./lobularPaths";

// A section through a single connected bed. Project each vessel to a
// narrow band at drawing resolution and take its union with its neighbours.
// The depressed cut surface is shared at confluences. A cell can keep
// moving through a junction without passing through the end of a tube.
export function channelSurface(paths: Flow[]) {
  return cutChannels(paths).geometry;
}
export const channelResolution = 6;
// Optional samples for fitting the cut hepatocytes against these same
// channel walls. Positions are in the local coordinates of the drawing.
export type Bank = { x: number; y: number; radius: number; portal?: boolean; progress?: number };
export function cutChannels(paths: Flow[], banks?: Bank[]) {
  const owners: Flow[] = [];
  const scale = channelResolution,
    n = 116 * scale + 1,
    origin = (n - 1) / 2;
  const nearest = new Uint16Array(n * n);
  const arteryWeight = new Float32Array(n * n),
    shares: number[] = [];
  const field = new Float32Array(n * n),
    weight = new Float32Array(n * n),
    progress = new Float32Array(n * n),
    height = new Float32Array(n * n);
  for (const [index, f] of paths.entries()) {
    if (f.role === "bile") continue;
    const points = f.curve.getSpacedPoints(Math.ceil(f.curve.getLength() * scale));
    // Advance along bends in each channel, not in rings around the
    // outlet. Shared endpoints have the same phase at every junction.
    const start = Math.hypot(points[0].x, points[0].y);
    const last = points[points.length - 1];
    const step = (start - Math.hypot(last.x, last.y)) / (points.length - 1);
    for (const [k, p] of points.entries()) {
      const span = 53 - start + k * step;
      const x0 = origin + p.x * scale,
        y0 = origin + p.y * scale;
      const w =
        f.width * (1 + 0.049 * Math.cos(k * 0.19 + p.x * 0.715) + 0.074 * Math.cos(p.y * 1.35 - p.x * 0.19));
      if (banks && (k % 2 === 0 || k === points.length - 1)) {
        banks.push({ x: p.x, y: p.y, radius: 1.1 * w, portal: f.role === "portal", progress: span });
      }
      const radius = 1.94 * w * scale;
      const x1 = Math.floor(x0 - radius),
        y1 = Math.floor(y0 - radius);
      for (let y = y1; y <= y0 + radius; y++)
        for (let x = x1; x <= x0 + radius; x++) {
          const h = 1 - ((x - x0) ** 2 + (y - y0) ** 2) / (radius * radius);
          if (h <= 0) continue;
          const idx = y * n + x;
          if (h > field[idx]) {
            field[idx] = h;
            nearest[idx] = index;
          }
          const q = h * h * h;
          weight[idx] += q;
          if (f.role === "artery") arteryWeight[idx] += q;
          height[idx] += p.z * q;
          progress[idx] += span * q;
        }
    }
  }
  const pos: number[] = [],
    uv: number[] = [],
    flow: number[] = [],
    color: number[] = [],
    indices: number[] = [];
  const refs = new Int32Array(n * n);
  let count = 0;
  for (let i = 0; i < n * n; i++) {
    if (field[i] < 0.02) continue;
    const x = ((i % n) - origin) / scale,
      y = (Math.floor(i / n) - origin) / scale;
    const r = Math.sqrt(1 - field[i]) * 1.94;
    const ridge = Math.exp(-((r - 1.078) ** 2) * 11),
      rim = Math.max(0, r - 1.07);
    const low = height[i] / weight[i] - 0.04;
    const tile = 0.038 * Math.cos(3.6 * x + y) * Math.sin(2.39 * y - 0.31 * x);
    const h = low + (0.48 + 0.039 * Math.cos(x * 2.64 + 0.58 * y)) * ridge - 3.2 * rim + tile * 0.64;
    const shade = 0.78 + 0.12 * Math.sin(1.23 * x + 0.85 * y) + 0.64 * tile - 0.71 * rim;
    pos.push(x, y, h);
    owners.push(paths[nearest[i]]);
    shares.push(arteryWeight[i] / weight[i]);
    uv.push(53 - Math.hypot(x, y), r);
    flow.push(progress[i] / weight[i]);
    color.push(shade, shade, shade);
    refs[i] = ++count;
    const a = refs[i - n - 1],
      b = refs[i - n],
      c = refs[i - 1];
    if (a && b && c) {
      indices.push(a - 1, b - 1, count - 1, a - 1, count - 1, c - 1);
    } else if (b && c) indices.push(c - 1, b - 1, count - 1);
    else if (a && b) indices.push(a - 1, b - 1, count - 1);
    else if (a && c) indices.push(a - 1, count - 1, c - 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("arterialMix", new T.Float32BufferAttribute(shares, 1));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  g.setAttribute("mealProgress", new T.Float32BufferAttribute(flow, 1));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  // Colour each side separately, but meet with the very same vertices
  // and normals. There is no wall across the arterial mouth.
  const arterial = new T.BufferGeometry();
  for (const [name, attribute] of Object.entries(g.attributes)) arterial.setAttribute(name, attribute);
  const out: number[] = [],
    inlet: number[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    (owners[indices[i]].role === "artery" ? inlet : out).push(indices[i], indices[i + 1], indices[i + 2]);
  }
  arterial.setIndex(inlet);
  g.setIndex(out);

  // Sample the *cut* at all four corners under a passing red cell.
  // Heights from one unblended tributary can dip beneath a junction.
  function bedAt(p: T.Vector3) {
    const x = origin + p.x * scale,
      y = origin + p.y * scale;
    const i = Math.floor(y) * n + Math.floor(x),
      u = x - Math.floor(x),
      v = y - Math.floor(y);
    const h = (j: number) => (refs[j] ? g.attributes.position.getZ(refs[j] - 1) : p.z);
    return (1 - v) * ((1 - u) * h(i) + u * h(i + 1)) + v * ((1 - u) * h(i + n) + u * h(i + n + 1));
  }
  // Ownership is unique for picking. Light all the shared surface along
  // a selected course, including any vertex also near a second branch.
  function light(steps: Flow[], mask: T.BufferAttribute) {
    const a = mask.array;
    for (const step of steps) {
      if (step.role === "bile") continue;
      const r = 1.48 * scale * step.width;
      const samples = step.curve.getSpacedPoints(Math.ceil(step.curve.getLength() * scale));
      for (const p of samples) {
        const u = origin + p.x * scale,
          v = origin + p.y * scale;
        for (let y = Math.floor(v - r); y <= v + r; y++)
          for (let x = Math.floor(u - r); x <= u + r; x++) {
            const i = refs[y * n + x] - 1;
            if (i < 0) continue;
            const h = 1 - ((x - u) ** 2 + (y - v) ** 2) / (r * r);
            a[i] = Math.max(a[i], Math.min(1, h * 2.2));
          }
      }
    }
  }
  return { geometry: g, arterial, bedAt, owners, light };
}
