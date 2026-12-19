import * as T from "three";
import type { Frame } from "./model";

export type InteriorScene = {
  group: T.Group;
  connect?: (paths: import("../physical/vessel-flow").VesselGraph) => void;
  update: (
    frame: Frame,
    seconds: number,
    breath: number,
    target: string,
    opening: number,
    elapsed?: number,
    delayed?: boolean,
    study?: import("./depth").Study,
    cycle?: import("./breathing").Breath,
  ) => void;
  dispose: () => void;
  pick: (ray: T.Raycaster) => string | undefined;
};

export const { sin, cos, PI: pi, exp, sqrt, max, min } = Math;
export const sat = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = sat((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const bump = (x: number) => Math.exp(-x * x);
export const noise = (i: number) => {
  const a = Math.sin(i * 117.137 + 71.14) * 4385.121;
  return a - Math.floor(a);
};
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// Retain indexed triangles for picking. Update positions in place and keep
// incident-light gradients continuous across the changing cut surface.
export function sheet(rows: number, columns: number) {
  const g = new T.BufferGeometry(),
    n = (rows + 1) * (columns + 1);
  const points = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage);
  const color = new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3);
  const uv = new T.BufferAttribute(new Float32Array(n * 2), 2);
  const cells: number[] = [];
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= columns; j++) {
      const k = i * (columns + 1) + j;
      uv.setXY(k, i / rows, j / columns);
      if (i && j) cells.push(k - columns - 2, k - 1, k, k, k - columns - 1, k - columns - 2);
    }
  const normals = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage);
  g.setAttribute("normal", normals);
  g.setAttribute("position", points);
  g.setAttribute("color", color);
  g.setAttribute("uv", uv);
  g.setIndex(cells);
  return {
    g,
    points,
    color,
    rows,
    columns,
    finish() {
      points.needsUpdate = true;
      color.needsUpdate = true;
      // Neighbors are known on a regular sheet. Differentiate in the two
      // parameter directions instead of accumulating faces at every frame.
      const pos = points.array,
        out = normals.array,
        stride = (columns + 1) * 3;
      for (let i = 0, k = 0; i <= rows; i++)
        for (let j = 0; j <= columns; j++, k += 3) {
          const a = i === 0 ? k : k - stride,
            b = i === rows ? k : k + stride;
          const c = j === 0 ? k : k - 3,
            d = j === columns ? k : k + 3;
          const ux = pos[b] - pos[a],
            uy = pos[b + 1] - pos[a + 1],
            uz = pos[b + 2] - pos[a + 2];
          const vx = pos[d] - pos[c],
            vy = pos[d + 1] - pos[c + 1],
            vz = pos[d + 2] - pos[c + 2];
          const x = uy * vz - uz * vy,
            y = uz * vx - ux * vz,
            z = ux * vy - uy * vx;
          const length = Math.sqrt(x * x + y * y + z * z);
          if (length > 0.0000001) {
            out[k] = x / length;
            out[k + 1] = y / length;
            out[k + 2] = z / length;
          } else {
            out[k] = 0;
            out[k + 1] = 0;
            out[k + 2] = 1;
          }
        }
      normals.needsUpdate = true;
      // Bounds are recalculated lazily when a pick needs them.
      g.boundingSphere = null;
      g.boundingBox = null;
    },
  };
}

