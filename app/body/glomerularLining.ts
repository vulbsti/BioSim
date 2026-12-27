import * as T from "three";
import { contour, section as fill } from "./incision";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { pi, cos, sin, smooth, v3, tissue, noise } from "./tissue";
import { type Section, scatter } from "./cells";

export const arc = pi / 11;
export const origin = (x: number) => 6 + 1.7 * sin(0.065 * x);
export const lumen = (x: number) => 14.3 + 0.74 * cos(x * 0.078);
export const along = (x: number, a: number, depth: number) => {
  const r = lumen(x) + depth;
  return v3(x, origin(x) - r * cos(a), -r * sin(a));
};

// A perforated cylinder. The square boundaries are shared in space
// while the 4 inner rings form the curved lip of each aperture.
function windows(scene: Section, clip: T.Plane) {
  // Fine strands on the blood-facing side of each rim stand for
  // the glycocalyx. Vary the height and allow some to arch over a pore.
  const veil = tissue(0xf7b793, "vessel", 0.46, 2);
  veil.clippingPlanes = [clip];
  const brush = scene.add(
    "lining",
    new T.InstancedMesh(new T.CylinderGeometry(0.019, 0.046, 1, 4, 1, true), veil, 21 * 22 * 36),
  );
  const up = v3(0, 1, 0),
    stem = new T.Object3D();
  let filaments = 0;
  function filament(base: T.Vector3, tip: T.Vector3, diameter: number) {
    const delta = tip.clone().sub(base);
    stem.position.copy(base).lerp(tip, 0.5);
    stem.scale.set(diameter, delta.length(), diameter);
    stem.quaternion.setFromUnitVectors(up, delta.normalize());
    stem.updateMatrix();
    brush.setMatrixAt(filaments++, stem.matrix);
  }
  const pos: number[] = [],
    idx: number[] = [],
    sides = 24;
  let jitterX = 0,
    jitterA = 0;
  const ring = (x: number, a: number, r: number, d: number, square = false) => {
    for (let i = 0; i < sides; i++) {
      const phi = (2 * pi * i) / sides,
        c = cos(phi),
        s = sin(phi);
      const k = square ? 1 / Math.max(Math.abs(c), Math.abs(s)) : r;
      const p = along(
        x + 2 * k * c + (square ? 0 : jitterX),
        a + arc * 0.5 * k * s + (square ? 0 : jitterA),
        d,
      );
      pos.push(...p.toArray());
    }
  };
  for (let k = -10; k <= 10; k++)
    for (let j = 0; j < 22; j++) {
      const x = 4 * k,
        a = arc * (j + 0.5),
        start = pos.length / 3;
      const u = (k + 12) * 33 + j,
        r = x === -4 && j === 0 ? 0.489 : 0.325 + 0.179 * noise(u);
      jitterX = j ? 1.11 * (noise(659 + u) - 0.5) : 0;
      jitterA = j ? 0.091 * (noise(374 + u) - 0.5) : 0;
      for (let h = 0; h < 24; h++) {
        const n = u * 41 + h,
          theta = (2 * pi * (h + noise(n))) / 24;
        const rho = r + 0.139 + 0.15 * noise(n + 1289);
        const sx = x + jitterX + 2 * rho * cos(theta),
          sa = a + jitterA + arc * 0.5 * rho * sin(theta);
        const height = 0.19 + 0.53 * noise(3700 + n);
        const root = along(sx, sa, 0.032);
        const tip = along(
          sx + 0.09 + 0.23 * (noise(900 + n) - 0.5) - 0.27 * cos(theta),
          sa - 0.013 * sin(theta),
          -height,
        );
        filament(root, tip, 0.62 + 0.47 * noise(n + 156));
        if (h % 2 === 1)
          filament(
            root.clone().lerp(tip, 0.51),
            along(sx - 0.14 * cos(theta), sa + 0.012 * sin(theta + 1), -height * 1.06),
            0.6,
          );
      }
      ring(x, a, 1, 0, true);
      ring(x, a, r + 0.135, 0);
      ring(x, a, r, 0.2);
      ring(x, a, r, 0.77);
      ring(x, a, r + 0.12, 0.97);
      ring(x, a, 1, 0.97, true);
      for (let h = 0; h < 5; h++)
        for (let i = 0; i < sides; i++) {
          const p = start + h * sides + i,
            q = start + h * sides + ((i + 1) % sides);
          idx.push(p, q, p + sides, q, q + sides, p + sides);
        }
    }
  brush.count = filaments;
  brush.computeBoundingSphere();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function collect(parts: T.BufferGeometry[]) {
  const result = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return result;
}
function fibre(points: T.Vector3[], width: number, segments = 14, edges = 6) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(points), segments, width, edges, false);
}
function coating(scene: Section, clip: T.Plane) {
  const lining = tissue(0xb55a51, "vessel", 0.42, 0.87);
  lining.clippingPlanes = [clip];
  scene.add("lining", new T.Mesh(windows(scene, clip), lining));
  const coats: T.BufferGeometry[] = [];
  const ridges: T.BufferGeometry[] = [];
  for (let row = 0; row < 22; row++) {
    const points = Array.from({ length: 60 }, (_, i) => {
      const x = -42 + (84 * i) / 59;
      return along(x, row * arc + 0.021 * sin(2 * x + row), -0.13 - 0.088 * cos(x + 2 * row));
    });
    coats.push(fibre(points, 0.093, 72, 5));
    if (row % 3 === 1)
      ridges.push(
        fibre(
          Array.from({ length: 28 }, (_, i) => {
            const x = -42 + (84 * i) / 27;
            return along(x, arc * (row + 0.18 * sin(x * 0.28)), -0.13);
          }),
          0.24,
          88,
          7,
        ),
      );
  }
  const inner = tissue(0xbf7a61, "vessel", 0.5, 1.21);
  inner.clippingPlanes = [clip];
  scene.add("lining", new T.Mesh(collect([...coats, ...ridges]), inner));
  // A compressed strand field represents the basement membrane.
  const mat = tissue(0xe3bd87, "vessel", 0.46, 1.32);
  mat.clippingPlanes = [clip];
  const net: T.BufferGeometry[] = [];
  // Weave around the enlarged example ring. Each strand stays on its
  // own side of the opening even if its undulation crosses the centre.
  const flank = (at: number, side: number, halfGap: number, weight: number) => {
    const sign = side < 0 ? -1 : 1;
    return at + weight * sign * Math.max(0, halfGap - at * sign);
  };
  for (let h = 0; h < 96; h++) {
    const a = (2 * pi * h) / 96;
    const node = (x: number) => {
      const mix = sin(0.29 * x + 3 * a) * 0.054 + cos(7 * a + 0.093 * x) * 0.059;
      return a + mix + 0.028 * sin(1.6 * x + h);
    };
    const near = Math.abs(a - arc / 2) < 0.25;
    const segments = near ? 220 : 55;
    const points = Array.from({ length: segments + 1 }, (_, i) => {
      const x = -42 + (84 * i) / segments;
      const passing = near
        ? arc / 2 + flank(node(x) - arc / 2, node(-4) - arc / 2, 0.081, smooth(2.45, 1, Math.abs(x + 4)))
        : node(x);
      return along(x, passing, 1.78 + 0.41 * cos(0.8 * x + h * 4));
    });
    net.push(fibre(points, 0.228 + 0.078 * noise(h), near ? 242 : 96, near ? 8 : 5));
  }
  for (let h = 0; h < 73; h++) {
    const node = (a: number) => -41 + (h * 82) / 72 + 0.32 * cos(h + 8 * a) + 0.6 * sin(3 * a + 4 * h);
    const near = Math.abs(node(arc / 2) + 4) < 3,
      segments = near ? 248 : 62;
    const points = Array.from({ length: segments + 1 }, (_, i) => {
      const a = (2 * pi * i) / segments;
      const x = near
        ? -4 + flank(node(a) + 4, node(arc / 2) + 4, 1.18, smooth(0.14, 0.065, Math.abs(a - arc / 2)))
        : node(a);
      return along(x, a, 1.86 + 0.32 * cos(h + 7 * a));
    });
    net.push(fibre(points, 0.229, near ? 254 : 81, near ? 8 : 5));
  }
  scene.add("matrix", new T.Mesh(collect(net), mat));
}

