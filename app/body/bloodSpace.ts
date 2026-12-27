import * as T from "three";
import { smooth, tissue } from "./tissue";
import { oxygenShades, type OxygenSides } from "../pulse/chamberContents";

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

// The same curved disc is seen on the heart ride and in the two
// following arteries. Use more samples for the single enlarged cell.
export function closeDisc(rows = 40, around = 48) {
  const profile = Array.from({ length: rows + 1 }, (_, i) => {
    const t = (i * Math.PI) / rows,
      r = Math.sin(t),
      r2 = r * r;
    return new T.Vector2(r, Math.cos(t) * (0.105 + 0.8 * r2 - 0.28 * r2 * r2));
  });
  const g = new T.LatheGeometry(profile, around);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i),
      y = a.getY(i);
    a.setXYZ(
      i,
      x * 1.04,
      y + 0.076 * (x * x - z * z) + 0.018 * Math.sin(4 * x + 1.5 * z),
      z * (0.95 + 0.055 * x),
    );
  }
  g.computeVertexNormals();
  // Match the normals across the duplicated seam of the lathe.
  const n = g.attributes.normal,
    v = new T.Vector3(),
    w = new T.Vector3();
  for (let j = 0; j <= rows; j++) {
    const other = around * (rows + 1) + j;
    v.fromBufferAttribute(n, j).add(w.fromBufferAttribute(n, other)).normalize();
    n.setXYZ(j, v.x, v.y, v.z);
    n.setXYZ(other, v.x, v.y, v.z);
  }
  return g;
}
export function enlargedCells() {
  const discShape = closeDisc(16, 24);
  const cells = discShape.attributes.position;
  const stain = new T.BufferAttribute(new Float32Array(cells.count * 3), 3);
  for (let j = 0; j < cells.count; j++) {
    const depth = smooth(0.1, 0.76, Math.hypot(cells.getX(j), cells.getZ(j)));
    stain.setXYZ(j, 0.52 + 0.48 * depth, 0.4 + 0.6 * depth, 0.63 + 0.37 * depth);
  }
  discShape.setAttribute("color", stain);
  return discShape;
}

const dimBlood = new T.Color(0xa81230),
  brightBlood = new T.Color(0xf53c29);
export function vesselCells() {
  const paint = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.34 });
  const shades = new T.Vector2();
  function stain(f: OxygenSides, side: "left" | "right") {
    oxygenShades(shades, f);
    const value = side === "left" ? shades.y : shades.x;
    paint.color.copy(dimBlood).lerp(brightBlood, value);
    paint.emissive.copy(paint.color).multiplyScalar(0.094);
  }
  return { paint, stain };
}
