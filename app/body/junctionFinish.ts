import { tissue, sin, smooth } from "./tissue";

// The junction sits at the upper ends of the gastric folds in this
// example. Use the same margin for relief, shading and surface detail.
export function gastricMargin(y: number, a: number) {
  return y + 16 + 0.72 * sin(4 * a - 0.45) + 0.4 * sin(7 * a + 0.69) + 0.22 * sin(13 * a + 1.7);
}

// Slender palisade vessels above the junction, then darker ridges with
// small pits below it. Both are illustrative. The map follows the sheet's
// height and angle so it stretches with the folds and survives a section.
export function junctionLining(scope: { value: number }) {
  const lining = tissue(0xffffff, "mucosa", 0.265, 1.23, 0.18);
  const base = lining.onBeforeCompile;
  lining.customProgramCacheKey = () => "junction-lining";
  lining.onBeforeCompile = (shader, renderer) => {
    base.call(lining, shader, renderer);
    shader.uniforms.insideJunction = scope;
    shader.fragmentShader =
      "uniform float insideJunction;\n" +
      shader.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
      #include <roughnessmap_fragment>
      float above=surfaceUV.x, a=surfaceUV.y;
      float stomach=1.-smoothstep(-.45,.6,above);
      vec3 fieldPoint=vec3(cos(a),sin(a),above*.034);
      float branches=tissueField(3.8*fieldPoint);
      float ripple=sin(a*6.+above*.044+sin(a*3.+above*.076));
      float path=a*2.705634+.054*ripple+.12*branches+.021*sin(above*.56+3.*a);
      float lineDist=abs(fract(path)-.5);
      float aa=clamp(fwidth(path),.004,.42);
      float veinWidth=.012+.026*smoothstep(.2,.66,branches);
      float core=1.-smoothstep(veinWidth*.5,veinWidth+aa,lineDist);
      float fine=abs(fract(path*1.941176+.30*cos(a*5.+above*.16)+.3*branches)-.5);
      float fringe=1.-smoothstep(.005,.018+aa,fine);
      float source=smoothstep(-.4,1.5,above)*(1.-smoothstep(14.,33.,above-6.*ripple));
      float show=source*(1.-smoothstep(.075,.33,aa))*smoothstep(.21,.54,branches);
      float blood=show*(.43*core+.20*fringe+.12*(1.-smoothstep(.01,.15,lineDist)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.04,.079),blood);
      float pit=1.-smoothstep(.24,.48,tissueField(q*1.22+vec3(medium*.44)));
      float dots=pit*stomach*(1.-smoothstep(.17,.66,fwidth(above)));
      diffuseColor.rgb*=1.-dots*.165;
      float slick=smoothstep(.42,.65,medium+.12*(pores-.5));
      roughnessFactor=clamp(.21+.066*stomach-.075*slick+.036*speck,.14,.33);
      bumpHeight=.47*bumpHeight+.065*show*core-.33*dots+.082*slick;
    `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      // The far folds receive much less light in the view down the tube.
      float deep=smoothstep(7.,51.,length(vViewPosition))*insideJunction;
      outgoingLight*=mix(vec3(1.),vec3(.27,.16,.16),deep);
      #include <opaque_fragment>
    `,
        );
  };
  return lining;
}
