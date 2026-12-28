import * as T from "three";

// A small texture for the cut material. The atlas wall already contains
// the inside and outside. Follow both surfaces, including the septum.
// Only the stencil determines the shape of the opening or the hit area.
const size = 96,
  pitch = 1.4,
  slice = size * size;
const origin = new T.Vector3(48, 66, 48);

export function wallGrain(mesh: T.BufferGeometry) {
  const values = new Uint8Array(size * slice).fill(255);
  const a = new T.Vector3(),
    ab = new T.Vector3(),
    ac = new T.Vector3();
  const { position, kind } = mesh.attributes;
  const indices = mesh.index;
  const vertex = (i: number) => (indices ? indices.getX(i) : i);
  const load = (p: T.Vector3, i: number) =>
    p.fromBufferAttribute(position, vertex(i)).divideScalar(pitch).add(origin);
  // Sample the faces as well as vertices so sparse triangles don't
  // leave pinholes in the lining. Keep nearest distance at each corner.
  function mark(x: number, y: number, z: number) {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z);
    if (i < 0 || j < 0 || k < 0 || i + 1 >= size || j + 1 >= size || k + 1 >= size) return;
    const base = i + j * size + k * slice;
    x -= i;
    y -= j;
    z -= k;
    for (let dz = 0; dz < 2; dz++)
      for (let dy = 0; dy < 2; dy++) {
        const row = base + dz * slice + dy * size;
        const d = (y - dy) ** 2 + (z - dz) ** 2;
        values[row] = Math.min(values[row], 64 * (x * x + d));
        values[row + 1] = Math.min(values[row + 1], 64 * ((x - 1) ** 2 + d));
      }
  }
  for (let i = 0; i + 2 < (indices?.count ?? position.count); i += 3) {
    if (kind.getX(vertex(i)) > 0.5) continue;
    load(a, i);
    load(ab, i + 1).sub(a);
    load(ac, i + 2).sub(a);
    const n = Math.max(1, Math.ceil(0.68 * Math.max(ab.length(), ac.length(), ab.distanceTo(ac))));
    // Sample the start and interior of each oriented face. Shared
    // vertices and edges also belong to the neighbouring face.
    for (let u = 0; u < n; u++)
      for (let v = 0; v < n - u; v++) {
        mark(
          a.x + (ab.x * u + ac.x * v) / n,
          a.y + (ab.y * u + ac.y * v) / n,
          a.z + (ab.z * u + ac.z * v) / n,
        );
      }
  }
  // Carry the falloff a few voxels into thick muscle. Values are
  // shading weights, never used as physical wall thickness.
  for (let i = 0; i < values.length; i++) if (values[i] !== 255) values[i] = 8 * Math.sqrt(values[i]);
  for (let i = slice + size + 1; i < values.length; i++) {
    values[i] = Math.min(values[i], 64 + Math.min(values[i - 1], values[i - size], values[i - slice]));
  }
  for (let i = values.length - slice - size - 2; i >= 0; i--) {
    values[i] = Math.min(values[i], 64 + Math.min(values[i + 1], values[i + size], values[i + slice]));
  }
  const tex = new T.Data3DTexture(values, size, size, size);
  tex.format = T.RedFormat;
  tex.minFilter = tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export const sampleGrain = `
 uniform highp sampler3D cutGrain;
 float fromSurface(vec3 p){
   return texture(cutGrain,(p/${pitch}+vec3(${origin
     .toArray()
     .map((x) => x + 0.5)
     .join(",")}))/${size}.).r;
 }
`;
