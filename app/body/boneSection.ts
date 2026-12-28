import * as T from "three";
import { tissue } from "./tissue";

// Distance to the actual cut perimeter. Compute the field only when the
// plane moves through a rigid bone. A bend then carries the same texture
// with the cut face. One texel is half an atlas millimetre.
function rimMap() {
  const w = 1024,
    h = 256,
    pixels = new Uint8Array(w * h);
  const map = new T.DataTexture(pixels, w, h, T.RedFormat);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.generateMipmaps = false;
  const field = (geometry: T.BufferGeometry, loops: T.Vector2[][]) => {
    const box = new T.Box2();
    for (const ring of loops) for (const p of ring) box.expandByPoint(p);
    const x0 = box.min.x - 1,
      y0 = box.min.y - 1;
    const a = geometry.getAttribute("position"),
      uv = geometry.getAttribute("uv");
    for (let i = 0; i < a.count; i++)
      uv.setXY(i, ((a.getX(i) - x0) * 2 + 0.5) / w, ((a.getY(i) - y0) * 2 + 0.5) / h);
    pixels.fill(255);
    for (const ring of loops) {
      let prev = ring[ring.length - 1];
      for (const v of ring) {
        const n = Math.max(1, Math.ceil(3 * v.distanceTo(prev)));
        for (let i = 0; i < n; i++) {
          const x = 2 * (prev.x + ((v.x - prev.x) * i) / n - x0),
            y = 2 * (prev.y + ((v.y - prev.y) * i) / n - y0);
          for (let j = Math.floor(y); j <= Math.ceil(y); j++)
            for (let k = Math.floor(x); k <= Math.ceil(x); k++) {
              const ix = j * w + k;
              pixels[ix] = Math.min(pixels[ix], Math.round(10 * Math.hypot(y - j, x - k)));
            }
        }
        prev = v;
      }
    }
    const rows = Math.min(h - 2, Math.ceil(2 * (box.max.y - y0)) + 1),
      cols = Math.min(w - 2, Math.ceil(2 * (box.max.x - x0)) + 1);
    // Two chamfer sweeps. Only a short distance inside the cortex matters.
    for (let y = 1; y <= rows; y++)
      for (let x = 1, i = y * w + 1; x <= cols; x++, i++)
        pixels[i] = Math.min(
          pixels[i],
          pixels[i - w] + 10,
          pixels[i - 1] + 10,
          pixels[i - w - 1] + 14,
          pixels[i - w + 1] + 14,
        );
    for (let y = rows; y >= 1; y--)
      for (let x = cols, i = y * w + cols; x >= 1; x--, i--)
        pixels[i] = Math.min(
          pixels[i],
          pixels[i + w] + 10,
          pixels[i + 1] + 10,
          pixels[i + w + 1] + 14,
          pixels[i + w - 1] + 14,
        );
    map.needsUpdate = true;
  };
  return { field, map };
}

// Invented internal detail anchored in the bone's own 3D coordinates.
// The pale lattice, marrow and dense rim are an anatomical illustration.
// No density, cortical thickness or local load is inferred.
export function boneSection(name: string) {
  const { field, map } = rimMap();
  const paint = tissue(0xffebca, "vessel", 0.43, 1.25, 0.064);
  paint.addEventListener("dispose", () => map.dispose());
  const compile = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "knee-spongy-bone";
  paint.onBeforeCompile = (sh, renderer) => {
    compile.call(paint, sh, renderer);
    sh.uniforms.perimeter = { value: map };
    sh.uniforms.smallBone = { value: name === "patella" ? 1 : name === "fibula" ? 0.52 : 0 };
    sh.fragmentShader =
      "uniform sampler2D perimeter;uniform float smallBone;\n" +
      sh.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        float depthMM=texture2D(perimeter,surfaceUV).r*12.75;
        float shaft=smoothstep(30.,108.,abs(posLocal.x));
        float width=mix(1.25,5.7,shaft)*(1.-.52*smallBone);
        float cortex=1.-smoothstep(width-.42,width+.21,depthMM+.5*(medium-.49));
        float canal=smoothstep(.36,.91,shaft)*smoothstep(width+1.,width+4.4,depthMM);
        // Intersect a curved network at this depth, so struts disappear
        // progressively as the plane moves and remain fixed during a bend.
        vec3 p=posLocal;
        p.y+=.023*p.x*p.y*(1.-smoothstep(18.,62.,abs(p.x)));
        float r=tissueField(p*vec3(.32,.59,.42)+.28*medium);
        float s=tissueField(p*vec3(.64,.44,.63)+.23*r);
        float d=min(abs(r-.48),abs(s-.53)+.026)+.017*(pores-.45);
        float strut=1.-smoothstep(.012,.065,d);
        float trabecula=mix(strut,.43,clamp(fwidth(p.y)*.7-.26,0.,1.))*(1.-.92*canal);
        vec3 marrow=mix(vec3(.193,.043,.017),vec3(.52,.207,.061),medium*.75+.22*marbling);
        marrow=mix(marrow,vec3(.69,.365,.086)*(.69+.62*medium),canal);
        vec3 bone=mix(vec3(.72,.43,.242),vec3(.985,.829,.583),.6*medium+.4*speck);
        float dense=mix(trabecula,1.,cortex);
        diffuseColor.rgb*=mix(marrow,bone,dense)*(.68+.48*pores+.25*speck);
        bumpHeight+=.98*strut*(1.-cortex)*(1.-canal)+.43*cortex;
        roughnessFactor-=.08*(1.-dense);
      `,
      );
  };
  return { paint, field };
}
