import * as T from "three";
import type { Ring } from "./inlet";
import { sheet, smooth, v3, type diorama } from "./tissue";

// The camera beside a villus is closer than the spacing of the stream
// samples. Replace just the upper band around this seat. Its boundary
// remains on the old edges even when the current reverses.
const span = 7,
  along = 12,
  across = 7;
type Grid = ReturnType<typeof sheet>;

export function wallCurrent(
  scene: ReturnType<typeof diorama>,
  stream: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
  source: Grid,
  rings: Ring[],
) {
  const width = source.columns,
    step = width + 1,
    side = width / 4;
  const grid = sheet(span * along, 2 * side * across);
  const mesh = scene.add("portion", new T.Mesh(grid.g, stream.material));
  mesh.visible = false;
  mesh.userData.wallFilm = true;
  const faces = source.g.index!;
  let complete: typeof faces.array | undefined;
  let first = -1;
  function replaceBand(start: number) {
    if (first === start) return;
    complete ??= faces.array.slice();
    faces.array.set(complete);
    if (start >= 0)
      for (let i = start; i < start + span; i++) {
        const row = i * width * 6;
        faces.array.fill(0, row, row + side * 6);
        faces.array.fill(0, row + (width - side) * 6, row + width * 6);
      }
    first = start;
    faces.needsUpdate = true;
  }

  const uv = grid.g.getAttribute("uv"),
    point = v3(),
    local = v3(),
    front = v3();
  const xyz = source.points.array;
  // Cubic correction to linear interpolation, zero at original samples.
  function arc(k: number, stride: number, t: number) {
    const a = xyz[k],
      b = xyz[k + stride];
    return (
      0.5 * t * (1 - t) * ((1 - t) * (2 * a - b - xyz[k - stride]) + t * (2 * b - a - xyz[k + 2 * stride]))
    );
  }
  return (row: number | undefined, time: number, tip: T.Matrix4) => {
    mesh.visible = row !== undefined && stream.visible;
    replaceBand(mesh.visible ? Math.min(source.rows - span - 1, Math.max(1, row! - 3)) : -1);
    if (first < 0) return;
    mesh.material = stream.material;
    mesh.renderOrder = stream.renderOrder;
    const colors = source.color.array;
    for (let i = 0, k = 0; i <= grid.rows; i++) {
      const ri = Math.min(span - 1, Math.floor(i / along)),
        u = i / along - ri,
        r = first + ri;
      front.copy(rings[r].front).lerp(rings[r + 1].front, u);
      const fade = smooth(0, 1, Math.min(i, grid.rows - i) / along);
      for (let j = 0; j <= grid.columns; j++, k++) {
        const cj = Math.min(side * 2 - 1, Math.floor(j / across)),
          v = j / across - cj;
        const col = (cj - side + width) % width,
          n = r * step + col;
        const a = (1 - u) * (1 - v),
          b = u * (1 - v),
          c = u * v,
          d = (1 - u) * v;
        const weight = fade * smooth(0, 1, Math.min(j, grid.columns - j) / across);
        for (let ch = 0; ch < 3; ch++) {
          const l = 3 * n + ch,
            m = l + 3 * step;
          const linear = a * xyz[l] + b * xyz[m] + c * xyz[m + 3] + d * xyz[l + 3];
          const bend = (1 - v) * arc(l, 3 * step, u) + v * arc(l + 3, 3 * step, u);
          const cross = col === width - 1 || col === 0 ? 0 : (1 - u) * arc(l, 3, v) + u * arc(m, 3, v);
          point.setComponent(ch, linear + weight * (bend + cross));
          grid.color.array[3 * k + ch] =
            a * colors[l] + b * colors[m] + c * colors[m + 3] + d * colors[l + 3];
        }
        const s = r + u,
          x = cj + v - side;
        uv.setXY(k, s / source.rows, x / width);
        // Fine crests ride down the same channel. The curved lip of
        // the film rises only where the surface meets the selected tip.
        const wave = 5.8 * s - 7.1 * time + 1.9 * Math.sin(0.96 * x - 1.12 * time);
        let lift =
          0.014 * Math.sin(wave + 1.1 * Math.sin(3.3 * x)) + 0.007 * Math.sin(10.3 * s - 14 * time + 4.5 * x);
        if (tip.elements[15]) {
          local.copy(point).applyMatrix4(tip);
          const t = Math.max(0, Math.min(1, local.z));
          const gap =
            Math.hypot(local.x - 0.21 * t * t, 1.78 * local.y, 2 * (local.z - t)) -
            Math.sqrt(1 - t * t) * (0.94 + 0.13 * t);
          lift +=
            0.039 * (1 - smooth(0.02, 0.32, Math.abs(gap))) - 0.008 * (1 - smooth(0.1, 0.72, Math.abs(gap)));
        }
        point.addScaledVector(front, weight * lift);
        grid.points.setXYZ(k, point.x, point.y, point.z);
      }
    }
    uv.needsUpdate = true;
    grid.finish();
    return { grid, first, span, along };
  };
}

export type WallBand = NonNullable<ReturnType<ReturnType<typeof wallCurrent>>>;
