import * as T from "three";
import { scatter, type Section } from "./cells";
import type { Frame } from "./model";
import type { intestinalState } from "./intestine";
import { cos, sin, pi, noise, sat, smooth, sqrt, min, tissue, type sheet } from "./tissue";

function flake(seed: number) {
  const g = new T.IcosahedronGeometry(1, 2),
    p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const w =
      1 +
      0.17 * sin(4 * z + seed + 3 * x) * cos(7 * y + 4 * z) +
      0.16 * cos(7 * x - y + 3 * seed) +
      0.13 * sin(11 * y + 6 * z);
    p.setXYZ(i, x * w + 0.16 * y * y, (y * w + 0.17 * x * x) * 0.56, z * w * 0.71 + 0.12 * x);
  }
  g.computeVertexNormals();
  return g;
}

export function intestinalContents(
  scene: Section,
  body: T.Group,
  surface: ReturnType<typeof sheet>,
  front: Float32Array,
  disturb: (u: number, v: number, r: number, stretch: number, span: number) => void,
) {
  const crumb = scatter(scene, "contents", flake(1), tissue(0xf3c16c, "morsel", 0.39, 3), 390);
  const fibre = scatter(scene, "contents", flake(3.4), tissue(0xde7855, "morsel", 0.44, 4), 200);
  const sphere = new T.SphereGeometry(1, 9, 6);
  const oil = scatter(scene, "contents", sphere, tissue(0xffb23b, "fluid", 0.17), 165);
  const fine = scatter(scene, "contents", sphere, tissue(0xffde8b, "fluid", 0.21), 480);
  const bubbles = scatter(scene, "contents", sphere, tissue(0xabecfb, "fluid", 0.15), 220);
  const pieces = { crumb, fibre, oil, fine, bubbles };
  for (const [form, set] of Object.entries(pieces)) {
    body.add(set.mesh);
    set.mesh.userData.form = form;
  }
  const p = surface.points.array,
    stride = (surface.columns + 1) * 3;
  return (f: Frame, state: ReturnType<typeof intestinalState>, time: number) => {
    function flow(set: typeof crumb, seed: number, loading: number, maxCount: number, radius: number) {
      const n = state.visible ? Math.round(maxCount * sqrt(sat(loading))) : 0;
      for (let i = 0; i < n; i++) {
        const a = i + seed;
        const at =
          1 +
          noise(a) +
          time * (0.059 + 0.044 * state.source + 0.026 * noise(a + 4)) +
          0.014 * sin(time * 3.4 + 81 * a);
        const u = at % 1,
          v = 0.074 + 0.85 * noise(a * 8 + 0.1) + 0.054 * cos(9 * u + a + time * 3.2);
        const row = Math.floor(u * surface.rows),
          col = Math.floor(v * surface.columns);
        const x = u * surface.rows - row,
          y = v * surface.columns - col;
        const b = row * stride + 3 * col,
          c = b + stride + 3,
          d = x > y ? b + stride : b + 3;
        const l = 1 - Math.max(x, y),
          q = Math.abs(x - y),
          r = min(x, y);
        // Interpolate the moving triangles of the liquid surface itself.
        // Reusing the nearest cross section made pieces flicker in and out.
        const px = p[b] * l + p[d] * q + p[c] * r;
        const py = p[b + 1] * l + p[d + 1] * q + p[c + 1] * r;
        const pz = p[b + 2] * l + p[d + 2] * q + p[c + 2] * r;
        // Cut away the same side of the meal as the wall. Leave every
        // surviving instance on its original triangle, including its spin.
        const exposed = pz <= front[row] + x * (front[row + 1] - front[row]);
        const w = (exposed ? radius : 0) * (0.33 + 0.67 * noise(a + 274)) * smooth(0, 0.055, min(u, 1 - u));
        const food = set === crumb || set === fibre;
        const stretch = food ? 1.4 + 0.29 * cos(22 * u + a) + 0.28 * sin(time * 2.4 + a) : 1;
        if (w > 0.065) {
          const width = 3 * surface.columns;
          const start = row * stride + 2;
          const span =
            (p[start + width] - p[start]) * (1 - x) + (p[start + stride + width] - p[start + stride]) * x;
          disturb(u, v, w, stretch, span);
        }
        set.put(
          px,
          py - 0.13 * w,
          pz,
          w * stretch,
          w * (food ? 0.83 : 0.64),
          w,
          a * 0.13 + (food ? 0.49 : 0) * sin(5 * u + time * 2),
          0.28 * cos(a + u * 7),
          food ? pi * sin(a + u * 4) : 0,
        );
      }
    }
    flow(crumb, 0.5, f.gut / 31, 390, 0.63);
    flow(fibre, 441.6, f.longProtein / 3 + f.gutPeptides / 7, 200, 0.58);
    flow(oil, 650.1, f.coarseFat / 1.78, 165, 0.49);
    flow(fine, 804.3, f.dispersedFat / 6.5, 480, 0.23);
    flow(bubbles, 1320.6, f.intestinalWater / 300, 220, 0.29);
    for (const part of Object.values(pieces)) part.end();
  };
}
