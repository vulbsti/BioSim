import * as T from "three";
import { smooth, tissue } from "./tissue";
import { disc } from "./cells";

// Preserve a continuous wall with shared normals while allowing the
// user to isolate branches and select a region of the lining.
export function lumen(g: T.BufferGeometry, region: Uint8Array, count: number) {
  const segments: number[][] = Array.from({ length: count }, () => []);
  const idx = g.index!.array;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i],
      b = idx[i + 1],
      c = idx[i + 2];
    segments[region[b] === region[c] ? region[b] : region[a]].push(a, b, c);
  }
  let start = 0;
  g.clearGroups();
  for (const [j, indices] of segments.entries()) {
    g.addGroup(start, indices.length, j);
    start += indices.length;
  }
  g.setIndex(segments.flat());
  const paints = segments.map(() => {
    const m = tissue(0xffffff, "muscle", 0.31, 1.55, 0.077);
    m.side = T.BackSide;
    return m;
  });
  return new T.Mesh(g, paints);
}

export function enlargedCells() {
  const discShape = disc(26);
  const cells = discShape.attributes.position;
  const stain = new T.BufferAttribute(new Float32Array(cells.count * 3), 3);
  for (let j = 0; j < cells.count; j++) {
    const depth = smooth(0.1, 0.76, Math.hypot(cells.getX(j), cells.getZ(j)));
    stain.setXYZ(j, 0.52 + 0.48 * depth, 0.4 + 0.6 * depth, 0.63 + 0.37 * depth);
  }
  discShape.setAttribute("color", stain);
  return discShape;
}
