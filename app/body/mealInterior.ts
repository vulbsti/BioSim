import { luminalWater } from "./luminalWater";
import { grid } from "./stomachVolume";
import type { Vector4 } from "three";
import { mouthfuls, mouthfulAt } from "./bolus";
import { smooth } from "./tissue";
import type { gastricState } from "./gastric";

// Seat the same coarse pieces in the atlas pocket. The front cut uses
// the folded FJ2564 coordinates, the separate drawing a straight axis.
// Both use the same along-pool distance, lane and remaining bulk.
export function mealSeats(
  out: Vector4[],
  load: ReturnType<typeof gastricState>,
  phase: number,
  turn?: Vector4[],
) {
  const level = 1120 + 91 * load.fill * (0.65 + 0.35 * load.fill);
  for (let i = 0; i < mouthfuls; i++) {
    const { z: distance, u, scale, spin, spread } = mouthfulAt(i, load, phase);
    const x = Math.min(87, -16 + 0.91 * distance);
    const belly = smooth(12, 52, x);
    const bottom = 1130 + 0.0055 * (x - 25) ** 2 + 4 * smooth(72, 86, x);
    const top = Math.min(1150 + 56 * belly, Math.max(1147 - 15 * smooth(0, 32, x), level - 3));
    const y = bottom + (top - bottom) * (0.42 + 0.39 * u);
    const z = 71 - 0.19 * Math.max(0, y - 1150) - 0.66 * Math.max(x - 57, 0);
    // Early pieces still have an intact face. Leave smaller, separated
    // edges in late broth, as in the enlarged outlet.
    const bulk = scale * (1.34 + 0.16 * belly) * (1 - 0.22 * spread) * smooth(0, 13, top - bottom);
    out[i].set(x, y, z, bulk);
    if (turn) {
      const a = 2.62 * i + 0.49 * Math.cos(spin) + 0.55 * Math.sin(spin + i);
      turn[i].set(Math.cos(a), Math.sin(a), spread, 0.86 + 0.27 * Math.sin(i * 1.7));
    }
  }
}

