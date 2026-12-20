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
        vec2 p = uv*vec2(67.,76.);
        vec2 base=floor(p);
        float first=8.,second=8.,tone=0.;
        for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) {
          vec2 disk=base+vec2(float(i),float(j));
          vec2 key=vec2(disk.x,mod(disk.y,76.));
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
       float scale = max(fwidth(surfaceUV.x)*67.,fwidth(surfaceUV.y)*76.);
       float resolve=(1.-smoothstep(.17,.54,scale))*(1.-smoothstep(.84,.985,surfaceUV.x));
       float seam=1.-smoothstep(.0,.105,cell.x);
       float relief=exp(-3.6*cell.y);
       bumpHeight+=resolve*(.60*relief-.20*seam);
       diffuseColor.rgb*=1.+resolve*(.22*(cell.z-.5)-.225*seam+.08*relief);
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
