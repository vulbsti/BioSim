import * as T from "three";
import { morselShape } from "./outletFragments";
import { noise, sin, cos, smooth, pi, v3, type diorama } from "./tissue";

type Surface = (lag: number, bank: number, out: T.Vector3) => void;

// One illustrative fragment, well downstream of the outlet. The surface
// carrying it and all detached material is the one used for this bend.
// Distances, softening and spread are display choices, independent of the
// separately accounted mass and chemistry. A pause, seek or reversal
// reconstructs the same moving rim without resampling any particles.
export function softFlake(scene: ReturnType<typeof diorama>) {
  const { g, paint, age } = morselShape(false);
  const flake = scene.add("flake", new T.Mesh(g, paint));
  const patchCount = 9,
    perPatch = 13;
  const small = morselShape(false, 3);
  small.age.value = 0.65;
  small.paint.emissive.setHex(0x834611);
  const pieces = scene.add("flake", new T.InstancedMesh(small.g, small.paint, patchCount * perPatch));
  const tint = new T.Color(),
    buff = new T.Color(0xffb451);
  for (let i = 0; i < pieces.count; i++)
    pieces.setColorAt(i, tint.setHex(0xfff7dc).lerp(buff, 0.13 + 0.72 * noise(127 + i)));
  const positions = g.getAttribute("position") as T.BufferAttribute;
  const rest = new Float32Array(positions.array),
    peels = new Float32Array(positions.count),
    weak = new Float32Array(positions.count);
  const rim = Array.from({ length: patchCount }, (_, i) => {
    const t = (2 * pi * i) / patchCount;
    return {
      x: cos(t),
      z: sin(t),
      at: 0.095 + 0.076 * ((i * 5) % patchCount),
      anchor: 0,
      projection: -Infinity,
    };
  });
  for (let j = 0; j < positions.count; j++) {
    const x = positions.getX(j),
      y = positions.getY(j),
      z = positions.getZ(j);
    let best = 0,
      schedule = 1;
    for (const r of rim) {
      const h = r.x * x + r.z * z;
      if (h > r.projection) {
        r.projection = h;
        r.anchor = j;
      }
      if (h > best) {
        best = h;
        schedule = r.at;
      }
    }
    peels[j] = schedule + 0.035 * sin(11 * x + 6 * z) * cos(13 * y + 7 * z);
    weak[j] = smooth(0.34, 1.04, best) * (0.31 + 0.064 * cos(16 * y + 7 * x) * sin(13 * z - 5 * x));
  }
  let previous = -1;
  const landing = v3(),
    contact = v3(),
    grain = new T.Object3D();
  function wash(p: number, size: number, bank: number, surface: Surface) {
    if (previous !== p) {
      previous = p;
      const soaked = smooth(0.08, 0.94, p);
      age.value = 0.19 + 0.68 * soaked;
      paint.emissive.setHex(0xc59849).multiplyScalar(1 - 0.63 * soaked);
      for (let j = 0; j < positions.count; j++) {
        const start = peels[j];
        const k = 1 - 0.084 * soaked - weak[j] * smooth(start, start + 0.225, p);
        positions.setXYZ(j, rest[j * 3] * k, rest[j * 3 + 1] * (1 - 0.18 * soaked), rest[j * 3 + 2] * k);
      }
      positions.needsUpdate = true;
      g.boundingSphere = null;
      g.computeVertexNormals();
    }
    flake.updateMatrix();
    let n = 0;
    for (const [i, r] of rim.entries()) {
      const elapsed = p - r.at;
      if (elapsed <= 0 || elapsed > 0.51) continue;
      contact.fromBufferAttribute(positions, r.anchor).applyMatrix4(flake.matrix);
      const travel = smooth(0.032, 0.386, elapsed);
      const side = i % 3 === 0 ? 0.72 - 0.36 * noise(i) : -0.33 - 0.5 * noise(41 + i);
      surface((0.74 - 1.4 * noise(i + 28)) * 10 * travel, bank + travel * (side - bank), landing);
      for (let j = 0; j < perPatch; j++) {
        const id = i * perPatch + j;
        const t = elapsed - 0.027 * noise(id + 32);
        if (t <= 0) continue;
        const depart = smooth(0.028, 0.19, t);
        const spread = smooth(0.065, 0.44, t);
        const radius =
          size *
          (j === 0 ? 0.22 : 0.07 + 0.086 * noise(id + 6)) *
          smooth(0, 0.061, t) *
          (1 - smooth(0.19, 0.47, t));
        if (radius < 0.006) continue;
        grain.position.copy(contact).lerp(landing, depart);
        const w = (0.17 + 0.29 * depart + 0.93 * spread) * size;
        grain.position.x += w * (noise(id + 441) - 0.5);
        grain.position.y += w * (noise(id + 241) - 0.5);
        grain.position.z += w * (noise(id + 111) - 0.5) + 0.17 * depart;
        grain.rotation.set(id * 0.13 - t * 6.2, t * 8.2 + i, t * 13.8 + j * 2.4);
        grain.scale.set(radius * 1.16, radius * 0.86, radius);
        grain.updateMatrix();
        pieces.setMatrixAt(n++, grain.matrix);
      }
    }
    pieces.count = n;
    pieces.visible = n > 0;
    pieces.boundingSphere = null;
    if (n) pieces.instanceMatrix.needsUpdate = true;
  }
  return { flake, wash, pieces };
}
