import * as T from "three";
import { noise } from "./tissue";

// Chart the spaces between actual villus roots in the moving sheet's UVs.
// A red channel holds the falloff of the foot of each villus. Green holds
// small, recessed crypt mouths in the gaps. These are surface details, not
// counts or dimensions from a biopsy. This chart is built once, not per wave.
export function rootMap(
  sites: readonly { u: number; a: number; width: number; depth: number }[],
  along: number,
  across: number,
  inside: boolean,
) {
  const step = inside ? 9 : 6;
  const width = along * step,
    height = across * step;
  const mask = new Uint8Array(width * height * 2);
  for (const site of sites) {
    const x = site.u * width - 0.5,
      y = site.a * height - 0.5;
    const a = step * site.width * (inside ? 0.746 : 0.69),
      b = step * site.depth * (inside ? 0.487 : 0.45);
    for (let j = Math.ceil(y - b); j <= y + b; j++) {
      if (!inside && (j < 0 || j >= height)) continue;
      const row = ((j + height) % height) * width;
      const v = ((j - y) / b) ** 2;
      for (let i = Math.max(0, Math.ceil(x - a)); i <= Math.min(width - 1, x + a); i++) {
        const d = v + ((i - x) / a) ** 2;
        if (d >= 1) continue;
        const k = 2 * (row + i);
        mask[k] = Math.max(mask[k], Math.round(255 * (1 - d) ** 2));
      }
    }
  }
  // For each small patch, look for free space around its four neighbours.
  // Exclude the root and keep a minimum separation between pits.

  for (let i = 1; i < along; i++)
    for (let j = 1; j < across; j++) {
      const id = i * across + j;
      let cx = 0,
        cy = 0,
        lowest = 43;
      for (let n = 0; n < 6; n++) {
        const x = i * step + Math.floor(step * (noise(id * 17 + n * 2) - 0.5));
        const y = j * step + Math.floor(step * (noise(id * 17 + n * 2 + 1) - 0.5));
        const k = (y * width + x) * 2;
        const density =
          mask[k] +
          mask[k + 1] +
          0.24 * (mask[k - 2] + mask[k + 2] + mask[k - 2 * width] + mask[k + 2 * width]);
        if (density < lowest) {
          cx = x;
          cy = y;
          lowest = density;
        }
      }
      if (!cx) continue;
      const r = step * (0.263 + 0.106 * noise(7914 + id));

      for (let y = Math.ceil(cy - r); y <= cy + r; y++)
        for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
          const q = 1 - ((y - cy) ** 2 + (x - cx) ** 2) / (r * r);
          const k = (y * width + x) * 2 + 1;
          if (q > 0) mask[k] = Math.max(mask[k], Math.round(255 * q * q));
        }
    }
  const map = new T.DataTexture(mask, width, height, T.RGFormat);
  map.wrapT = inside ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
export function foldSurface(m: T.MeshStandardMaterial, chart: ReturnType<typeof rootMap>) {
  const start = m.onBeforeCompile;
  m.customProgramCacheKey = () => "intervillus";
  m.addEventListener("dispose", () => chart.dispose());
  m.onBeforeCompile = (shader, renderer) => {
    start.call(m, shader, renderer);
    shader.uniforms.footprints = { value: chart };
    shader.fragmentShader =
      "uniform sampler2D footprints;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
   #include <roughnessmap_fragment>
   vec2 paint=texture2D(footprints,surfaceUV).rg;
   float foot=paint.r;
   float mouth=paint.g*(1.-smoothstep(.12,.56,foot));
   float collar=smoothstep(.025,.24,mouth)*(1.-smoothstep(.26,.65,mouth));
   float recess=smoothstep(.35,.83,mouth);
   diffuseColor.rgb*=mix(vec3(.83,.67,.56),vec3(1.16,1.19,1.18),foot);
   diffuseColor.rgb+=vec3(.14,.05,.028)*collar;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.125,.022,.023),recess);
   roughnessFactor-=.053*collar;
   bumpHeight+=1.56*foot+.23*collar-1.13*recess;
  `,
      );
  };
}
// The diagram and the picker share two triangles per square of the
// liquid. Only Y and Z vary: X advances at a fixed pitch. Copy the small
// grid instead of calculating new offsets on the CPU for every vertex.
export function wetSurface(
  grid: { rows: number; columns: number; points: T.BufferAttribute },
  material: T.MeshStandardMaterial,
) {
  const { rows, columns, points } = grid;
  const values = new Float32Array(2 * points.count);
  const water = new T.DataTexture(values, columns + 1, rows + 1, T.RGFormat, T.FloatType);
  const span = new T.Vector2();
  material.userData.level = { value: water };
  material.userData.rowStep = { value: span };
  material.addEventListener("dispose", () => water.dispose());
  return () => {
    span.set(points.getX(0), points.getX(columns + 1) - points.getX(0));
    for (let i = 0; i < points.count; i++) {
      values[2 * i] = points.getY(i);
      values[2 * i + 1] = points.getZ(i);
    }
    water.needsUpdate = true;
  };
}
// Same interpolation and diagonal as liquidPoint(). A tilted projection
// reaches liquid at different heights around its circumference.
export const clearanceShader = `
uniform highp sampler2D level;
uniform vec2 rowStep;
varying vec3 foldPoint;
float gapToLiquid(vec3 p){
  ivec2 end=textureSize(level,0)-1;
  float u=(p.x-rowStep.x)/max(rowStep.y,.00001);
  if(u<0.||u>=float(end.y))return 3.;
  int i=int(floor(u));float s=fract(u);
  vec2 start=vec2(texelFetch(level,ivec2(0,i),0).g,texelFetch(level,ivec2(0,i+1),0).g);
  vec2 finish=vec2(texelFetch(level,ivec2(end.x,i),0).g,texelFetch(level,ivec2(end.x,i+1),0).g);
  vec2 widths=(finish-start)/float(end.x);
  float pitch=mix(widths.x,widths.y,s);
  float off=p.z-mix(start.x,start.y,s);
  if(pitch<=0.||off<0.||off>=float(end.x)*pitch)return 3.;
  int j=int(floor(off/pitch));
  float v=off-pitch*float(j);
  float t=v<=s*widths.y?v/widths.y:s+(v-s*widths.y)/widths.x;
  float h=texelFetch(level,ivec2(j,i),0).r*(1.-max(s,t))
         +texelFetch(level,ivec2(j+1,i+1),0).r*min(s,t)
         +texelFetch(level,s>t?ivec2(j,i+1):ivec2(j+1,i),0).r*abs(s-t);
  return p.y-h;
}
`;
