import * as T from "three";
import { archLength, station } from "./archPath";
import { outflowAt } from "./arterialCycle";

// Light on the fitted wall follows two cumulative volumes. Only
// the descending extension carries the continuation outside the crop.
export const archLight = `
  vec3 pulseLight(float along,vec4 current){
    vec2 moving=pow(.5+.5*cos(6.283185*(2.*along-current.xy)),vec2(2.));
    float pulse=mix(current.z*(.17+.83*moving.x),current.w*(.17+.83*moving.y),smoothstep(.32,.57,along));
    return vec3(.42,.295,.106)*pulse;
  }
`;

// Both surfaces of the thick wall must travel in the same direction.
// Bind each to the centreline used inside the arch. Fade out at the cut
// edges and where a branch leaves the wall. The shared stretch is an
// illustration of the systemic reservoir, never an inferred diameter.
export function chestArch(m: T.Mesh<T.BufferGeometry, T.ShaderMaterial>) {
  const frames = Array.from({ length: 81 }, (_, i) => station((i * archLength) / 80));
  const g = m.geometry,
    p = g.getAttribute("position") as T.BufferAttribute;
  const base = new Float32Array(p.array),
    delta = new Float32Array(base.length);
  const along = new Float32Array(p.count),
    v = new T.Vector3(),
    radial = new T.Vector3();
  const origin = new T.Vector3(20, 1332, 22);
  const smooth = T.MathUtils.smoothstep;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).sub(origin);
    let f = frames[0],
      best = Infinity;
    for (const candidate of frames) {
      const d = v.distanceToSquared(candidate.c);
      if (d < best) {
        f = candidate;
        best = d;
      }
    }
    radial.copy(v).sub(f.c);
    radial.addScaledVector(f.direction, -radial.dot(f.direction));
    const w = smooth(v.y, -78, -57) * (1 - smooth(v.y, 58, 71)) * (1 - smooth(radial.length(), 13, 19));
    radial.setLength(f.spread * w).toArray(delta, i * 3);
    along[i] = f.s / archLength + 0.002 * Math.max(0, -50 - v.y);
  }
  g.setAttribute("archStation", new T.BufferAttribute(along, 1));
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 3;
  const progress = new T.Vector4();
  m.material.defines.ARCH_OUTER = 1;
  m.material.uniforms.archOutflow = { value: progress };
  let last = -1;
  return ({ stretch, valve, beds }: ReturnType<typeof outflowAt>) => {
    progress.set(
      valve.progress,
      beds.progress,
      Math.min(1, Math.max(0, valve.flux) / 160),
      Math.min(1, Math.max(0, beds.flux) / 95),
    );
    if (stretch === last) return progress;
    last = stretch;
    for (let i = 0; i < base.length; i++) p.array[i] = base[i] + stretch * delta[i];
    p.needsUpdate = true;
    return progress;
  };
}
