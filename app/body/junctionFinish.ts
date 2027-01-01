import * as T from "three";
import { tissue, sin } from "./tissue";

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

// A clear film above the meniscus. A bright crescent and the shaded
// underside follow the normal as a bubble moves. Let the liquid show
// through the middle and keep the scene's focus opacity.
export function foamSkin() {
  const bubble = new T.MeshStandardMaterial({
    color: 0xfff6e0,
    transparent: true,
    opacity: 0.95,
    roughness: 0.12,
    depthWrite: false,
  });
  bubble.customProgramCacheKey = () => "inlet-froth";
  bubble.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec3 eyeDir=normalize(vViewPosition);
      vec3 shiny=reflect(-eyeDir,normal);
      float cosine=clamp(dot(eyeDir,normal),0.,1.);
      float rim=1.-smoothstep(.015,.48,cosine);
      float glint=pow(max(dot(shiny,normalize(vec3(-.42,.65,.81))),0.),67.);
      float sheen=pow(max(dot(shiny,normalize(vec3(1.,-.64,.23))),0.),24.);
      float band=1.-smoothstep(.026,.17,abs(shiny.y-.58));
      float light=clamp(1.7*glint+.62*sheen+.53*band+.33*rim*max(0.,normal.y),0.,1.);
      outgoingLight=mix(vec3(.239,.060,.006),vec3(2.,1.78,1.44),light);
      diffuseColor.a*=clamp(.046+.20*(1.-cosine)+.44*rim+.88*light,0.,1.);
      #include <opaque_fragment>
    `,
    );
  };
  return bubble;
}

export function inletLiquid(clock: { value: number }) {
  const juice = tissue(0xebb454, "fluid", 0.148, 0.74, 0.066);
  juice.vertexColors = true;
  juice.customProgramCacheKey = () => "inlet-fluid";
  const base = juice.onBeforeCompile;
  juice.onBeforeCompile = (shader, renderer) => {
    base.call(juice, shader, renderer);
    shader.uniforms.eventSecond = clock;
    shader.fragmentShader =
      "uniform float eventSecond;\n" +
      shader.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
        #include <roughnessmap_fragment>
        vec3 current=vec3(q.x,q.z,q.y*.07)+vec3(.18,-.16,.11)*eventSecond;
        float eddy=tissueField(current*.61+medium*.24);
        float fleck=tissueField(current*2.76+.66*eddy);
        float wave=sin(3.*current.x+sin(current.y*2.1)+eddy*4.1);
        bumpHeight=.186*bumpHeight+1.21*eddy+.164*wave+.26*fleck;
        diffuseColor.rgb*=.679+.32*eddy+.073*wave+.17*fleck;
        roughnessFactor=.171+.1*eddy;
      `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
        vec3 reflected=reflect(-normalize(vViewPosition),normal);
        float edgeGlow=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
        float lamp=pow(max(0.,dot(reflected,normalize(vec3(-.42,.65,.81)))),96.);
        float lamp2=pow(max(0.,dot(reflected,normalize(vec3(.74,.16,.81)))),63.);
        float tint=smoothstep(10.,38.,length(vViewPosition));
        outgoingLight*=1.-.15*tint;
        outgoingLight+=vec3(1.,.84,.65)*(.22*edgeGlow+.58*lamp+.32*lamp2);
        #include <opaque_fragment>
      `,
        );
  };
  return juice;
}
