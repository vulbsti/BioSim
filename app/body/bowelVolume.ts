import * as T from "three";
import { pulseSpan } from "./gastric";
import { gutStations } from "./gutWaves";
import { wallGrid } from "./stomachVolume";

// Covers the three sections of the small intestine in the registered
// model. Leave the large intestine out of this volume even where it
// lies in front of the coils. All dimensions are display millimetres.
export const gutGrid = { origin: [-99, 870, -6], width: 144, height: 200, depth: 66, pitch: 1.5 };
export function bowelVolume(g: T.BufferGeometry) {
  const {
    width: w,
    height: h,
    depth: d,
    pitch: s,
    origin: [ox, oy, oz],
  } = gutGrid;
  const wall = wallGrid(g, gutGrid, 2, 16);
  const data = new Uint8Array(4 * wall.length);
  const near = new Float32Array(wall.length).fill(Infinity);
  const along = new Float32Array(wall.length);
  // Carry the wall's wave coordinates into its cavity. Work only in
  // boxes around the successive line segments, once per loaded body.
  // Phase is circular, so interpolation at 2π has no seam. The last
  // byte is height relative to that section, for a local fluid level.
  const start = (a: number, b: number, o: number) => Math.max(0, Math.floor((Math.min(a, b) - o - 18.8) / s));
  const end = (a: number, b: number, o: number, n: number) =>
    Math.min(n, Math.ceil((Math.max(a, b) - o + 18.8) / s));
  for (const group of gutStations())
    for (let i = 1; i < group.length; i++) {
      const { p: a, distance: lo } = group[i - 1],
        { p: b, distance: hi } = group[i];
      const delta = b.clone().sub(a),
        inv = 1 / Math.max(1e-7, delta.lengthSq());
      const x0 = start(a.x, b.x, ox),
        x1 = end(a.x, b.x, ox, w);
      const y0 = start(a.y, b.y, oy),
        y1 = end(a.y, b.y, oy, h);
      const z0 = start(a.z, b.z, oz),
        z1 = end(a.z, b.z, oz, d);
      for (let z = z0; z < z1; z++)
        for (let y = y0; y < y1; y++) {
          const v = oy + (y + 0.5) * s - a.y,
            q = oz + (z + 0.5) * s - a.z;
          let j = (z * h + y) * w + x0;
          for (let x = x0; x < x1; x++, j++) {
            if (!wall[j]) continue;
            const u = ox + (x + 0.5) * s - a.x;
            const t = Math.min(1, Math.max(0, (u * delta.x + v * delta.y + q * delta.z) * inv));
            const dx = u - t * delta.x,
              dy = v - t * delta.y,
              dz = q - t * delta.z;
            const dist = dx * dx + dy * dy + dz * dz;
            if (dist >= near[j]) continue;
            near[j] = dist;
            along[j] = lo + t * (hi - lo);
            data[j * 4 + 3] = Math.max(1, Math.min(255, Math.round(128 + 6 * dy)));
          }
        }
    }
  // Voxel smoothing has fused several adjacent bends on the
  // original display surface. A discontinuity in distance along
  // the passage marks the partition between two of those bends.
  // Close it, or food would cross directly between neighboring coils.
  const slice = w * h;
  const apart = (i: number, j: number) => wall[j] > 0 && Math.abs(along[i] - along[j]) > 29;
  for (let i = slice; i < wall.length - slice; i++) {
    if (!wall[i] || !Number.isFinite(near[i])) continue;
    const angle = (along[i] * 2 * Math.PI) / pulseSpan;
    const split =
      apart(i, i - 1) ||
      apart(i, i + 1) ||
      apart(i, i - w) ||
      apart(i, i + w) ||
      apart(i, i - slice) ||
      apart(i, i + slice);
    data[4 * i] = split ? wall[i] * 0.15 : wall[i];
    data[4 * i + 1] = 128 + Math.round(127 * Math.cos(angle));
    data[4 * i + 2] = 128 + Math.round(127 * Math.sin(angle));
  }
  const map = new T.Data3DTexture(data, w, h, d);
  map.format = T.RGBAFormat;
  map.minFilter = map.magFilter = T.LinearFilter;
  map.generateMipmaps = false;
  map.needsUpdate = true;
  return map;
}