const tissueNoise = `
varying vec3 posLocal;
varying vec2 surfaceUV;
float hashPatch(vec3 p){
  vec3 a=fract(p*.1031);
  a+=dot(a,a.yxz+33.33);
  return fract((a.x+a.y)*a.z);
}
float tissueField(vec3 x){
  vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hashPatch(p),hashPatch(p+vec3(1,0,0)),f.x),mix(hashPatch(p+vec3(0,1,0)),hashPatch(p+vec3(1,1,0)),f.x),f.y),
             mix(mix(hashPatch(p+vec3(0,0,1)),hashPatch(p+vec3(1,0,1)),f.x),mix(hashPatch(p+vec3(0,1,1)),hashPatch(p+1.),f.x),f.y),f.z);
}
`;
// A few nested scales of mottling, wet surface roughness and small vessels
// on the exterior. All geometry and textures here are generated in code.
export type Finish = "muscle" | "mucosa" | "edge" | "chyme" | "fluid" | "morsel" | "vessel";
export function tissue(
  color: number,
  kind: Finish,
  rough = 0.39,
  scale = 1,
  microrelief = kind === "fluid" ? 0.06 : kind === "muscle" ? 0.12 : 0.22,
) {
  const m = new T.MeshStandardMaterial({
    color,
    roughness: rough,
    side: T.DoubleSide,
    vertexColors: kind === "muscle" || kind === "mucosa" || kind === "edge" || kind === "chyme",
  });
  m.customProgramCacheKey = () => "organ-" + kind + "-" + scale + "-" + microrelief;
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 posLocal;varying vec2 surfaceUV;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n posLocal=position;surfaceUV=uv;",
      );
    shader.fragmentShader =
      tissueNoise +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `
      #include <color_fragment>
      vec3 q=posLocal*${scale.toFixed(4)};
      float marbling=tissueField(q*.115);
      float medium=tissueField(.42*q+2.*marbling);
      float pores=tissueField(q*1.37+medium);
      float speck=tissueField(q*3.8);
      float bumpHeight=.4*medium+.7*pores+.35*speck;
      float vein=1.-smoothstep(.006,.032,abs(tissueField(q*.08+medium*.11)-.55));
      diffuseColor.rgb*=.70+.20*marbling+.31*medium+.12*pores+.08*speck;
      ${
        kind === "muscle"
          ? `
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.019,.038),.45*vein);
        diffuseColor.rgb*=.96+.054*sin(3.*q.y+cos(q.x*.32)+sin(q.z*.22)+medium*4.);
      `
          : kind === "mucosa"
            ? `
        float pit=1.-smoothstep(.04,.22,pores);
        diffuseColor.rgb*=1.-.36*pit;
        diffuseColor.rgb+=vec3(.12,.039,.021)*smoothstep(.54,.8,medium);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.034,.025),.12*vein);
      `
            : kind === "chyme" || kind === "morsel"
              ? `
        diffuseColor.rgb*=.67+smoothstep(.14,.7,medium)*.5+.24*speck;
        diffuseColor.rgb+=vec3(.32,.20,.07)*smoothstep(.64,.8,pores);
      `
              : kind === "edge"
                ? `
        diffuseColor.rgb*=.87+.14*pores+.08*sin(.7*q.x+.7*q.y+36.*surfaceUV.y);
      `
                : ""
      }
    `,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor+(pores-.5)*.08,.12,1.);
    `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
      {
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 qx=cross(sy,normal),qy=cross(normal,sx);
      float d=dot(sx,qx);
      vec3 change=sign(d)*(dFdx(bumpHeight)*qx+dFdy(bumpHeight)*qy);
      normal=normalize(max(0.00001,abs(d))*normal-${microrelief.toFixed(4)}*change);
      }
    `,
        );
  };
  return m;
}

export function diorama() {
  const group = new T.Group();
  const key = new T.DirectionalLight(0xffe0c9, 2.25);
  key.position.set(-3, 6, 6);
  const rim = new T.DirectionalLight(0xffdfdc, 2.5);
  rim.position.set(2.5, 5, -4);
  const fill = new T.DirectionalLight(0xff8071, 1.23);
  fill.position.set(4, -3, 2);
  const soft = new T.HemisphereLight(0xffede4, 0x7c3852, 1.35);
  group.add(key, rim, fill, soft);

  const parts: T.Mesh[] = [];
  const paints = new Map<
    T.Material,
    { opacity: number; transparent: boolean; depthWrite: boolean; name: string }
  >();
  let last = "";
  function add<TMesh extends T.Mesh>(name: string, mesh: TMesh, parent: T.Object3D = group) {
    mesh.name = name;
    mesh.frustumCulled = false;
    parent.add(mesh);
    const mat = mesh.material as T.Material;
    paints.set(mat, { opacity: mat.opacity, transparent: mat.transparent, depthWrite: mat.depthWrite, name });
    parts.push(mesh);
    return mesh;
  }
  function focus(name: string, included?: ReadonlySet<T.Material>) {
    if (name === last) return;
    last = name;
    for (const [m, orig] of paints) {
      const dim = !!name && name !== orig.name && !included?.has(m);
      m.opacity = orig.opacity * (dim ? 0.135 : 1);
      m.transparent = dim || orig.transparent;
      m.depthWrite = !dim && orig.depthWrite;
      m.needsUpdate = true;
    }
  }
  function pick(ray: T.Raycaster) {
    const visible = parts.filter((m) => m.visible && m.name);
    const hits = ray.intersectObjects(visible, false);
    return hits[0]?.object.name;
  }
  function dispose() {
    for (const m of new Set(parts.map((p) => p.geometry))) m.dispose();
    for (const m of paints.keys()) m.dispose();
    for (const m of parts) if (m instanceof T.InstancedMesh) m.dispose();
  }
  return { group, add, focus, pick, dispose };
}
