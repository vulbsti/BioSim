import * as T from "three";
import { unzlibSync } from "three/examples/jsm/libs/fflate.module.js";
import { refine } from "../pulse/refine";
// Delta-coded positions in hundredths of a millimetre followed by
// triangle indices, with low/high bytes compressed in separate planes.
export function packedSurface(encoded: string, levels = 1) {
  const raw = unzlibSync(Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0)));
  const n = raw[0] + 256 * raw[1],
    length = (raw.length - 2) / 2;
  const values = new Int16Array(length);
  for (let i = 0, acc = 0; i < length; i++) {
    acc = (acc + raw[2 + i] + 256 * raw[2 + length + i]) & 65535;
    values[i] = acc;
  }
  const p = new T.BufferAttribute(new Float32Array(n * 3), 3);
  for (let i = 0; i < n; i++) p.setXYZ(i, values[i] / 100, values[n + i] / 100, values[n * 2 + i] / 100);
  const g = new T.BufferGeometry();
  g.setAttribute("position", p);
  g.setIndex(new T.BufferAttribute(Uint16Array.from(values.subarray(n * 3)), 1));
  if (!levels) {
    g.computeVertexNormals();
    return g;
  }
  const result = refine(g, levels);
  g.dispose();
  return result;
}
