import { grid } from "./stomachVolume";

// Look through the actual wall from the current camera. The ray starts
// in the stomach's rest coordinates, so the wall and contents move with
// the same gastric wave. Lining, clumps and currents are illustrations.
export const mealInterior = `
#ifdef STOMACH
uniform highp sampler3D gastricMap;
uniform vec4 mealView;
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
vec3 mixedAt(vec3 q){
  float t=travel*1.42;
  // Local recirculation bends the pieces back from the antrum.
  vec3 a=q-vec3(48.,1154.,52.);
  float twist=.22*sin(t+.031*a.y)+.096*sin(.073*a.x+.59*t);
  q.xy+=vec2(-a.y,a.x)*twist;
  q+=vec3(5.7*sin(.72*t+.087*a.z),4.36*cos(.087*a.x+t),5.6*cos(.104*a.y-.78*t));
  return q;
}
float clump(vec3 q){
  float fine=field(.168*q+.61*field(.106*q));
  q+=1.23*sin(.4*q.zxy)+fine*2.52;
  return field((.039+.038*mealView.y)*(q-vec3(52.,1166.,41.))+.17*q.zxy*.043)+.19*(fine-.5);
}
// Positive outside the pool. The distal contents ride up into the
// pyloric canal during a contraction. When the outflow is zero the
// channel stays dry. A high load can still cover the closed ring.
float above(vec3 q,float level,float time,bool water,out vec3 flow,out float grain){
  float wave=sin(time+.069*q.x-.073*q.z)*2.7+1.8*cos(1.76*time+.17*q.z);
  float gate=stomachWave.z*smoothstep(.0,.125,transfer.z);
  float lift=(1.-smoothstep(-8.,32.,q.x))*smoothstep(.0,.008,transfer.z);
  float edge=1124.+28.*lift+4.1*gate;
  float h=q.y-max(level+wave,edge);
  flow=q;
  grain=0.;
  if(water||h>16.)return h;
  flow=mixedAt(q);
  grain=clump(flow);
  float peaks=(1.-mealView.y)*smoothstep(.43,.72,grain)*17.;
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
  float t=travel*1.42;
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
    float shine=.5+.5*sin(.24*q.x+.23*q.z-2.3*t);
    if(water){
      float textureOfWater=field(q*.138+vec3(t*.38,0.,t*.29));
      color=mix(vec3(.067,.454,.75),vec3(.289,.86,1.),.22+.25*shine+.32*textureOfWater)+.29*froth+.14*top+.146*pow(shine,14.);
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
      float density=grain+.164*(fleck-.5);
      float face=smoothstep(.486,.543,density);
      float boundary=smoothstep(.36,.51,density)-face;
      float soft=.92-.68*broken;
      vec3 broth=mix(vec3(.303,.119,.039),vec3(.79,.375,.116),.16+grain*.64+.21*shine);
      broth*=1.-.37*boundary*soft;
      vec3 piece=mix(vec3(.932,.504,.178),vec3(.995,.871,.607),smoothstep(.33,.68,base));
      if(mealView.z>.5)piece=mix(piece,vec3(.89,.284,.14),smoothstep(.59,.72,field(.066*flow+.47)));
      piece=piece*(.46+.595*lit+.35*(fleck-.5))+sheen*.153;
      color=mix(broth,piece,face*soft);
      color+=.084*(fleck-.41)+vec3(.99,.903,.74)*(.128*froth+.144*top+.32*smoothstep(.67,.83,fleck));
      color+=vec3(.87,.84,.72)*.137*pow(shine,9.)*(1.-face*soft);
    }
    color*=.80+.20*smoothstep(.841,.991,wall);
    color*=1.-.29*smoothstep(5.,51.,depth);
  }else color=lining(q,eye,depth);
  return mix(outer,color*(1.-.96*squeeze),cut*smoothstep(.84,.982,best));
}
#endif
`;
