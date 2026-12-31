import * as T from "three";
import { spot, type Section } from "./cells";
import { noise, smooth, sin, cos, pi, v3 } from "./tissue";
import type { Inside, Surface } from "./clearance";

// Cell sites for both the epithelium shader and its tufts. A selected
// cell keeps its roots when the passage is opened or narrowed.
export const columns = 67,
  rows = 76;
const fract = (x: number) => x - Math.floor(x);
export function brushSite(i: number, j: number) {
  const x = fract(i * 0.1031),
    y = fract(j * 0.103),
    z = fract(i * 0.0973);
  const d = x * (y + 33.33) + y * (x + 33.33) + z * (z + 33.33);
  const dx = fract((x + y + 2 * d) * (z + d)),
    dy = fract((x + z + 2 * d) * (y + d));
  return { u: (i + 0.18 + 0.64 * dx) / columns, theta: 2 * pi * ((j + 0.18 + 0.64 * dy) / rows - 0.5) };
}
export const tufts = Array.from({ length: (columns - 3) * rows }, (_, i) => {
  const site = brushSite(1 + Math.floor(i / rows), i % rows);
  return {
    ...site,
    column: 1 + Math.floor(i / rows),
    bias: noise(i + 15),
    rank: noise(i + 307),
    length: 1.98 + 0.29 * noise(i * 7),
  };
})
  .filter((s) => s.rank < 0.35 && s.u < 0.966)
  .sort((a, b) => a.rank - b.rank);

// A tall effective stroke toward the throat, then a low folded return.
// The centreline has a constant length. Only the bend travels along it.
export function sweep(t: number) {
  const p = t - Math.floor(t);
  const pull = smooth(0, 0.37, p),
    reset = smooth(0.37, 1, p);
  return { tilt: 0.94 - 1.98 * (pull - reset), height: 1 - 0.46 * sin(pi * reset) };
}
export const segments = 6;
export function tangents(time: number, angles: Float32Array) {
  const { tilt, height } = sweep(time);
  const folded = (1 - height) / 0.46;
  for (let i = 0; i < segments; i++) {
    const t = (i + 0.5) / segments;
    const flex = 1.53 * cos(pi * t) * folded + 0.81 * (t - 0.5) * (1 - folded);
    angles[i] = Math.max(-1.415, Math.min(1.415, 0.68 * tilt + flex));
  }
}
export type Tuft = (typeof tufts)[number];
export function strokeAt(site: Tuft, phase: number) {
  const local = phase * 5 - site.u * 10 + site.theta * 0.52 + 0.073 * site.bias;
  return local - Math.floor(local);
}
const distant = 16;
export const perCell = 64;
const roots = Array.from({ length: perCell }, (_, i) => {
  const a = i * 2.4 + 0.35 * noise(11 * i),
    d = Math.sqrt(i < distant ? (i + 0.4) / distant : (i - distant + 0.5) / (perCell - distant));
  return {
    du: 0.0046 * d * cos(a),
    da: 0.028 * d * sin(a),
    length: 0.9 + 0.18 * noise(31 * i),
    tilt: 0.32 * (noise(19 * i) - 0.5),
    span: 0.78 + 0.36 * noise(8 * i),
    splay: 0.24 * d * sin(a),
  };
});

const atDistance = roots.slice(0, distant);
// The cut exposes the roots nearest the viewer. Reuse each visible
// hair's attachment instead of drawing a separate row of evenly spaced pegs.
export const edgeRoots = roots.filter((h) => h.da < -0.012);
export const sectionInset = 0.024;

// The tube view can use short straight spans. At cell scale give the
// ends of adjoining spans the same tangent, cross-section and radius.
// The CPU centreline continues to drive cell picking and replay.
function roundShaft(g: T.CylinderGeometry, mat: T.MeshStandardMaterial, count: number) {
  const joints = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  joints.setUsage(T.DynamicDrawUsage);
  g.setAttribute("joint", joints);
  mat.customProgramCacheKey = () => "cilium-section";
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      `
      // Start and end turns in the beating plane, lateral splay
      // and the ratio of tip radius to root radius for this span.
      attribute vec4 joint;
      vec3 tangentAt(float a, float s, float z){
        return vec3(-s*sin(a),z*z+s*s*cos(a),s*z*(1.-cos(a)));
      }
      ` +
      shader.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `
        #include <beginnormal_vertex>
        float u=position.y+.5, z=joint.z, s=sqrt(1.-z*z);
        float r=length(instanceMatrix[0].xyz);
        float h=length(instanceMatrix[1].xyz);
        // Undo the small overlap reserved for the straight pick spans.
        float actual=h-.85*r;
        vec3 from=tangentAt(joint.x,s,z), to=tangentAt(joint.y,s,z);
        vec3 axis=vec3(0.,1.,0.);
        vec3 offset=actual*((u-.5)*axis+u*(1.-u)*((1.-u)*(from-axis)-u*(to-axis)));
        // Rotate the local ring around the same hinge as the bend.
        float a=mix(joint.x,joint.y,u), c=cos(a), v=sin(a);
        vec3 ring=normal.x*vec3(c,s*v,-z*v)+normal.z*vec3(z*v,s*z*(1.-c),s*s+z*z*c);
        vec3 spanScale=vec3(r,h,r);
        vec3 bent=(offset+r*mix(1.,joint.w,u)*ring)/spanScale;
        objectNormal=ring*spanScale;
      `,
        )
        .replace("#include <begin_vertex>", "vec3 transformed=bent;");
  };
  return joints;
}

