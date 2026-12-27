import * as T from "three";
import { sin, cos, smooth, tissue } from "./tissue";

// Long folds in a resting segment flatten where the mouthful opens it.
// The amount and spacing are illustrative. Keep the inner edge continuous
// where the cut surface meets the wall and the open inlet meets the stomach.
export function foldsAt(distance: number, bore: number, exit: number) {
  const stretch = smooth(1.7, 7.65, bore);
  const height = Math.min(0.49 * bore, 0.88 - 0.76 * stretch) * (1 - exit);
  const twist = 0.72 * sin(0.044 * distance) + 0.34 * sin(0.13 * distance);
  const fork = 0.25 * sin(0.107 * distance);
  const bulge = 0.29 * sin(0.087 * distance);
  return (angle: number) => {
    const phase =
      angle * 6 + twist + 0.58 * sin(3 * angle - 0.043 * distance) + 0.41 * cos(2 * angle + 0.031 * distance);
    const crown = cos(phase);
    const middle = cos(11 * angle + twist + 1.24 * cos(3 * angle + 0.061 * distance));
    return (
      height *
      (0.7 * crown -
        0.17 * cos(2 * phase) +
        (0.15 + fork) * middle +
        0.14 * sin(3 * angle + bulge) +
        0.06 * cos(17 * angle - 0.08 * distance))
    );
  };
}

// Use a continuous material coordinate down the open or closed sheet.
// A field sampled in world space swims over the wall as the bite passes.
// The angular coordinate wraps at the closed seam, including across the
// separate meshes of the upper and lower sphincters.
export function swallowLining(start: number, end: number) {
  const lining = tissue(0xd67770, "fluid", 0.29, 1, 0.147);
  lining.vertexColors = true;
  const frame = new T.Vector3(start, end, 0);
  const compile = lining.onBeforeCompile;
  lining.customProgramCacheKey = () => "swallow-lining";
  lining.onBeforeCompile = function (sh, r) {
    compile.call(this, sh, r);
    sh.uniforms.foldRange = { value: frame };
    sh.vertexShader =
      "uniform vec3 foldRange;\n" +
      sh.vertexShader.replace(
        "posLocal=position;",
        `
      float arc=mix(foldRange.z,6.2831853-foldRange.z,uv.y);
      float lengthOnWall=mix(foldRange.x,foldRange.y,uv.x);
      posLocal=vec3(8.7*sin(arc),8.7*cos(arc),2.44*lengthOnWall);
      `,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        `
      // Stretch the fine relief along the passage. An irregular damp film
      // catches the moving light on the rounded sides of the folds.
      vec3 stretch=q*vec3(1.,1.,.62);
      float bed=tissueField(stretch*.38+.26*medium);
      float thread=tissueField(stretch*vec3(2.4,2.4,.77)+bed*1.54+.31*pores);
      float film=tissueField(stretch*1.16+medium*.59+.39*speck);
      float wet=smoothstep(.4,.74,.68*film+.32*thread);
      float tiny=1.-smoothstep(.012,.049,abs(thread-.49));
      float veil=smoothstep(.46,.64,.75*bed+.25*medium);
      float blush=mix(.62,1.23,bed)+.15*film;
      diffuseColor.rgb*=blush;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.054,.051),.29*tiny*veil);
      diffuseColor.rgb+=vec3(.102,.045,.033)*smoothstep(.43,.83,medium);
      bumpHeight=.49*bed+.31*pores+.46*film+.24*thread+.115*speck;
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.278,.12,wet);
      `,
      )
      .replace(
        "#include <opaque_fragment>",
        `
      vec3 wallView=normalize(vViewPosition);
      vec3 wetN=normalize(mix(normal,normalize(vNormal)*faceDirection,.25));
      float angle=1.-clamp(dot(wetN,wallView),0.,1.);
      vec3 wetReflection=reflect(-wallView,wetN);
      float lamp=max(0.,dot(wetReflection,normalize(vec3(-.32,.61,.91))));
      float clearing=1.-smoothstep(24.,57.,length(vViewPosition));
      float rim=max(0.,dot(wetReflection,normalize(vec3(.12,-.88,.34))));
      float slick=pow(angle,4.)*.047+pow(lamp,30.)*.23+pow(lamp,93.)*1.2
          +(.15+.85*film)*(.187*pow(rim,22.)+.89*pow(rim,108.));
      outgoingLight+=clearing*(vec3(.04,.013,.012)*(.54+.4*bed)
                        +vec3(.94,.82,.71)*slick*(.31+.69*wet));
      #include <opaque_fragment>
      `,
      );
  };
  return { lining, frame };
}

// Layers through the cut edge, from the wet lining to the outer coat.
// Relative thickness and visible grain are illustrative.
export function sectionThroughWall() {
  const paint = tissue(0xffffff, "edge", 0.33, 1.2, 0.095);
  const compile = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "wall-section";
  paint.onBeforeCompile = function (sh, r) {
    compile.call(this, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      float depth=surfaceUV.y+.034*(medium-.5)+.024*(pores-.5);
      vec3 wallColor=mix(vec3(.88,.34,.24),vec3(.97,.66,.42),smoothstep(.15,.18,depth));
      wallColor=mix(wallColor,vec3(.43,.073,.069),smoothstep(.32,.352,depth));
      wallColor=mix(wallColor,vec3(.62,.135,.083),smoothstep(.655,.69,depth));
      wallColor=mix(wallColor,vec3(.96,.565,.34),smoothstep(.91,.946,depth));
      float grain=sin(mix(q.y*32.,depth*118.,smoothstep(.58,.71,depth))+4.*medium+pores);
      float fibre=smoothstep(.31,.36,depth)*(1.-smoothstep(.9,.95,depth))*grain;
      diffuseColor.rgb*=wallColor*(.94+.14*fibre+.065*speck);
      bumpHeight+=.23*fibre;
      #include <roughnessmap_fragment>
    `,
    );
  };
  return paint;
}

// The two cut edges, inside and outer muscle share the same length
// coordinate. The highlight follows those faces even on a closed wall.
export function markLevel(paint: T.MeshStandardMaterial, level: { value: number }) {
  const compile = paint.onBeforeCompile;
  const key = paint.customProgramCacheKey();
  paint.customProgramCacheKey = () => key + "-level";
  paint.onBeforeCompile = function (sh, r) {
    compile.call(this, sh, r);
    sh.uniforms.fixedLevel = level;
    sh.fragmentShader =
      "uniform float fixedLevel;\n" +
      sh.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float station=abs(surfaceUV.x-fixedLevel);
      float band=1.-smoothstep(.00115,.0024,station);
      outgoingLight=mix(outgoingLight,vec3(1.,.568,.063)+outgoingLight*.28,band*.92);
      #include <opaque_fragment>
    `,
      );
  };
}
