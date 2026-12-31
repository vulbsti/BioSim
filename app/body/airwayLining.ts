import { columns, rows } from "./ciliaryStroke";
import { tissue } from "./tissue";

// Place cell borders on the membrane itself. UVs measure length and a
// fraction of a full turn. The same mosaic folds with the airway and
// continues through the back of the section without a row of loose meshes.
export function airwayLining() {
  const mat = tissue(0xc57565, "mucosa", 0.39, 0.8, 0.12);
  const start = mat.onBeforeCompile;
  const amount = { value: 0 },
    flow = { value: 0 };
  mat.customProgramCacheKey = () => "bronchiolar-epithelium";
  mat.onBeforeCompile = function (shader, renderer) {
    start.call(this, shader, renderer);
    shader.uniforms.airFill = amount;
    shader.uniforms.localFlow = flow;
    shader.fragmentShader =
      `
      uniform float airFill,localFlow;
      // Distance to a cell seam using the closest two staggered sites.
      vec3 airwayPlate(vec2 uv) {
        vec2 p = uv*vec2(${columns}.,${rows}.);
        vec2 base=floor(p);
        float first=8.,second=8.,tone=0.;
        for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) {
          vec2 disk=base+vec2(float(i),float(j));
          vec2 key=vec2(disk.x,mod(disk.y,${rows}.));
          vec3 h=fract(vec3(key.xyx)*vec3(.1031,.1030,.0973));
          h+=dot(h,h.yxz+33.33);
          h=fract((h.xxy+h.yzz)*h.zyx);
          vec2 r=disk+.18+.64*h.xy-p;
          float d=dot(r,r);
          if (d<first) { second=first; first=d; tone=h.z; }
          else second=min(second,d);
        }
        return vec3(second-first,first,tone);
      }
    ` +
      shader.fragmentShader
        .replace(
          "#include <opaque_fragment>",
          `
       // The airway is viewed almost edge-on. Keep a grazing
       // reflection from washing out the shape of the folds.
       outgoingLight -= .84 * reflectedLight.directSpecular;
       #include <opaque_fragment>
      `,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `
       vec3 cell=airwayPlate(surfaceUV);
       float scale = max(fwidth(surfaceUV.x)*${columns}.,fwidth(surfaceUV.y)*${rows}.);
       float resolve=(1.-smoothstep(.17,.54,scale))*(1.-smoothstep(.84,.985,surfaceUV.x));
       float seam=1.-smoothstep(.0,.107,cell.x+.09*(speck-.5));
       float relief=exp(-3.6*cell.y);
       bumpHeight+=resolve*(1.27*relief-.16*seam+.23*speck);
       diffuseColor.rgb*=1.+resolve*(.39*(cell.z-.5)-.24*seam+.168*relief);
       diffuseColor.rgb*=.62+.38*smoothstep(.0,.76,1.-surfaceUV.x);
       // Keep the color on the moving wall. The sign reverses with
       // local flow and the phase follows the local chamber filling.
       float theta=6.2831853*surfaceUV.y;
       float wave=surfaceUV.x-airFill*1.11+.021*sin(6.*theta+surfaceUV.x*9.)+.04*(pores-.5);
       float breath=.5+.5*cos(15.71*wave);
       float strength=clamp(abs(localFlow)*.43,0.,1.);
       float mask=smoothstep(.0,.05,surfaceUV.x)*(1.-smoothstep(.85,1.,surfaceUV.x));
       float glow=breath*breath*breath*mask*strength*(.6+.4*medium);
       vec3 guide=localFlow>0.? vec3(.14,.65,.83) : vec3(.95,.46,.069);
       diffuseColor.rgb=mix(diffuseColor.rgb,guide,.18*glow);
       totalEmissiveRadiance+=guide*.06*glow;
       #include <roughnessmap_fragment>
    `,
        );
  };
  return {
    mat,
    cue: (fill: number, rate: number) => {
      amount.value = fill;
      flow.value = rate;
    },
  };
}

// Render the moving layer itself. Ring coordinates allow the fine
// streaks to share a material speed with particles, even across replay.
export function airwayFilm(section = false) {
  const mat = tissue(0x88ccc6, "fluid", 0.31, 0.82, 0.044);
  const start = mat.onBeforeCompile,
    advance = { value: 0 };
  mat.customProgramCacheKey = () => (section ? "bronchiole-cut-gel" : "bronchiole-transport");
  mat.onBeforeCompile = function (shader, renderer) {
    start.call(this, shader, renderer);
    shader.uniforms.advance = advance;
    shader.fragmentShader =
      (section ? "#define CUT_GEL\n" : "") +
      "uniform float advance;\n" +
      shader.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
      float a=6.2831853*(6.*surfaceUV.x+advance);
      vec3 stream=vec3(sin(a),cos(a),surfaceUV.y*48.);
      float ripple=tissueField(stream*1.48+.24*medium);
      float thread=tissueField(vec3(stream.xy*5.2,stream.z*4.1)+.92*ripple+.24*medium);
      float gloss=smoothstep(.54,.78,thread);
      float highlight=smoothstep(.60,.82,ripple);
      float weight=clamp(1.-fwidth(surfaceUV.x)*95.,0.,1.);
      bumpHeight+=weight*(1.35*ripple+thread);
      diffuseColor.rgb+=vec3(.2,.38,.356)*gloss*weight;
      #ifdef CUT_GEL
        // Flatten only the material coordinates at the cut. Thin folds
        // of gel and larger streaks travel with the very same dust lane.
        float depth=(surfaceUV.y-.5)*32.;
        float drift=tissueField(vec3(stream.xy*3.36,depth*2.9));
        float warp=depth+.17*(drift-.5)+.08*(ripple-.5);
        float fibre=tissueField(vec3(stream.xy*6.12,warp*15.));
        float detail=tissueField(vec3(stream.xy*16.8,warp*25.)+.86*fibre);
        float net=smoothstep(.57,.81,fibre*.66+detail*.34);
        float edge=1.-smoothstep(.004,.07,abs(depth));
        float boundary=1.-smoothstep(.02,.14,depth+1.);
        bumpHeight+=.74*fibre+.29*detail+.63*edge;
        diffuseColor.rgb*=.45+.48*drift+.33*detail;
        diffuseColor.rgb+=vec3(.27,.58,.46)*(net+.45*edge);
        diffuseColor.a*=.64+.24*gloss+.40*net+.12*highlight+.21*edge+.18*boundary;
        totalEmissiveRadiance+=vec3(.033,.15,.135)*(.24+.64*net+.18*detail+.48*edge+.32*boundary);
      #else
        diffuseColor.a*=.4+weight*(.19+.44*gloss+.33*highlight);
      #endif
      #include <roughnessmap_fragment>
    `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      outgoingLight-=.87*reflectedLight.directSpecular;
      #include <opaque_fragment>
    `,
        );
  };
  return {
    film: mat,
    slide: (progress: number) => {
      advance.value = progress;
    },
  };
}
