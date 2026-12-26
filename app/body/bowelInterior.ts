import { luminalWater } from "./luminalWater";
import { gutGrid } from "./bowelVolume";
import { squeezeSeconds } from "./gastric";

// The surface moves around the same atlas coordinates as the cut.
// Stop at the far wall of this coil, even when another loop sits
// directly behind it. Folds and pockets resolve local mixing only.
export const bowelInterior = `
#ifdef BOWEL
uniform highp sampler3D bowelMap;
uniform float bowelCut;
uniform bool showKidneys;
uniform vec4 pocket;
vec4 loopAt(vec3 q){
 const vec3 origin=vec3(${gutGrid.origin.map((n) => n.toFixed(1)).join(",")});
 const vec3 span=vec3(${[gutGrid.width, gutGrid.height, gutGrid.depth].map((n) => (gutGrid.pitch * n).toFixed(1)).join(",")});
 return textureLod(bowelMap,(q-origin)/span,0.);
}
float loopPhase(vec4 m){
 vec2 axis=m.gb*255.-128.;
 return dot(axis,axis)>1.e-4?atan(axis.y,axis.x):0.;
}
float ridgeAt(vec3 q,vec4 m){
 // The folds are rooted in the far wall. The fine ripples
 // run across the length of each bend, even as it turns.
 float u=loopPhase(m);
 float arch=u*14.+1.36*field(.19*q)+.17*sin(q.z*.36);
 return pow(.5+.5*cos(arch),2.6)+.21*field(.73*q);
}
float levelIn(vec3 q,vec4 m,float t,float turn){
 float y=(m.a*255.-128.)/6.;
 float crest=sin(turn*2.)*cos(t*2.+.019*q.x-.013*q.y+.01*q.z);
 float rolling=cos(turn-t+4.91);
 float pools=1.-smoothstep(.36,.72,field(q*.031+.095*crest));
 // The first bend receives a portion with the stomach wave.
 // Subsequent contractions alternate between neighboring rings.
 float first=(1.-smoothstep(-61.,0.,q.x))*smoothstep(1081.,1120.,q.y);
 float delivery=sqrt(stomachWave.z)*first;
 float fill=mix(pocket.x,delivery,first);
 float height=-13.5+20.*fill+mix(3.4*crest+2.8*rolling,10.*rolling,first);
 return y-height+11.*pools+1.52*sin(q.x*.37+1.8*t+q.z*.17);
}
vec3 mucosaIn(vec3 q,vec3 eye,float depth){
 vec3 x=vec3(1.,0.,0.),y=x.yxz,z=x.yzx;
 vec4 m=loopAt(q),a=loopAt(q+x),b=loopAt(q+y),c=loopAt(q+z);
 vec3 grad=vec3(a.r-loopAt(q-x).r,b.r-loopAt(q-y).r,c.r-loopAt(q-z).r);
 float ridge=ridgeAt(q,m);
 vec3 slopes=vec3(ridgeAt(q+x,a),ridgeAt(q+y,b),ridgeAt(q+z,c))-ridge;
 vec3 n=normalize(grad-.318*slopes+.018*eye);
 vec3 light=normalize(vec3(-.45,.68,.53)+.52*eye);
 float lit=max(dot(light,n),0.),gloss=pow(max(dot(normalize(light+eye),n),0.),28.);
 vec3 wall=mix(vec3(.44,.084,.074),vec3(1.,.417,.269),.47*ridge+.46*field(.164*q));
 return (wall*(.45+.52*lit)+.18*gloss)*(1.-.41*smoothstep(9.,38.,depth));
}
float wetPocket(vec3 q){return loopAt(q).r;}
${luminalWater}
float mealGrain(vec3 q,float t,float u,float turn) {
 // Short reversals at neighboring rings, with a smaller
 // advancing component. This field repeats every mixing cycle.
 float s=u+.42*sin(t*2.+.039*q.z)*sin(2.*u)-t;
 vec3 local=vec3(3.6*cos(s),3.6*sin(s),.089*q.z+.19*q.x);
 return field(.116*q+local+.22*sin(q*.41)+.32*turn);
}
vec3 intestinalPool(vec3 q,vec3 eye,vec4 m,float t,float depth){
 float u=loopPhase(m),level=levelIn(q,m,t,u);
 if(transfer.w>.5) return acrossWater(q,eye,level,t,depth)*(1.-.33*smoothstep(6.,31.,depth));
 float shine=.5+.5*sin(.32*q.x+q.z*.47-2.*t+.77*sin(3.*u));
 float rim=1.-smoothstep(.02,1.65,abs(level));
 float seam=1.-smoothstep(.0,.43,abs(level));
 float curl=sin(2.*u)*cos(2.*t)+.56*cos(t-u);
 float grain=mealGrain(q,t,u,curl);
 float grain2=field(.596*q+1.42*grain+vec3(.32*curl,0.,.5*shine));
 vec3 c;
 {
   // Vary the texture by stores in the whole intestine. Colors
   // distinguish soft food fragments and suspended lipid droplets.
   float pieces=smoothstep(.514,.697,grain+.313*(grain2-.5));
   float oil=smoothstep(.811,.863,grain2+.072*shine)*pocket.z;
   vec3 broth=mix(vec3(.386,.146,.027),vec3(.838,.461,.155),.67*grain+.33*grain2);
   vec3 clump=mix(vec3(.964,.846,.572),vec3(.93,.437,.197),smoothstep(.49,.76,grain2)*pocket.y);
   float speck=field(1.12*q+1.45*grain);
   float drop=smoothstep(.62,.76,speck+.36*(grain2-.48));
   vec3 x=vec3(.39,0.,0.),y=x.yxz,z=x.yzx;
   vec3 n0=vec3(mealGrain(q+x,t,u,curl),mealGrain(q+y,t,u,curl),mealGrain(q+z,t,u,curl))-grain;
   vec3 local=normalize(.076*eye-n0);
   vec3 light=normalize(vec3(-.33,.67,.61)+.35*eye);
   float key=max(0.,dot(light,local));
   float wet=pow(max(0.,dot(normalize(eye+light),local)),21.);
   c=mix(broth,clump,pieces*.93)*(.59+.45*key+.123*grain2+.05*shine);
   c+=.129*wet+oil*vec3(.19,.28,.204)+drop*vec3(.086,.065,.03);
 }
 c+=vec3(1.,.949,.793)*(.135*rim+.105*seam+.064*pow(shine,18.));
 return c*(.684+.305*smoothstep(.84,1.,m.r))*(1.-.4*smoothstep(6.,31.,depth));
}
vec3 alongCoil(vec3 p,vec3 eye,vec3 outer,float edge,inout float alpha){
 // See through the upper coils toward the kidneys. Keep enough wall
 // below them for the blue pockets to read as liquid inside a tube.
 // In the urinary overview keep the inlet and renal silhouettes legible.
 // Selecting Intestine restores every pocket and the full wall.
 float mid=smoothstep(910.,970.,p.y)*(1.-smoothstep(1005.,1065.,p.y));
 if(showKidneys)alpha=.067+.35*mid+.078*edge;
 float opening=smoothstep(-3.,3.,bowelCut*213.-96.-p.x);
 float cut=opening*(1.-smoothstep(.104,.586,edge));
 if(cut<.001)return outer;
 const float dt=1.42;
 float depth=0.,best=0.;
 float t=6.2831853*travel/${squeezeSeconds.toFixed(2)};
 vec3 q=p;
 bool fluid=false;
 for(int i=0;i<32;i++){
   depth+=dt;
   q=p-eye*depth;
   vec4 m=loopAt(q);
   if(m.r<.772){
     if(best>.779||i>2)break;
     continue;
   }
   best=max(best,m.r);
   if(pocket.w<.5||m.r<.947)continue;
   if(levelIn(q,m,t,loopPhase(m))<=0.){fluid=true;break;}
 }
 if(best<.78)return outer;
 float lo=depth-dt,hi=depth;
 for(int i=0;i<4;i++){
   float mid=.5*(lo+hi);
   q=p-eye*mid;
   vec4 m=loopAt(q);
   bool hit=fluid?(m.r>.947&&levelIn(q,m,t,loopPhase(m))<=0.):m.r<.772;
   if(hit)hi=mid;
   else lo=mid;
 }
 q=p-eye*hi;
 vec3 color=fluid?intestinalPool(q,eye,loopAt(q),t,hi):mucosaIn(q,eye,hi);
 float rim=smoothstep(.774,.965,best);
 if(showKidneys&&fluid)alpha=mix(alpha,.112+.64*mid,rim*cut);
 float lip=opening*(1.-rim)*.198;
 return mix(outer+lip*vec3(.95,.467,.323),color*(1.-.47*motility.y),rim*cut);
}
#endif
`;
