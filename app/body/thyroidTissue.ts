import * as T from "three";
import { tissue } from "./tissue";

// Voronoi-like field in local section millimetres. The enlarged amber
// pools illustrate colloid, the rims a layer of cells. Below the pixel
// scale blend to the aggregate tissue colour to avoid aliasing.
export function follicleField(time: { value: number }, output: { value: number }) {
  const m = tissue(0xbf5543, "vessel", 0.39, 3.6, 0.039);
  const prev = m.onBeforeCompile;
  m.customProgramCacheKey = () => "thyroid-follicles";
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.uniforms.hormone = output;
    s.uniforms.timeInSection = time;
    s.fragmentShader =
      "uniform float hormone,timeInSection;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    vec2 locus=posLocal.xy+vec2(.22*medium,.174*marbling)+.042*vec2(sin(q.x),sin(q.y));
    vec2 field=locus*1.92;
    float dist=10.,second=10.,seed=0.,fade=1.-smoothstep(.21,.77,fwidth(field.x)+fwidth(field.y));
    vec2 delta=vec2(0.);
    for(int i=-1;i<=1;i++){
     for(int j=-1;j<=1;j++){
       vec2 index=floor(field)+vec2(float(i),float(j));
       float toss=hashPatch(vec3(index,79.));
       vec2 space=index+vec2(.19)+vec2(toss,hashPatch(vec3(index,31.)))*.62;
       vec2 offset=field-space;
       float d=length(offset*vec2(.96,1.06));
       if(d<dist){ second=dist;dist=d;seed=toss;delta=offset; }
       else second=min(second,d);
     }
    }
    float edge=max(2.02*dist-.97+.23*seed,.084+dist-second);
    float pool=1.-smoothstep(-.2,-.09,edge);
    float boundary=1.-smoothstep(-.07,.055,edge);
    float cells=.58+.36*cos(17.*atan(delta.y,delta.x)+seed*12.);
    float chamber=tissueField(.33*posLocal+vec3(0.,5.7,0.))+.14*medium+.033*pores;
    float divider=1.-smoothstep(.002,.018,abs(chamber-.58));
    float rimshine=bumpHeight*.057+(.19+.55*seed)*smoothstep(-.48,-.14,edge);
    float lit=.4+.6*cos(timeInSection*6.-22.*seed);
    vec3 pigment=mix(vec3(.30,.035,.035),vec3(.68,.19,.124)*(.69+.3*cells),boundary);
    vec3 colloid=vec3(.89,.36,.14)*(.56+rimshine+.11*pores+.10*seed);
    pigment=mix(pigment,colloid,pool);
    pigment=mix(pigment,vec3(.58,.27,.22),divider*.72);
    // A changing band around each pool is a release cue. The anatomy
    // stays fixed as the illustrated pituitary signal changes.
    float release=clamp((hormone-.465),0.,1.1);
    float lightBand=max(0.,1.-abs(edge+.065)*5.2);
    pigment+=vec3(.83,.91,.45)*lightBand*release*release*1.93*(.66+.31*lit);
    vec3 aggregate=mix(vec3(.28,.032,.023),vec3(.87,.37,.097),release);
    diffuseColor.rgb=mix(aggregate*(.85+.22*medium+.08*pores),pigment,fade);
    float branching=1.-smoothstep(.003,.013,abs(tissueField(.182*posLocal+.087*medium)-.45));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.027,.028),.66*branching);
    totalEmissiveRadiance+=vec3(.42,.28,.056)*mix(.51,lightBand,fade)*release*release*(.73+.32*lit);
    bumpHeight+=fade*(.72*boundary-.48*pool+.09*cells*lightBand)-.32*divider+.19*branching;
    #include <roughnessmap_fragment>`,
      );
  };
  return m;
}
export function glandSurface() {
  const m = tissue(0xb04736, "vessel", 0.38, 2.21, 0.052);
  const prev = m.onBeforeCompile;
  m.customProgramCacheKey = () => "thyroid-capsule";
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
    float lobePattern=tissueField(.26*posLocal+.12*medium);
    float border=1.-smoothstep(.001,.012,abs(lobePattern-.39));
    float network=1.-smoothstep(.004,.017,abs(tissueField(posLocal*.16+.091*medium)-.62));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.24,.19),.19*border);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.092,.006,.02),.64*network);
    bumpHeight+=.43*network-.32*border+.14*sin(55.*lobePattern);
    #include <roughnessmap_fragment>
   `,
    );
  };
  return m;
}
