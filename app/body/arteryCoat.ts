import * as T from "three";
import { tissue, smooth } from "./tissue";
import { radiusAt } from "../pulse/model";
import type { Layer } from "../pulse/coronary";

// The plaque and the cap share this boundary in both sections. Vary the
// depth of the core under the smooth cap, never the measured opening.
// x runs along the vessel, c=1 faces the deposit, s wraps around the wall.
export function coreExtent(x: number, c: number, s: number) {
  const shoulder = smooth(0.42, 2.16, Math.abs(x + 0.13 * s));
  const ripple =
    0.029 * Math.sin(6 * x + 3 * s) + 0.024 * Math.sin(13 * x - 7 * s) + 0.012 * Math.sin(24 * x + 5 * c);
  return 0.81 + 0.057 * (c - 1) - 0.32 * shoulder + ripple;
}

// Stay attached to the material when the direction, tilt or opening
// changes. The same coordinates meet at the cut lip and the sleeve.
export function coatField(g: T.BufferGeometry, n: number) {
  const data = new T.BufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage);
  g.setAttribute("coat", data);
  return data;
}
type Coat = Exclude<Layer, "lining">;
const finish: Record<Coat, string> = {
  // The cut across the muscle shows nested bands. On the uncut
  // surface the fibres run around the passage.
  muscle: `
    float band=depth*7.4+.28*cloud+.35*detail+.16*sin(9.*p.x+cloud*1.7);
    float seam=abs(fract(band)-.5);
    float bias=.32*cloud+.09*detail+.04*sin(4.*p.z+2.7*detail);
    float bundles=tissueField(vec3(p.x*26.+5.*bias,p.yz*4.)+depth*4.);
    float edge=smoothstep(.4,.5,seam)*resolution;
    float muscle=sin(133.*p.x+10.*bias);
    diffuseColor.rgb*=.73+.51*bundles+.12*resolution*muscle;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.21,.1),.38*edge);
    diffuseColor.rgb*=.75+.25*smoothstep(0.,.13,depth);
    bumpHeight+=.3*bundles+.08*muscle*resolution-.21*edge;
  `,
  outer: `
    vec3 rope=vec3(1.55*p.x,p.yz*6.)+cloud*.61;
    float braid=tissueField(rope*vec3(2.,6.,5.)+2.1*detail);
    float vessel=abs(tissueField(rope*.83+.12*detail)-.515);
    float thread=1.-smoothstep(.007,.028+min(.04,fwidth(vessel)),vessel);
    diffuseColor.rgb*=.68+.44*braid+.23*cloud;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.018,.024),.68*thread);
    diffuseColor.rgb+=vec3(.19,.16,.1)*smoothstep(.53,.94,braid);
    bumpHeight+=.52*braid+.29*thread;
  `,
  cap: `
    float fibre=sin(53.*depth+7.*cloud+1.5*detail)*resolution;
    float strand=tissueField(p*vec3(4.2,18.,21.)+2.8*depth+cloud);
    diffuseColor.rgb=mix(vec3(.49,.14,.063),vec3(1.,.83,.54),clamp(.51+.28*strand+.16*cloud+.13*fibre-.20*depth,0.,1.));
    diffuseColor.rgb*=.68+.35*strand+.25*pores;
    bumpHeight+=.17*fibre+.33*strand;
  `,
  plaque: `
    // A pale, irregular lipid-rich region in a more fibrous matrix.
    // A cut shows the same lobes through the length and across the wall.
    float edge=min(depth,1.-depth);
    vec3 at=vec3(p.x*1.18,p.yz*(.55+.73*depth));
    at+=.081*sin(at.yzx*6.3+at.zxy*8.8)+.04*cloud+.023*detail;
    at=mat3(.8,-.36,.48,0.,.8,.6,-.6,-.48,.64)*at;
    float knot=tissueField(3.7*at+detail*.46);
    float crumb=tissueField(at*16.+.8*knot);
    float pool=smoothstep(.31,.68,.65*knot+.16*cloud+.16*crumb+.46*edge-.15*abs(p.x)-.075*(1.-p.y));
    float grain=smoothstep(.38,.86,crumb+.24*pores);
    float seam=tissueField(vec3(at.x*7.,(at.y+.08*sin(at.x*8.))*42.,at.z*6.)+2.2*knot);
    float glint=smoothstep(.65,.87,seam)*resolution;
    vec3 fibrous=mix(vec3(.37,.103,.018),vec3(.93,.405,.092),.64*grain+.36*detail);
    vec3 lipid=mix(vec3(.87,.38,.055),vec3(1.,.77,.25),grain);
    diffuseColor.rgb=mix(fibrous,lipid,pool);
    diffuseColor.rgb+=vec3(.38,.39,.24)*glint;
    diffuseColor.rgb*=.81+.13*cloud+.16*pores;
    bumpHeight+=.31*grain+.41*pool+.17*glint;
  `,
};
export function arteryCoat(part: Coat, tint: number, scale = 1) {
  const paint = tissue(
    tint,
    "vessel",
    part === "plaque" ? 0.46 : part === "cap" ? 0.41 : 0.51,
    1,
    0.0105 * scale,
  );
  const base = paint.onBeforeCompile.bind(paint);
  paint.customProgramCacheKey = () => "artery-coat-" + part;
  paint.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.vertexShader =
      "attribute vec4 coat;varying vec4 wallPlace;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nwallPlace=coat;");
    shader.fragmentShader =
      "varying vec4 wallPlace;\n" +
      shader.fragmentShader
        .replace("vec3 q=posLocal*surfaceScale;", "vec3 q=wallPlace.xyz*12.+wallPlace.w*2.2;")
        .replace(
          "#include <normal_fragment_maps>",
          `
      vec3 p=wallPlace.xyz;
      float depth=wallPlace.w;
      float cloud=tissueField(p*2.8+.42*depth);
      float detail=tissueField(p*9.+.78*cloud+depth*1.7);
      float resolution=1.-smoothstep(.08,.31,fwidth(depth)+length(fwidth(p)));
      ${finish[part]}
      #include <normal_fragment_maps>
    `,
        );
  };
  return paint;
}