export function brush(
  scene: Section,
  point: Surface,
  include?: (u: number, a: number) => boolean,
  section?: () => number,
  single = false,
) {
  const strands = section ? roots : atDistance;
  const limit = (single ? 1 : section ? 26 : include ? 256 : tufts.length) * strands.length * segments;
  const mat = spot(section ? 0xffe2bd : 0xf5c9ac, 0.021);
  mat.roughness = section ? 0.33 : 0.45;
  const g = section
    ? new T.CylinderGeometry(1, 1, 1, 7, 3, true)
    : new T.CylinderGeometry(0.94, 1, 1, 5, 1, true);
  const joints = section ? roundShaft(g, mat, limit) : undefined;
  const mesh = scene.add("cilia", new T.InstancedMesh(g, mat, limit));
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.renderOrder = 1;
  mesh.frustumCulled = false;
  const tint = new T.Color();
  for (let i = 0; i < mesh.count; i++) {
    const t = (i % segments) / segments;
    const tone = 0.63 + 0.32 * t + 0.15 * noise(Math.floor(i / segments));
    mesh.setColorAt(i, tint.setRGB(tone, tone * (0.58 + 0.45 * t), tone * (0.55 + 0.45 * t)));
  }
  const angles = new Float32Array(segments),
    r = v3();
  const basis = new T.Matrix4();
  function move(phase: number, arc: number, radius: Inside, close: boolean) {
    let next = 0;
    for (const site of tufts) {
      if (!close && site.rank > (arc === pi ? 0.088 : 0.173)) break;
      const { u, theta: a, length } = site;
      if (Math.abs(a) > arc - 0.03 || (include && !include(u, a))) continue;
      tangents(strokeAt(site, phase), angles);
      const step = (length * (1 - smooth(0.865, 0.995, u))) / segments;
      // In the cut, lay the exposed sites on a single cell-thick strip.
      // Lengthwise positions and each site's local phase are unchanged.
      const base = section ? section() : a;
      for (const hair of strands) {
        const along = u + hair.du,
          theta = base + hair.da;
        const c = cos(theta),
          s = sin(theta);
        point(along, theta, radius(along, theta) + 0.067, r);
        const size = step * hair.length;
        const z = hair.splay,
          plane = Math.sqrt(1 - z * z);
        for (let j = 0; j < segments; j++) {
          const bend = angles[j] + (hair.tilt * (j + 1)) / segments;
          const h = sin(bend),
            v = cos(bend);
          const dx = h * plane,
            dy = -s * v * plane + c * z,
            dz = c * v * plane + s * z;
          const thick =
            hair.span * (joints ? 0.0195 - (0.0065 * j) / segments : 0.036 - (0.017 * j) / (segments - 1));
          if (joints) {
            const turn = hair.tilt / segments;
            joints.setXYZW(
              next,
              j ? 0.5 * (angles[j - 1] - angles[j] - turn) : 0,
              j < segments - 1 ? 0.5 * (angles[j + 1] - angles[j] + turn) : 0,
              z,
              j === segments - 1 ? 0.35 : 1 - (0.0065 * hair.span) / (segments * thick),
            );
          }
          const span = size + thick * 0.85;
          // Project the circumferential axis onto the plane normal to
          // the next section. A slight overlap covers the elbow.
          basis.set(
            -v * thick,
            dx * span,
            -h * z * thick,
            r.x + dx * size * 0.5,
            -s * h * thick,
            dy * span,
            (c * plane + s * v * z) * thick,
            r.y + dy * size * 0.5,
            c * h * thick,
            dz * span,
            (s * plane - c * v * z) * thick,
            r.z + dz * size * 0.5,
            0,
            0,
            0,
            1,
          );
          mesh.setMatrixAt(next++, basis);
          r.x += dx * size;
          r.y += dy * size;
          r.z += dz * size;
        }
      }
    }
    if (joints) joints.needsUpdate = true;
    mesh.count = next;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.boundingSphere = null;
  }
  return { mat, move, mesh };
}
