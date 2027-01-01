import * as T from "three";
import { v3 } from "./tissue";

// The supply, side capillaries and return meet at the ends of the tubes.
// Replace a patch of that cylinder with a flared extension of the tube.
// Match the two rings by position, including winding. The wall upstream
// of the large pore is built in the opposite direction to the rest.
export const mouthSides = 32;
export function joinFeeders(
  feeders: T.TubeGeometry[],
  walls: T.BufferGeometry[],
  columns: number,
  first = false,
) {
  const stride = columns + 1;
  const at = (g: T.BufferGeometry, i: number) => v3().fromBufferAttribute(g.attributes.position, i);
  const cuts = walls.map(() => new Set<number>());
  for (const branch of feeders) {
    const { tubularSegments: last, radialSegments: n } = branch.parameters;
    const ring = (j: number, i = 0) => (first ? i : last - i) * (n + 1) + j;
    const tips = Array.from({ length: n }, (_, j) => at(branch, ring(j)));
    const centre = tips.reduce((a, p) => a.add(p), v3()).divideScalar(n);
    let best = Infinity,
      which = 0,
      target = 0;
    const p = v3();
    for (const [w, g] of walls.entries()) {
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const q = p.fromBufferAttribute(pos, i).distanceToSquared(centre);
        if (q < best) {
          which = w;
          target = i;
          best = q;
        }
      }
    }
    const wall = walls[which];
    // The pore has a finely sampled edge. Farther away the same number
    // of vertices cover a longer strip, so take fewer longitudinal rows.
    const pitch = at(wall, target - stride).distanceTo(at(wall, target + stride)) / 2;
    const h =
        n === 16
          ? 1
          : T.MathUtils.clamp(Math.round((branch.parameters.radius > 1 ? 2.34 : 1.55) / pitch), 2, 4),
      w = n / 4 - h;
    const perimeter: T.Vector3[] = [];
    // A tube repeats the seam vertex at the end of each ring.
    const index = (r: number, c: number) =>
      (Math.floor(target / stride) + r) * stride + (((target % stride) + c + columns) % columns);
    for (let r = -h; r < h; r++) for (let c = -w; c < w; c++) cuts[which].add(index(r, c));
    for (let c = -w; c < w; c++) perimeter.push(at(wall, index(-h, c)));
    for (let r = -h; r < h; r++) perimeter.push(at(wall, index(r, w)));
    for (let c = w; c > -w; c--) perimeter.push(at(wall, index(h, c)));
    for (let r = h; r > -h; r--) perimeter.push(at(wall, index(r, -w)));

    let error = Infinity,
      start = 0,
      step = 1;
    for (const sign of [-1, 1])
      for (let k = 0; k < n; k++) {
        let sum = 0;
        for (let j = 0; j < n; j++) sum += tips[j].distanceToSquared(perimeter[(k + j * sign + n) % n]);
        if (sum < error) {
          error = sum;
          start = k;
          step = sign;
        }
      }
    const pos = branch.attributes.position;
    for (let j = 0; j <= n; j++) {
      const lip = perimeter[(start + j * step + n) % n];
      // Turn the final rings continuously outward. Preserve the exact
      // coordinates of the shared free edge down to the last vertex.
      for (let i = 0; i < 6; i++) {
        const q = at(branch, ring(j, i)).lerp(lip, (1 - i / 6) ** 2);
        pos.setXYZ(ring(j, i), q.x, q.y, q.z);
      }
    }
    branch.computeVertexNormals();
  }
  for (const [w, g] of walls.entries()) {
    const idx = g.index!.array,
      kept: number[] = [];
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i],
        b = idx[i + 1],
        c = idx[i + 2];
      // The sleeve and Three's TubeGeometry use different diagonals.
      const cell =
        Math.floor(Math.min(a, b, c) / stride) * stride + Math.min(a % stride, b % stride, c % stride);
      if (!cuts[w].has(cell)) kept.push(a, b, c);
    }
    g.setIndex(kept);
    g.computeVertexNormals();
  }
}