// The Gaussian shoulders approach zero but never end. Keep the
// resolvable portion. Move each boundary vertex to the crossing of a
// short mesh edge. Picking and rendering share the resulting silhouette.
// Rebuild from the original grid whenever the slider changes the cut.
export function taperEdges(g: T.BufferGeometry, coat: T.BufferAttribute) {
  const index = g.index!,
    grid = index.array.slice(),
    n = coat.count;
  const inside = new Float32Array(n),
    near = new Int32Array(n);
  const points = g.getAttribute("position");
  const join = (a: number, b: number) => {
    if (inside[a] < 0 && (near[a] < 0 || inside[near[a]] < inside[b])) near[a] = b;
  };
  return () => {
    near.fill(-1);
    for (let i = 0; i < n; i++) {
      inside[i] = (1 - radiusAt(coat.getX(i), 0)) * (1 + coat.getY(i)) - 0.052;
    }
    let count = 0;
    for (let j = 0; j < grid.length; j += 3) {
      const a = grid[j],
        b = grid[j + 1],
        c = grid[j + 2];
      const ab = inside[a] >= inside[b] ? a : b;
      const inner = inside[ab] >= inside[c] ? ab : c;
      if (inside[inner] < 0) continue;
      if (inside[a] < 0 || inside[b] < 0 || inside[c] < 0) {
        join(a, inner);
        join(b, inner);
        join(c, inner);
      }
      index.array[count++] = a;
      index.array[count++] = b;
      index.array[count++] = c;
    }
    for (let i = 0; i < n; i++) {
      const to = near[i];
      if (to < 0) continue;
      const u = inside[i] / (inside[i] - inside[to]);
      for (const a of [points, coat]) {
        for (let j = 0; j < a.itemSize; j++) {
          const k = i * a.itemSize + j;
          a.array[k] += (a.array[to * a.itemSize + j] - a.array[k]) * u;
        }
      }
    }
    index.array.fill(0, count);
    g.setDrawRange(0, count);
    index.needsUpdate = true;
  };
}
