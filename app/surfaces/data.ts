import * as T from "three";

export const surfaces = ["heart", "brain", "liver"] as const;
export type Surface = (typeof surfaces)[number];

// BSF1 stores first-use vertices in atlas space at 20 µm quantization.
// Delta arithmetic wraps modulo 65536. This precision is for encoding,
// not a statement about anatomical accuracy.
export function decodeSurface(buffer: ArrayBuffer) {
  if (buffer.byteLength < 12) throw new Error("Invalid display surface");
  const view = new DataView(buffer);
  const count = view.getUint32(4, true),
    length = view.getUint32(8, true);
  if (
    view.getUint32(0, false) !== 0x42534631 ||
    !count ||
    count > 65535 ||
    !length ||
    length % 3 ||
    buffer.byteLength !== 12 + count * 9 + length * 2
  )
    throw new Error("Invalid display surface");
  const pos = new Float32Array(count * 3),
    indices = new Uint16Array(length);
  let offset = 12;
  for (let axis = 0; axis < 3; axis++) {
    let value = 0;
    for (let i = 0; i < count; i++, offset += 2) {
      value = ((value + view.getUint16(offset, true)) << 16) >> 16;
      pos[i * 3 + axis] = value / 50 + (axis === 1 ? 1200 : 0);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  for (const key of ["kind", "contact", "fat"]) {
    g.setAttribute(key, new T.BufferAttribute(new Uint8Array(buffer, offset, count), 1, key !== "kind"));
    offset += count;
  }
  let last = 0;
  for (let i = 0; i < length; i++, offset += 2) {
    last = (last + view.getUint16(offset, true)) & 65535;
    if (last >= count) throw new Error("Invalid surface index");
    indices[i] = last;
  }
  g.setIndex(new T.BufferAttribute(indices, 1));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
export async function loadSurface(name: Surface, signal: AbortSignal) {
  try {
    const r = await fetch("/models/surfaces/" + name + ".bin.gz", { signal });
    if (!r.ok) throw new Error("Missing surface");
    const buffer = await r.arrayBuffer();
    const signature = new Uint8Array(buffer);
    const zipped = signature[0] === 31 && signature[1] === 139;
    return decodeSurface(
      zipped
        ? await new Response(
            new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip")),
          ).arrayBuffer()
        : buffer,
    );
  } catch (error) {
    if (!signal.aborted) console.warn("Using the original " + name + " atlas surface", error);
    return null;
  }
}
