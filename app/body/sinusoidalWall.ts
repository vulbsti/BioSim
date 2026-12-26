import * as T from "three";
import { sheet, noise, pi, sin, cos, v3, tissue } from "./tissue";
import { scatter, type Section } from "./cells";

// Representative section along the blood channel. x follows blood, angle 0
// is the bottom cut edge. d increases outwards into the space of Disse.
// The pores, projections and space are enlarged separately.
const step = (2 * pi) / 30,
  pitch = 14.8 * step,
  hex = pitch / Math.sqrt(3);
export const axis = (x: number) => 6 + 1.02 * sin(0.087 * x) + 0.48 * cos(0.17 * x);
export const radius = (x: number, a: number) =>
  14.8 +
  0.92 * sin(0.148 * x + 2 * a) +
  0.74 * cos(3 * a - 0.052 * x) +
  0.48 * sin(0.25 * x - 5 * a) +
  0.16 * cos(0.45 * x + 11 * a);
export function point(x: number, a: number, d: number) {
  const r = radius(x, a) + d;
  return v3(x, axis(x) - r * cos(a), -r * sin(a));
}
export const thickness = 0.76;
export const basal = (x: number, a: number) =>
  10.4 + 0.68 * sin(0.32 * x + 2 * a) + 0.62 * cos(0.47 * x - 7 * a) + 0.9 * sin(0.092 * x + 6 * a);