// Look through the actual wall from the current camera. The ray starts
// in the stomach's rest coordinates, so the wall and contents move with
// the same gastric wave. Lining, clumps and currents are illustrations.
export const mealInterior = `
#ifdef STOMACH
uniform highp sampler3D gastricMap;
uniform vec4 mealView;
uniform vec4 mealCurrent;
uniform vec4 mouthful[${mouthfuls}];
uniform vec4 biteTurn[${mouthfuls}];
uniform float mealCut;
const vec3 originMM=vec3(${grid.origin.map((n) => n.toFixed(1)).join(",")});
const vec3 sizeMM=vec3(${[grid.width, grid.height, grid.depth].map((n) => (grid.pitch * n).toFixed(1)).join(",")});
float cavity(vec3 p){
  return textureLod(gastricMap,(p-originMM)/sizeMM,0.).r;
}
float folds(vec3 q){
  vec3 a=q-vec3(58.,1177.,38.);
  float turn=smoothstep(1153.,1183.,q.y);
  float arc=mix(a.x,a.y,turn);
  float bend=mix(a.y,a.x,turn);
  float strand=mix(bend,.5*a.z+.63*bend,.32);
  float ridge=.69*strand+.057*arc+1.43*sin(.143*arc+.16*bend+.12*a.z)+3.83*field(.069*q);
  return pow(.5+.5*sin(ridge),1.7)+.27*sin(2.26*ridge+2.4*field(.13*q))+.43*field(q*.29);
}
vec3 lining(vec3 q,vec3 eye,float depth){
  vec3 x=vec3(1.,0.,0.),y=x.yxz,z=x.yzx;
  vec3 n=vec3(cavity(q+x)-cavity(q-x),cavity(q+y)-cavity(q-y),cavity(q+z)-cavity(q-z));
  float k=folds(q);
  vec3 w=vec3(folds(q+x)-k,folds(q+y)-k,folds(q+z)-k);
  vec3 local=normalize(n-.146*w+.056*eye);
  vec3 light=normalize(vec3(-.38,.59,.53)+.74*eye);
  float key=clamp(dot(local,light),0.,1.);
  float wet=pow(max(0.,dot(normalize(light+eye),local)),37.);
  vec3 pigment=mix(vec3(.49,.103,.082),vec3(.95,.429,.306),clamp(k*.63+.145*field(.7*q),0.,1.));
  return (pigment*(.54+.49*key)+wet*.21)*(1.-.49*smoothstep(14.,113.,depth));
}
float wetPocket(vec3 q){return cavity(q);}
${luminalWater}
// Work backwards from this point in the curved stomach to the piece
// occupying it. x decreases toward the outlet. The centre of the stream
// turns back before the margins as the ring closes.
float undoFlow(float x,float shift){
  return x/(x+(1.-x)*exp(shift));
}
vec3 mixedAt(vec3 q){
  float along=clamp((108.-q.x+.112*(1155.-q.y))/118.,0.,1.);
  float across=clamp((q.y-1118.-.11*(q.x-38.))/67.,0.,1.);
  float side=undoFlow(across,mealCurrent.z*sin(6.2831853*along));
  float center=(side-.48)/.315;
  float start=undoFlow(along,mealCurrent.x+.57*mealCurrent.y*exp(-center*center));
  vec2 shift=vec2(118.*(along-start),67.*(side-across));
  q.xy+=shift*.74;
  q.z+=.19*shift.y+.1*shift.x*cos(.12*q.y);
  return q;
}
float clump(vec3 q){
  float fine=field(.168*q+.61*field(.106*q));
  q+=1.23*sin(.4*q.zxy)+fine*2.52;
  return field((.118+.064*mealView.y)*(q-vec3(52.,1166.,41.))+.17*q.zxy*.043)+.19*(fine-.5);
}
// Find the closest visible piece along the cut ray. Only the fines
// deform with the liquid. Coarse faces can turn without stretching.
vec3 inSoup(vec3 q,vec3 eye,vec3 light,vec3 broth){
  float best=2.;
  vec3 closestFace=vec3(0.);
  float depth=0.,seed=0.,split=0.;
  vec2 axis=vec2(1.,0.);
  for(int i=0;i<${mouthfuls};i++){
    vec4 bite=mouthful[i];
    if(bite.w<.52)continue;
    vec3 d=q-bite.xyz;
    float nearFace=dot(d,eye);
    if(nearFace < -bite.w || nearFace > 32.+bite.w)continue;
    vec3 local=(d-eye*max(0.,nearFace))/bite.w;
    if(dot(local,local)>5.6)continue;
    vec4 b=biteTurn[i];
    local.xy=vec2(dot(local.xy,b.xy),dot(local.xy,vec2(-b.y,b.x)));
    // The large fragment and the torn edge have separate profiles.
    // As the bite breaks, only the smaller edge travels outwards.
    local.y+=.24*local.x*local.x+.09*sin(5.*local.x+float(i));
    local.y*=1.63*b.w;
    float flake=local.x-.87-.43*b.z;
    float face=.68*(local.x+.34);
    float r=local.y-.31+.33*b.z;
    float h=min(face*face+local.y*local.y,4.74*flake*flake+2.69*r*r)+local.z*local.z;
    if(h<best){best=h;closestFace=local;seed=float(i);depth=nearFace;axis=b.xy;split=b.z;}
  }
  if(best>=2.)return broth;
  vec3 surface=vec3(closestFace.xy,sqrt(max(0.,1.-best)));
  vec3 p=surface*1.71+vec3(2.97*seed,.4*mealCurrent.x+5.17*seed,.33*mealCurrent.y);
  float crust=field(p);
  float pore=field(p*3.88+.51*crust);
  float seam=1.-smoothstep(.035,.18,abs(surface.x-.52-.15*split+.23*(pore-.5)));
  float relief=best-.91+1.57*(crust-.5)+.65*(pore-.5)+seam*(.31+1.08*split);
  float edge=1.-smoothstep(-.24,.28,relief);
  float wall=.92*(1.-smoothstep(8.,32.,depth));
  float colour=fract(seed*.616+0.2);
  vec3 c=mix(vec3(.98,.54,.19),vec3(1.,.91,.668),colour);
  if(mealView.z>.5&&colour<.30)c=vec3(.88,.33,.12);
  c=mix(c,vec3(.53,.178,.073),.44*smoothstep(.41,.68,crust));
  surface.xy=surface.x*axis+surface.y*vec2(-axis.y,axis.x);
  vec3 normal=normalize(surface+.99*vec3(field(p+.36),field(p+.57),field(p+.23))-.47);
  float shade=max(0.,dot(normal,light));
  float glaze=pow(max(0.,dot(normal,normalize(light+eye))),31.);
  c*=.53+.51*shade+.63*(pore-.5)+.26*(crust-.5);
  c+=glaze*.37;
  return mix(broth*(1.-.24*wall*smoothstep(-.46,-.24,relief)*(1.-smoothstep(.07,.54,relief))),c,edge*wall);
}
// Positive outside the pool. The distal contents ride up into the
// pyloric canal during a contraction. When the outflow is zero the
// channel stays dry. A high load can still cover the closed ring.
float above(vec3 q,float level,float time,bool water,out vec3 flow,out float grain){
  float wave=sin(time+.069*q.x-.073*q.z)*2.7+1.8*cos(2.*time+.17*q.z);
  float gate=stomachWave.z*smoothstep(.0,.125,transfer.z);
  float lift=(1.-smoothstep(-8.,32.,q.x))*smoothstep(.0,.008,transfer.z);
  float edge=1124.+28.*lift+4.1*gate;
  float h=q.y-max(level+wave,edge);
  flow=q;
  grain=0.;
  if(water||h>16.)return h;
  flow=mixedAt(q);
  grain=clump(flow);
  float peaks=(1.-mealView.y)*smoothstep(.43,.72,grain)*8.;
  return h+3.3-peaks;
}
vec3 contents(vec3 point,vec3 eye,vec3 outer,float edge){
  // The registered first bend takes over at the end of the antrum.
  if(mealView.w>.5&&point.x<0.&&point.y<1167.&&point.x+(mealView.w>1.5?.23:.61)*(point.z-57.)<-8.)discard;
  // Reveal from the left, preserving the same points under the cursor.
  float cut=(1.-smoothstep(.037,.397,edge))*smoothstep(-4.,4.,mealCut*146.-34.-point.x);
  if(cut<.001)return outer;
  bool water=transfer.w>.5;
  float fill=stomachWave.w;
  float baseLevel=1120.+91.*fill*(.65+.35*fill);
  vec3 q=point;
  float t=mealCurrent.w;
  float depth=0.,wall=0.,best=0.,height=0.;
  float broken=mealView.y;
  float grain=0.;
  float top=0.;
  bool reached=false;
  vec3 flow=vec3(0.);
  // Leave a clear space at the rim to read the thickness of the sac.
  // Use the first and last boundaries of the same pocket. A ray through
  // the antrum cannot pick up a second loop of material behind it.
  for(int i=0;i<45;i++){
    depth+=i<5?1.62:2.94;
    q=point-eye*depth;
    float d=cavity(q);
    if(d<.835){
      if(best>.842||i>=7)break;
      continue;
    }
    best=max(best,d);
    wall=d;
    if(mealView.x<.5||d<.96||q.y>max(baseLevel+21.,1176.))continue;
    height=above(q,baseLevel,t,water,flow,grain);
    if(height>0.)continue;
    reached=true;
    break;
  }
  if(best<.84)return outer;
  // Resolve the exact liquid surface and the far wall between two
  // steps. A hard sampling interval produces stripes at grazing angles.
  float stepSize=depth>8.11?2.94:1.62;
  float lo=depth-stepSize,hi=depth;
  for(int j=0;j<4;j++){
    float mid=(lo+hi)*.5;
    vec3 s=point-eye*mid;
    bool hit;
    if(reached)hit=cavity(s)>.96&&above(s,baseLevel,t,water,flow,grain)<=0.;
    else hit=cavity(s)<.835;
    if(hit)hi=mid;
    else lo=mid;
  }
  q=point-eye*hi;
  vec3 color;
  if(reached){
    height=above(q,baseLevel,t,water,flow,grain);
    top=1.-smoothstep(.0,.55,abs(height));
    float froth=1.-smoothstep(.07,2.8,abs(height));
    float shine=.5+.5*sin(.24*flow.x+.23*flow.z-2.*t);
    if(water){
      color=acrossWater(q,eye,height,t,hi);
    }else{
      // Lit faces on the chewed pieces. The same display transition
      // that separates them in the large cutaway reduces their relief.
      vec3 x=vec3(1.18,0.,0.),y=x.yxz,z=x.yzx;
      vec3 n=vec3(clump(flow+x),clump(flow+y),clump(flow+z))-grain;
      vec3 light=normalize(vec3(-.47,.56,.67)+.27*eye);
      vec3 rough=normalize(.079*eye-n);
      float lit=clamp(dot(rough,light),0.,1.);
      float sheen=pow(max(0.,dot(rough,normalize(eye+light))),22.);
      // The dark liquid between pieces, a shaded side and a lit face
      // read at body scale. Small wet glints resolve on approach.
      float detailed=field(.62*flow+sin(.09*flow.zxy));
      float fleck=.74*field(.29*flow+.86*grain)+.26*detailed;
      float base=field(.053*flow+7.74);
      float density=grain+.182*(fleck-.5);
      float face=smoothstep(.477,.52,density);
      float boundary=smoothstep(.36,.51,density)-face;
      float soft=.53-.41*smoothstep(.24,1.,broken);
      vec3 broth=mix(vec3(.303,.119,.039),vec3(.79,.375,.116),.16+grain*.64+.21*shine);
      // Quiet the broad highlights between pieces as the meal breaks
    // up. The wet ridges still move with the same return current.
    float slurry=smoothstep(.08,1.,broken);
    float suspended=field(flow*vec3(.102,.38,.18)+grain*.55);
    broth=mix(broth,vec3(.59,.302,.116)*(.56+.64*suspended+.26*grain),.86*slurry);
    broth*=1.-.52*boundary*soft;
      vec3 piece=mix(vec3(.932,.504,.178),vec3(.995,.871,.607),smoothstep(.33,.68,base));
      if(mealView.z>.5)piece=mix(piece,vec3(.89,.284,.14),smoothstep(.59,.72,field(.066*flow+.47)));
      piece=piece*(.5+.57*lit+.31*(fleck-.5))+.197*sheen;
      color=mix(broth,piece,face*soft);
      color+=.084*(fleck-.41)+vec3(.99,.903,.74)*(.128*froth+.144*top+(.32-.13*slurry)*smoothstep(.67,.83,fleck));
      color+=vec3(.87,.84,.72)*.137*pow(shine,9.)*(1.-face*soft);
      color=inSoup(q,eye,light,color);
    }
    color*=.80+.20*smoothstep(.841,.991,wall);
    color*=1.-.29*smoothstep(5.,51.,depth);
  }else color=lining(q,eye,depth);
  return mix(outer,color*(1.-.96*squeeze),cut*smoothstep(.84,.982,best));
}
#endif
`;