function feet(scene: Section, clip: T.Plane) {
  const branches: T.BufferGeometry[] = [],
    fingers: T.BufferGeometry[] = [],
    others: T.BufferGeometry[] = [],
    bridges: T.BufferGeometry[] = [];
  const width = pi / 3;
  for (let j = 0; j < 6; j++) {
    const angle = j * width;
    const ridge = (x: number) =>
      angle + width * 0.5 + 0.064 * sin(0.139 * x + 1.15 * j) + 0.053 * cos(0.238 * x + j);
    branches.push(
      fibre(
        Array.from({ length: 43 }, (_, i) =>
          along(2 * i - 42, ridge(2 * i - 42), 5.16 + 0.42 * cos(i * 0.46)),
        ),
        2.03,
        105,
        12,
      ),
    );
    for (let i = 0; i < 22; i++) {
      // Alternate left and right roots. Each foot approaches the next
      // primary process but stops short of it.
      const x = -42 + i * 4,
        side = (i + j) % 2 === 0 ? 1 : -1;
      const stem = angle + side * 0.5 * width;
      const variation = noise(i + 71 * j) - 0.5;
      const length = width - 0.13 + 0.114 * variation;
      const points = Array.from({ length: 17 }, (_, k) => {
        const t = k / 16;
        const f = side * (0.5 - t);
        const u = x + 0.17 * sin(5 * f + 0.072 * x) + 0.29 * cos(4 * f + 0.22 * x) + 0.24 * variation;
        return along(u, stem - side * length * t, 3.64 + 1.83 * Math.pow(1 - t, 5) + 0.19 * cos(t * 4.8 + x));
      });
      const finger = fibre(points, 1.57, 22, 10);
      const p = finger.getAttribute("position");
      for (let k = 0; k <= 22; k++) {
        const at = finger.parameters.path.getPointAt(k / 22);
        const scale =
          1 + 0.097 * sin(0.49 * k + x) + 0.34 * Math.pow(1 - k / 22, 3) - 0.999 * Math.pow(k / 22, 14);
        for (let n = 0; n <= 10; n++) {
          const q = k * 11 + n,
            pt = v3().fromBufferAttribute(p, q).sub(at).multiplyScalar(scale).add(at);
          // Keep space between the two interlocking feet at this slit.
          if (j === 0 && Math.abs(x + 4) === 2) {
            const gap = smooth(3, 1.3, Math.abs(pt.z + 2.6));
            const edge = x < -4 ? -4.72 : -3.32;
            pt.x += gap * (x < -4 ? Math.min(0, edge - pt.x) : Math.max(0, edge - pt.x));
          }
          p.setXYZ(q, pt.x, pt.y, pt.z);
        }
      }
      // Close each foot, including its seam, before slicing through it.
      const cells = Array.from(finger.index!.array, (k) => (k % 11 === 10 ? k - 10 : k));
      for (let n = 1; n < 9; n++) {
        const h = 22 * 11;
        cells.push(0, n, n + 1, h, h + n + 1, h + n);
      }
      finger.setIndex(cells);
      finger.computeVertexNormals();
      (side > 0 ? fingers : others).push(finger);
      if (i === 21) continue;
      const corridor = x + 2;
      for (let h = 0; h < 15; h++) {
        const at = angle + 0.024 * (h - 7) * 2.2;
        const a =
          j === 0 && corridor === -4
            ? h < 10
              ? Math.min(at, 0.089)
              : Math.max(at, 0.206 + (h - 10) * 0.043)
            : at;
        bridges.push(
          fibre(
            [
              along(corridor - 0.96, a, 3.46),
              along(corridor, a + 0.009 * sin(h + 4 * i), 3.29),
              along(corridor + 0.96, a + 0.007, 3.44),
            ],
            0.072,
            3,
            4,
          ),
        );
      }
    }
  }
  const caps: Array<(depth: number) => void> = [];
  function layer(pieces: T.BufferGeometry[], color: number, cut = false) {
    const m = tissue(color, "vessel", 0.4, 0.89);
    m.clippingPlanes = [clip];
    const g = collect(pieces);
    scene.add("feet", new T.Mesh(g, m));
    if (cut) {
      const surface = scene.add(
        "feet",
        new T.Mesh<T.BufferGeometry, T.Material>(new T.BufferGeometry(), tissue(color, "vessel", 0.53, 1.14)),
      );
      caps.push((at) => {
        const loops = contour(g, "z", at);
        surface.geometry.dispose();
        surface.geometry = loops.length ? fill(loops).translate(0, 0, at) : new T.BufferGeometry();
        surface.visible = loops.length > 0;
      });
    }
  }
  layer(bridges, 0xe5c48c);
  layer(fingers, 0x997292, true);
  layer(others, 0x743b61, true);
  layer(branches, 0xa97689);
  const cell = tissue(0x9e556c, "vessel", 0.41, 0.42);
  cell.clippingPlanes = [clip];
  const pads = scatter(scene, "feet", new T.SphereGeometry(1, 24, 15), cell, 12);
  for (let j = 0; j < 6; j++)
    for (let k = 0; k < 2; k++) {
      const a = (j + 0.5) * width,
        x = k === 0 ? -23 - 3 * cos(j) : 22 + 5 * cos(j + 1),
        p = along(x, a, 6.4);
      pads.put(p.x, p.y, p.z, 8.4, 3.96, 4.77, 0.02 * cos(x), a);
    }
  pads.end();
  return (d: number) => caps.forEach((c) => c(d));
}

export function glomerularLining(scene: Section) {
  const clip = new T.Plane(v3(0, 0, -1), 0);
  coating(scene, clip);
  const cap = feet(scene, clip);
  let last = -1;
  return {
    clip,
    open(opening: number) {
      if (opening === last) return;
      last = opening;
      clip.constant = 26.2 - 28.96 * opening;
      cap(clip.constant);
    },
  };
}
