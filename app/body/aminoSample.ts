import * as T from "three";
import { strut, sphereAt, combined } from "./starch";
import { v3, smooth, sin } from "./tissue";
import states from "./pept1.json" with { type: "json" };

// Keep the same Ala-Phe geometry from the PepT1 pocket to the lining.
// After hydrolysis the two residue shapes identify the products. These
// enlarged tracers leave the added water and terminal chemistry implicit.
export const residues = states.pair.map((r) => r.map((p) => v3().fromArray(p).multiplyScalar(0.01)));
export function residue(i: number) {
  const row = residues[i],
    pieces: T.BufferGeometry[] = row.map((p, j) => sphereAt(p, j === 1 ? 0.086 : 0.066));
  for (let j = 1; j < row.length; j++) {
    const from = j === 4 ? 1 : j - 1;
    pieces.push(strut(row[from], row[j], 0.042));
  }
  if (i === 1) pieces.push(strut(row[10], row[5], 0.042));
  return combined(pieces);
}

// Face the ring toward the section, then let it tumble slightly.
const [a, b, c] = residues[1].slice(5);
const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
if (normal.z < 0) normal.negate();
const face = new T.Quaternion().setFromUnitVectors(normal, v3(0, 0, 1));
const offsetPhe = v3(-0.12, 0.086, -0.05);
// One larger sample keeps its six-membered ring as it moves into
// a blood window. Other shapes in the plasma show a mixed pool.
export function freeSample() {
  const scale = 3.65;
  const g = residue(1)
    .translate(...offsetPhe.toArray())
    .applyQuaternion(face)
    .scale(scale, scale, scale);
  const center = residues[1]
    .slice(5)
    .reduce((sum, p) => sum.add(p), v3())
    .multiplyScalar(1 / 6);
  g.userData.ringCenter = center.add(offsetPhe).applyQuaternion(face).multiplyScalar(scale).toArray();
  return g;
}

export function traceSurface(paint: T.MeshStandardMaterial) {
  // A soft edge helps preserve the tiny ring and the link against
  // the warm water and the folds on the opposite wall.
  paint.customProgramCacheKey = () => "meal-peptide";
  paint.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
       float edge=abs(dot(normalize(vViewPosition),normal));
       outgoingLight*=.044+.956*smoothstep(.08,.713,edge);
       #include <opaque_fragment>`,
    );
  };
}
type MakeSample = (
  geometry: T.BufferGeometry,
  color: number,
  intensity: number,
) => T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
export function aminoSample(make: MakeSample) {
  const small = make(residue(0), 0xffe783, 0.4);
  const ring = make(residue(1), 0xff706d, 0.38);
  const link = make(strut(residues[0][2], residues[1][0], 0.061), 0xf82227, 0.58);
  const parts = [small, ring, link];
  for (const [i, m] of parts.entries()) {
    m.userData.amino = ["alanine", "phenylalanine", "bond"][i];
    traceSurface(m.material);
    m.visible = false;
  }

  const rotation = new T.Quaternion(),
    tilt = new T.Euler(),
    offset = v3();
  function draw(t: number, at: T.Vector3, radius: number, opacity = 1) {
    const split = smooth(0.293, 0.362, t),
      fade = smooth(0.349, 0.415, t);
    // The camera follows the larger product. Alanine leaves the sampled
    // path after cleavage and fades as it joins other material in the cell.
    const scale = radius / (0.51 - 0.148 * split);
    rotation.setFromEuler(tilt.set(0.18 * sin(16 * t), 0.22 * sin(13 * t), 0.19 + 1.36 * t)).multiply(face);
    offset
      .copy(offsetPhe)
      .multiplyScalar(split * scale)
      .applyQuaternion(rotation)
      .add(at);
    for (const m of parts) {
      m.visible = radius > 1e-6 && (m !== link || split === 0) && (m !== small || fade < 1);
      if (!m.visible) continue;
      m.scale.setScalar(scale);
      m.position.copy(offset);
      m.quaternion.copy(rotation);
      m.material.opacity = opacity * (m === small ? 1 - fade : 1);
    }
    if (small.visible)
      small.position.add(
        offset
          .set(-0.21, 0.24, 0.09)
          .multiplyScalar(split * scale)
          .applyQuaternion(rotation),
      );
    ring.material.emissiveIntensity = 0.44 + 0.54 * smooth(0.212, 0.341, t) - 0.32 * smooth(0.52, 0.68, t);
  }
  return { parts, draw };
}
