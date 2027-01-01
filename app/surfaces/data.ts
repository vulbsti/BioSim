import * as T from "three";

export const surfaces = [
  "heart",
  "brain",
  "liver",
  "kidneys",
  "pancreas",
  "stomach",
  "bladder",
  "gut",
] as const;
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
async function asset(name: Surface | "layers", signal: AbortSignal) {
  // Heart triangle labels are bundled with the app. Keep the new index
  // order separate from cached copies of the earlier, capped mesh.
  const revision = name === "heart" ? "?v=3" : "";
  const r = await fetch("/models/surfaces/" + name + ".bin.gz" + revision, { signal });
  if (!r.ok) throw new Error("Missing surface");
  const buffer = await r.arrayBuffer();
  const signature = new Uint8Array(buffer);
  if (signature[0] !== 31 || signature[1] !== 139) return buffer;
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

export function decodeLayers(buffer: ArrayBuffer) {
  const view = new DataView(buffer),
    layers = new Map<string, Uint8Array>();
  if (view.byteLength < 4 || view.getUint32(0) !== 0x414f3031) throw Error("Invalid shading data");
  const decoder = new TextDecoder();
  for (let pos = 4; pos < view.byteLength;) {
    const len = view.getUint8(pos),
      count = view.getUint32(pos + 1, true);
    pos += 5;
    if (!len || !count || pos + len + count > buffer.byteLength) throw Error("Invalid shading range");
    const id = decoder.decode(new Uint8Array(buffer, pos, len));
    if (layers.has(id)) throw Error("Duplicate shading ID");
    pos += len;
    layers.set(id, new Uint8Array(buffer, pos, count));
    pos += count;
  }
  return layers;
}

export async function loadLayers(signal: AbortSignal) {
  try {
    return decodeLayers(await asset("layers", signal));
  } catch (error) {
    if (!signal.aborted) console.warn("Using unshaded source layers", error);
    return new Map<string, Uint8Array>();
  }
}

export async function loadSurface(name: Surface, signal: AbortSignal) {
  try {
    return decodeSurface(await asset(name, signal));
  } catch (error) {
    if (!signal.aborted) console.warn("Using the original " + name + " atlas surface", error);
    return null;
  }
}
