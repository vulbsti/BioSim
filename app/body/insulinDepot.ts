import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { InteriorScene } from "./tissue";
import { v3, diorama, tissue, sin, cos, pi, smooth } from "./tissue";
import { ribbon } from "./hemoglobin";
import { depotTissue, vesselAt } from "./depotTissue";
import trace from "./depotTrace.json" with { type: "json" };

// One measured dimer, repeated at the three assembly rotations of
// PDB 1MSO. Keep the two peptide chains of each molecule separate.
// Coordinates in the asset are tenths of an Å. The common enlargement
// lets the visitor recognize the fold at a very different scale.
const scale = 0.149;
function molecule(half: number) {
  const pieces = trace.slice(half * 2, half * 2 + 2).map((c) =>
    ribbon(
      c.trace.map(([x, y, z]) => v3(0.1 * x, 0.1 * y, 0.1 * z)),
      c.helices,
      5,
      9,
      1.59,
    ),
  );
  const g = mergeGeometries(pieces);
  for (const p of pieces) p.dispose();
  g.scale(scale, scale, scale);
  g.computeBoundingBox();
  const center = g.boundingBox!.getCenter(v3());
  g.translate(-center.x, -center.y, -center.z);
  return { g, center };
}
const axis = v3(0, 0, 1),
  tilt = v3(1, 0, 0),
  turn = v3(0, 1, 0);
const wall = vesselAt(0).top;
// Normalized event time. The near-wall part of this illustrative
// path changes compartment without specifying a molecular pore.
export function tracerAt(t: number) {
  const transit = smooth(0.465, 0.79, t);
  const approach = smooth(0.465, 0.656, t);
  const flow = smooth(0.73, 0.81, t);
  const x =
    0.35 * (1 - approach) +
    0.62 * sin(26 * t) * (1 - transit) +
    0.18 * cos(46 * t) * (1 - transit) +
    46.8 * (t < 0.73 ? 0 : t >= 0.81 ? t - 0.77 : (t - 0.73) ** 2 / 0.16);
  const y =
    wall +
    4.63 * (1 - approach) +
    0.45 * (1 - approach) * sin(45 * t) +
    1.41 * (1 - smooth(0.616, 0.7, t)) -
    2.96 * smooth(0.7, 0.81, t) +
    (vesselAt(x).y - vesselAt(0).y) * flow;
  return v3(x, y, 2.46 - 2.84 * smooth(0.532, 0.81, t) + 0.163 * sin(27 * t));
}
export function depotScene(): InteriorScene {
  const s = diorama(0.19),
    blood = depotTissue(s);
  const units = [molecule(0), molecule(1)];
  const follow = v3();
  const copies = Array.from({ length: 6 }, (_, i) => {
    const { g, center } = units[i % 2];
    const mat = tissue(
      [0x96ffe7, 0x14caba, 0x3be6bc, 0x148e94, 0x139692, 0x53ebd1][i],
      "fluid",
      0.27,
      1.46,
      0.024,
    );
    mat.emissive.setHex(i === 0 ? 0x63ffe6 : 0x079f9b);
    mat.emissiveIntensity = i === 0 ? 0.56 : 0.17;
    const mesh = s.add("insulin", new T.Mesh(g, mat));
    const pair = Math.floor(i / 2);
    const outward = v3(0, -1, 0).applyAxisAngle(axis, (pair * 2 * pi) / 3);
    return { mesh, center, pair, outward };
  });
  const pose = new T.Quaternion(),
    rotation = new T.Quaternion(),
    separate = v3();
  const spread = [
    v3(0, 0, 0),
    v3(-4.18, 0.67, 0.66),
    v3(1.1, -2.94, 0.1),
    v3(-0.57, 2.1, 0.17),
    v3(0.22, 2.55, 0.5),
    v3(-1, -2.4, 1.08),
  ];
  return {
    ...s,
    follow,
    update(_f, _seconds, _breath, target, _opening, t = 0.06) {
      const pairs = smooth(0.118, 0.309, t),
        drift = smooth(0.23, 0.99, t);
      const release = smooth(0.313, 0.451, t);
      blood(t);
      const motion = tracerAt(t);
      copies.forEach(({ mesh, center, pair, outward }, i) => {
        const apart = i <= 1 ? release : smooth(0.39 + 0.024 * i, 0.68 + i * 0.031, t);
        pose.setFromAxisAngle(axis, pi + (2 * pi * pair) / 3 - 0.18 + 0.22 * sin(6 * t));
        pose.premultiply(rotation.setFromAxisAngle(tilt, 0.23 + 0.29 * sin(5 * t)));
        pose.premultiply(rotation.setFromAxisAngle(turn, 0.18 * cos(11 * t)));
        mesh.position
          .copy(center)
          .applyQuaternion(pose)
          .addScaledVector(outward, 3.04 * pairs + 1.47 * drift);
        mesh.position.x += 0.26 * cos(13 * t) + 0.34 * drift * sin(19 * t + pair + apart * (i - pair));
        mesh.position.y += 8.13 + 0.17 * sin(t * 18) + 0.53 * drift * cos(15 * t + pair + apart * (i - pair));
        mesh.position.z += 1.89 + 0.22 * cos(14 * t);
        if (i === 0) {
          mesh.position.lerp(motion, release);
          follow.copy(mesh.position);
        } else {
          separate.copy(spread[i]).multiplyScalar(apart);
          mesh.position.add(separate);
        }
        mesh.quaternion.copy(pose);
        mesh.rotateY(apart * (1.17 + 5.32 * (t - 0.32)));
        mesh.rotateX(apart * 0.84 * sin(13 * t + i));
        mesh.rotateZ(apart * (0.77 * cos(17 * t - i) + i * 0.41));
      });
      s.focus(target);
    },
  };
}
