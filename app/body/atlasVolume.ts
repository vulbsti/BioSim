import * as T from "three";
import { refine } from "../pulse/refine";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// A region on a smoothed surface retains a link to one or more original
// atlas volumes. Preserve their positions and the organ's surface shader.
export function atlasVolume(structures: Map<string, T.BufferGeometry>, ids: string[], kind: number) {
  const source = ids?.map((id) => structures.get(id));
  if (!source?.length || source.some((g) => !g)) return;
  const pieces = source.map((g) => refine(g!, 1));
  const block = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  const n = block.getAttribute("position").count;
  block.setAttribute("kind", new T.BufferAttribute(new Uint8Array(n).fill(kind), 1));
  for (const name of ["contact", "fat", "lobe"])
    block.setAttribute(name, new T.BufferAttribute(new Float32Array(n), 1));
  block.computeBoundingSphere();
  return block;
}