export const targetHeight = 5.38;
export const endpoint = () => point(0, 0, basal(0, 0) - targetHeight);
function paintFaces(color: number, clip: T.Plane) {
  const m = tissue(color, "vessel", 0.38, 2.4, 0.13);
  m.clippingPlanes = [clip];
  return m;
}
// Hexagons share edges in (x,angle). In a sieve plate each tile gets
// a rounded channel, with a solid section between groups of windows.
function sieve() {
  const p: number[] = [],
    rgb: number[] = [],
    tri: number[] = [],
    n = 18;
  const polar = Array.from({ length: n }, (_, i) => {
    const t = (6 * i) / n,
      k = Math.floor(t),
      f = t - k,
      a = (k * pi) / 3,
      b = ((k + 1) * pi) / 3;
    return { c: (1 - f) * cos(a) + f * cos(b), s: (1 - f) * sin(a) + f * sin(b) };
  });
  const hue = new T.Color();
  function stitch(s: number) {
    for (let j = 0; j < n; j++) {
      const a = s + j,
        b = s + ((j + 1) % n);
      tri.push(a, b, a + n, b, b + n, a + n);
    }
  }
  for (let i = -16; i <= 16; i++)
    for (let j = 0; j < 30; j++) {
      const x = i * 1.5 * hex,
        a = (j + (Math.abs(i) % 2) / 2) * step,
        seed = (i + 17) * 43 + j;
      const centre = i === 0 && j === 0;
      const width = centre ? 1.06 : 0.56 + 0.32 * noise(seed * 5);
      const dx = centre ? 0 : 0.46 * (noise(seed) - 0.5),
        da = centre ? 0 : 0.5 * (noise(175 + seed) - 0.5);
      const group = cos(0.62 * x + 4 * a) + sin(0.32 * x - 8 * a) + 0.56 * cos(0.36 * x - 3 * a);
      const full = !centre && (group < -0.6 || noise(seed + 81) < 0.098);
      function ring(r: number, d: number, shade: number, edge = false) {
        for (const { c, s } of polar) {
          const len = edge ? 1 : Math.sqrt(c * c + s * s);
          const X = x + (c * r) / len + (edge ? 0 : dx);
          const A = a + ((s * r) / len + (edge ? 0 : da)) / 14.8;
          const q = point(X, A, d);
          p.push(q.x, q.y, q.z);
          hue.setHex(0xffeac6).multiplyScalar(shade * (0.91 + 0.09 * sin(0.23 * X - 3 * A)));
          rgb.push(hue.r, hue.g, hue.b);
        }
      }
      const start = p.length / 3;
      ring(hex, 0, 1, true);
      if (full) {
        ring(0, -0.31 * noise(73 + seed), 0.94);
        ring(0, thickness + 0.17 * noise(51 + seed), 0.77);
        ring(hex, thickness, 0.81, true);
        stitch(start);
        stitch(start + 2 * n);
      } else {
        ring(width + 0.265, -0.085, 1.33);
        ring(width, 0.16, 0.79);
        ring(width, thickness - 0.13, 0.59);
        ring(width + 0.18, thickness + 0.07, 1.05);
        ring(hex, thickness, 0.81, true);
        for (let r = 0; r < 5; r++) stitch(start + r * n);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  g.setIndex(tri);
  g.computeVertexNormals();
  return g;
}

function microvilli(s: Section, blade: T.Plane) {
  const hair = paintFaces(0xe69b51, blade),
    shaft = new T.CapsuleGeometry(0.5, 1.98, 4, 9);
  const brush = scatter(s, "brush", shaft, hair, 1100).mesh;
  const o = new T.Object3D(),
    up = v3(0, 1, 0),
    n = v3();
  brush.count = 0;
  for (let i = -25; i <= 25; i++)
    for (let j = -4; j <= 16; j++) {
      const k = (i + 27) * 53 + j;
      if (noise(k + 11) < 0.115 || (Math.abs(i) < 1.6 && Math.abs(j) < 1.7)) continue;
      const x = 1.68 * (i + 0.65 * (noise(k) - 0.5)),
        a = 0.074 * (j + 0.62 * (noise(k + 17) - 0.5));
      const base = point(x, a, basal(x, a) + 0.38),
        end = point(
          x + (noise(k + 9) - 0.5) * 1.5,
          a + 0.064 * (noise(k + 8) - 0.5),
          basal(x, a) - 2.5 - 2.35 * noise(k - 13),
        );
      n.subVectors(end, base);
      o.position.lerpVectors(base, end, 0.5);
      const w = 0.66 + 0.52 * noise(k + 4);
      o.scale.set(w, n.length() / 2.98, w);
      o.quaternion.setFromUnitVectors(up, n.normalize());
      o.updateMatrix();
      brush.setMatrixAt(brush.count++, o.matrix);
    }
  const tip = endpoint();
  const finger = s.add(
    "tip",
    new T.Mesh(new T.CapsuleGeometry(0.69, targetHeight - 1.05, 8, 16), paintFaces(0xffba68, blade)),
  );
  finger.position.copy(tip);
  finger.position.y -= (targetHeight + 0.33) * 0.5;
  return finger;
}

function cell(s: Section, blade: T.Plane) {
  const a = sheet(82, 178);
  for (let ia = 0; ia <= a.rows; ia++)
    for (let ix = 0; ix <= a.columns; ix++) {
      const x = 86 * (ix / a.columns - 0.5),
        t = ia / a.rows,
        angle = -0.35 + 1.67 * t,
        base = basal(x, angle);
      const p = point(
        x,
        angle,
        base + 0.084 * cos(1.15 * x + 29 * angle) + 0.13 * sin(0.91 * x - 21 * angle),
      );
      const k = ia * (a.columns + 1) + ix;
      a.points.setXYZ(k, p.x, p.y, p.z);
      const v = 0.83 + 0.11 * sin(0.57 * x + 4 * angle) + 0.075 * cos(0.78 * x - 23 * angle);
      a.color.setXYZ(k, v, v * 0.96, v * 0.88);
    }
  a.finish();
  const material = tissue(0xb95838, "muscle", 0.37, 0.95, 0.19);
  material.clippingPlanes = [blade];
  s.add("cell", new T.Mesh(a.g, material));
  // Thicken the exposed edge down to the sample boundary. Its top
  // follows the actual intersection of this projection field with the cut.
  const cap = sheet(42, 212);
  const materialCut = tissue(0xc0704a, "muscle", 0.53, 0.89, 0.21);
  s.add("cell", new T.Mesh(cap.g, materialCut));
  let last = -1;
  return () => {
    const z = blade.constant;
    if (z === last) return;
    last = z;
    for (let i = 0; i <= cap.columns; i++) {
      const x = 86 * (i / cap.columns - 0.5);
      let lo = -0.35,
        hi = 0;
      for (let trial = 0; trial < 11; trial++) {
        const a = (lo + hi) / 2;
        if (point(x, a, basal(x, a)).z > z) lo = a;
        else hi = a;
      }
      const p = point(x, hi, basal(x, hi));
      const bottom = -27 + 0.45 * cos(x * 0.23) + 0.54 * sin(x * 0.42);
      for (let j = 0; j <= cap.rows; j++) {
        const t = j / cap.rows,
          k = j * (cap.columns + 1) + i;
        const y = p.y + 0.21 + (bottom - p.y - 0.21) * t;
        const edge = sin(pi * t),
          fold = sin(0.16 * x + 0.17 * sin(y * 0.61) + 0.41);
        const band = Math.exp(-168 * fold * fold);
        const uneven = 0.26 * sin(2.1 * x + y) * sin(1.7 * y - 0.27 * x);
        const depth = 1.75 * band + 0.13 * cos(1.66 * x + 1.5 * y) + uneven;
        cap.points.setXYZ(k, x, y, p.z - edge * depth);
        const h =
          0.91 +
          0.15 * uneven +
          0.045 * sin(2 * x - 0.47 * y) +
          0.083 * cos(0.8 * x + y * 2) -
          0.32 * band -
          0.21 * t * t;
        cap.color.setXYZ(k, h, h * 0.81 + 0.03 * cos(x * 3 + y), h * 0.76);
      }
    }
    cap.finish();
  };
}
export function sinusoidWall(s: Section) {
  const blade = new T.Plane(v3(0, 0, -1), 0);
  const material = paintFaces(0xbe7167, blade);
  material.vertexColors = true;
  s.add("lining", new T.Mesh(sieve(), material));
  const section = cell(s, blade);
  const finger = microvilli(s, blade);
  return {
    blade,
    finger,
    open(opening: number) {
      blade.constant = (1 - opening) * 19.5;
      section();
    },
  };
}
