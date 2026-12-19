import * as T from "three";
import shell from "./rightAtriumShell.json";
import { packedSurface } from "./packedSurface";
import { lumen } from "./bloodSpace";
import { smooth, v3 } from "./tissue";

// The smooth venous sinus narrows above and below. Keep this one blood
// space when an individual inlet is picked and the other tissues recede.
export function rightLining() {
  const g = packedSurface(shell.atrium, 1);
  const p = g.attributes.position,
    region = new Uint8Array(p.count);
  const tone = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const wall = new T.Color(0xb34b41),
    vein = new T.Color(0x712039),
    rim = new T.Color(0xe38368);
  const col = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const along = Math.max(y - 6, -47 - y);
    const near = 1 - smooth(12, 19, Math.hypot(x + 35.35, z + 7));
    const base = near * smooth(-10, 5, along);
    region[i] = base > 0.18 ? (y > -20 ? 1 : 2) : 0;
    const fibers = Math.cos(0.54 * y + 0.43 * x + Math.sin(0.79 * z) * 2 + Math.cos(0.37 * y));
    col
      .copy(wall)
      .lerp(vein, base)
      .lerp(rim, 0.73 * near * (1 - smooth(0, 7, Math.abs(along + 3))))
      .multiplyScalar((0.94 + 0.06 * fibers) * (1 - 0.69 * smooth(8, 35, along)));
    tone.setXYZ(i, col.r, col.g, col.b);
  }
  g.setAttribute("color", tone);
  const mesh = lumen(g, region, 3);
  mesh.name = "Atrial lining";
  return mesh;
}

export function venousPath(upper: boolean) {
  // Representative paths through the chamber toward the vestibule. Both
  // respond to the same combined venous return. No measured flow split.
  return new T.CatmullRomCurve3(
    upper
      ? [
          v3(-35, 42, -6),
          v3(-35, 21, -7),
          v3(-35, 5, -7),
          v3(-34, -12, -8),
          v3(-33, -24, -6),
          v3(-32, -29, -1),
        ]
      : [
          v3(-35, -88, -7),
          v3(-35, -68, -7),
          v3(-35, -48, -8),
          v3(-36, -35, -10),
          v3(-34, -28, -5),
          v3(-32, -29, -1),
        ],
  );
}
