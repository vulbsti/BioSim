import * as T from "three";
import { pigmentVolume, atlasField } from "./atlasField";
import type { Frame } from "./model";

export type InteriorScene = {
  group: T.Group;
  // Optional world point for explicit travel with a moving subject.
  follow?: T.Vector3;
  // Keep both comparison lenses on the carrier between the handoffs.
  oxygenSites?: T.Vector3[];
  oxygenSample?: { center: T.Vector3; receiver: T.Vector3; transit: number };
  branches?: import("./circuitNetwork").CircuitAtlas;
  traceIslet?: (id: string, at: number) => import("./insulinRoute").IsletOutlet | undefined;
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
  // A moving section uses the same shader and cut plane for picking.
  pickPixel?: (
    renderer: T.WebGLRenderer,
    scene: T.Object3D,
    camera: T.PerspectiveCamera,
    x: number,
    y: number,
  ) => string | undefined;
  visibleStrand?: (camera: T.PerspectiveCamera) => string | undefined;
  visibleCell?: (camera: T.PerspectiveCamera) => string | undefined;
  // A visible contact in the liquid, for the release or the intestinal wave.
  atLiquid?: (camera: T.PerspectiveCamera, projectedTip?: T.Vector2) => string | undefined;
  wetSite?: (
    camera: T.PerspectiveCamera,
    projectedTip?: T.Vector2,
  ) => { key: string; seconds: number } | undefined;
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

// Reuse one filtered volume for all the tissue finishes in this viewer.
// Sampling the eight neighbours in hardware keeps the fine surface relief
// without inlining eight hash calls at each scale in every material.
const pigments = new WeakMap<T.WebGLRenderer, T.Data3DTexture>();
export function tissuePigment(renderer: T.WebGLRenderer) {
  if (!pigments.has(renderer)) pigments.set(renderer, pigmentVolume());
  return pigments.get(renderer)!;
}
export function releasePigment(renderer: T.WebGLRenderer) {
  pigments.get(renderer)?.dispose();
  pigments.delete(renderer);
}
const tissueNoise = `
${atlasField}
uniform int finishStyle;
uniform float surfaceScale;
uniform float reliefScale;
varying vec3 posLocal;
varying vec2 surfaceUV;
float hashPatch(vec3 p){
  vec3 a=fract(p*.1031);
  a+=dot(a,a.yxz+33.33);
  return fract((a.x+a.y)*a.z);
}
float tissueField(vec3 x){return field(x);}
`;
// A few nested scales of mottling, wet surface roughness and small vessels
// on the exterior. All geometry and textures here are generated in code.
export type Finish = "muscle" | "mucosa" | "edge" | "chyme" | "fluid" | "morsel" | "vessel";
// The finish is constant across a draw. Changing the hue, scales or
// pattern can reuse the same program for a given layout and lighting.
const finishCode: Record<Finish, number> = {
  fluid: 0,
  vessel: 0,
  muscle: 1,
  mucosa: 2,
  chyme: 3,
  morsel: 3,
  edge: 4,
};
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
  m.customProgramCacheKey = () => "tissue";
  m.onBeforeCompile = (shader, renderer) => {
    shader.uniforms.tissueCells = { value: tissuePigment(renderer) };
    shader.uniforms.finishStyle = { value: finishCode[kind] };
    shader.uniforms.surfaceScale = { value: scale };
    shader.uniforms.reliefScale = { value: microrelief };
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
      vec3 q=posLocal*surfaceScale;
      float marbling=tissueField(q*.115);
      float medium=tissueField(.42*q+2.*marbling);
      float pores=tissueField(q*1.37+medium);
      float speck=tissueField(q*3.8);
      float bumpHeight=.4*medium+.7*pores+.35*speck;
      float vein=1.-smoothstep(.006,.032,abs(tissueField(q*.08+medium*.11)-.55));
      diffuseColor.rgb*=.70+.20*marbling+.31*medium+.12*pores+.08*speck;
      if(finishStyle==1){
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.019,.038),.45*vein);
        diffuseColor.rgb*=.96+.054*sin(3.*q.y+cos(q.x*.32)+sin(q.z*.22)+medium*4.);
      }else if(finishStyle==2){
        float pit=1.-smoothstep(.04,.22,pores);
        diffuseColor.rgb*=1.-.36*pit;
        diffuseColor.rgb+=vec3(.12,.039,.021)*smoothstep(.54,.8,medium);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.034,.025),.12*vein);
      }else if(finishStyle==3){
        diffuseColor.rgb*=.67+smoothstep(.14,.7,medium)*.5+.24*speck;
        diffuseColor.rgb+=vec3(.32,.20,.07)*smoothstep(.64,.8,pores);
      }else if(finishStyle==4){
        diffuseColor.rgb*=.87+.14*pores+.08*sin(.7*q.x+.7*q.y+36.*surfaceUV.y);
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
      normal=normalize(max(0.00001,abs(d))*normal-reliefScale*change);
      }
    `,
        );
  };
  return m;
}

export function diorama(contextOpacity = 0.135) {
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
  let previousGroup: ReadonlySet<T.Material> | undefined;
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
    if (name === last && previousGroup === included) return;
    previousGroup = included;
    last = name;
    for (const [m, orig] of paints) {
      const dim = !!name && name !== orig.name && !included?.has(m);
      m.opacity = orig.opacity * (dim ? contextOpacity : 1);
      m.transparent = dim || orig.transparent;
      m.depthWrite = !dim && orig.depthWrite;
      m.needsUpdate = true;
    }
  }
  function hits(ray: T.Raycaster) {
    const visible = parts.filter((m) => m.visible && m.name);
    return ray.intersectObjects(visible, false);
  }
  function firstHit(ray: T.Raycaster) {
    return hits(ray)[0];
  }
  function pick(ray: T.Raycaster) {
    return firstHit(ray)?.object.name;
  }
  function dispose() {
    for (const m of new Set(parts.map((p) => p.geometry))) m.dispose();
    for (const m of paints.keys()) m.dispose();
    for (const m of parts) if (m instanceof T.InstancedMesh) m.dispose();
  }
  return { group, add, focus, pick, hits, firstHit, dispose };
}
