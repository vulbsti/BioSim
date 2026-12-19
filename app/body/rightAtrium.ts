import { relief, lateralSites } from "./atrialMuscle";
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
  const tone = new T.BufferAttribute(new Float32Array(p.count * 4), 4);
  const fades = lateralSites.map(() => new Float32Array(p.count));
  const wall = new T.Color(0xb34b41),
    vein = new T.Color(0x712039),
    rim = new T.Color(0xe38368);
  const col = new T.Color(),
    strand = new T.Color(0xe6846c),
    shade = new T.Color(0x752529);
  const thicker = p.clone(),
    normal = g.attributes.normal;
  const pos = v3(),
    axis = v3();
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
    axis.fromBufferAttribute(normal, i);
    const fold = relief(x, y, z, axis.x);
    const height = 2.28 * fold.crest + 1.58 * fold.fan;
    pos.set(x, y, z).addScaledVector(axis, -height);
    p.setXYZ(i, pos.x, pos.y, pos.z);
    pos.addScaledVector(axis, -0.37 * height);
    thicker.setXYZ(i, pos.x, pos.y, pos.z);
    if (height > 0.27) region[i] = fold.crest > fold.fan ? 3 : 4;
    col.lerp(shade, 0.46 * smooth(0.04, 0.29, height)).lerp(strand, 0.75 * smooth(0.24, 1.98, height));
    tone.setXYZW(i, col.r, col.g, col.b, 1);
    fades[0][i] = smooth(0.045, 0.54, fold.crest);
    fades[1][i] = smooth(0.045, 0.46, fold.fan);
  }
  g.setAttribute("color", tone);
  g.computeVertexNormals();
  g.morphAttributes.position = [thicker];
  const mesh = lumen(g, region, 5);
  mesh.name = "Atrial lining";
  // An anchor stays on the same triangle as the relief moves. Centroids
  // avoid picking either adjacent face at an edge.
  const pins = lateralSites.map(({ point }, i) => {
    const group = g.groups[i + 3],
      idx = g.index!;
    let best = Infinity,
      face = group.start;
    const q = v3(),
      tmp = v3();
    function center(j: number) {
      q.set(0, 0, 0);
      for (let k = 0; k < 3; k++) q.add(mesh.getVertexPosition(idx.getX(j + k), tmp));
      return q.multiplyScalar(1 / 3);
    }
    for (let j = group.start; j < group.start + group.count; j += 3) {
      const d = center(j).distanceToSquared(point);
      if (d < best) {
        best = d;
        face = j;
      }
    }
    return () => center(face).clone();
  });
  let last = -1;
  return Object.assign(mesh, {
    pins,
    selectMuscle(id: string) {
      const selected = lateralSites.findIndex((s) => s.id === id);
      if (selected !== last) {
        const strength = fades[selected];
        for (let i = 0; i < p.count; i++)
          tone.setW(i, strength?.[i] === undefined ? 1 : 0.26 + 0.74 * strength[i]);
        tone.needsUpdate = true;
        last = selected;
      }
      return selected >= 0;
    },
  });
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
