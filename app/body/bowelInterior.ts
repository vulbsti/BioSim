import { luminalWater } from "./luminalWater";
import { gutGrid } from "./bowelVolume";
import { ringRange } from "./gutWaves";
import { squeezeSeconds } from "./gastric";

const early = ringRange("jejunum")!,
  late = ringRange("ileum")!;
const bends = early.end - early.start + late.end - late.start;

// The surface moves around the same atlas coordinates as the cut.
// Stop at the far wall of this coil, even when another loop sits
// directly behind it. Folds and pockets resolve local mixing only.
export const bowelField = `
uniform highp sampler3D bowelMap;
uniform vec4 pocket;
uniform vec2 passage;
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
// Follow the order of the contours, never world height. At the
// jejunum/ileum join the last and first contour have the same station.
// Spreading and thinning are broad display gradients. There is one
// intestinal inventory and no measurement for an individual turn.
float loadInTurn(float ring){
 float along=ring<${late.start}. ? max(0.,ring-${early.start}.) :
              ring-${late.start}.+${early.end - early.start}.;
 float s=along/${bends}.;
 float front=.12+1.12*passage.x;
 float tail=-.16+.94*passage.y;
 float reach=1.-smoothstep(front-.16,front+.16,s);
 float clear=smoothstep(tail-.16,tail+.18,s);
 return reach*mix(.24,1.,clear);
}
float levelIn(vec3 q,vec4 m,float t,float turn,float share){
 float y=(m.a*255.-128.)/6.;
 float crest=sin(turn*2.)*cos(t*2.+.019*q.x-.013*q.y+.01*q.z);
 float rolling=cos(turn-t+4.91);
 float pools=1.-smoothstep(.36,.72,field(q*.031+.095*crest));
 // The first bend receives a portion with the stomach wave.
 // Subsequent contractions alternate between neighboring rings.
 float first=(1.-smoothstep(-61.,0.,q.x))*smoothstep(1081.,1120.,q.y);
 float delivery=sqrt(stomachWave.z)*first;
 float fill=mix(min(1.,pocket.x*(1.3-.28*passage.x))*share,delivery,first);
 float height=-13.5+20.*fill+mix(3.4*crest+2.8*rolling,10.*rolling,first);
 return y-height+11.*pools+1.52*sin(q.x*.37+1.8*t+q.z*.17)
        +15.*(1.-smoothstep(0.,.25,fill));
}
// The two wave components describe a circle. Project its change onto
// the tangent to recover the forward direction even at a phase wrap.
vec3 alongPocket(vec3 p,vec4 m){
 vec3 x=vec3(1.6,0.,0.),y=x.yxz,z=x.yzx;
 vec2 cycle=m.gb-vec2(128./255.);
 vec2 tangent=vec2(-cycle.y,cycle.x);
 vec3 delta=vec3(dot(tangent,loopAt(p+x).gb-loopAt(p-x).gb),
                 dot(tangent,loopAt(p+y).gb-loopAt(p-y).gb),
                 dot(tangent,loopAt(p+z).gb-loopAt(p-z).gb));
 return delta*inversesqrt(max(.00001,dot(delta,delta)));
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
// The open coil integrates this field along each ray. The transverse
// section samples it on the actual plane of the selected ring.
vec3 chymeAt(vec3 q,vec4 layer,vec3 axis,float t,float roll,float crest,out float soft,out float pulp,out float fleck){
   // A short return near the wall opposes the motion in the middle.
   float y=(layer.a*255.-128.)/6.;
   float shear=.47+.53*cos(.34*y);
   float flow=(3.9*roll+1.61*crest)*(1.73*shear-.59);
   vec3 carried=q-flow*axis+vec3(.42*sin(t+.36*q.y),.82*shear*crest,.39*cos(.38*q.x+t));
   float grain=field(.22*carried+.18*sin(.67*carried));
   fleck=field(.68*carried+.44*grain);
   soft=smoothstep(.601,.73,grain+.18*(fleck-.5));
   pulp=smoothstep(.723,.815,fleck+.21*(grain-.56));
   vec3 broth=mix(vec3(.425,.192,.053),vec3(.788,.476,.185),.72*grain+.28*fleck);
   vec3 piece=mix(vec3(.919,.78,.503),vec3(.83,.371,.174),pocket.y*smoothstep(.34,.73,fleck));
   return mix(broth,piece,.91*soft)+pulp*vec3(.193,.158,.105);
}
`;
export const bowelInterior = `
#ifdef BOWEL
uniform float bowelCut,ringAt;
varying float contour;
uniform bool showKidneys;
${bowelField}
float wetPocket(vec3 q){return loopAt(q).r;}
${luminalWater}
// Integrate from the cut to the far lining of this turn. A partly
// filled sample contributes gradually, even at the edge of a fold.
vec3 pocketContents(vec3 p,vec3 eye,vec3 wall,float depth,float t,out float throughDrink){
 throughDrink=0.;
 bool drink=transfer.w>.5;
 float share=loadInTurn(contour);
 vec2 liquid=vec2(0.);
 float ds=clamp((depth-1.)/17.,.78,1.46);
 vec3 center=p-eye*(depth*.51);
 vec4 base=loopAt(center);
 vec3 axis=alongPocket(center,base);
 float u=loopPhase(base);
 float roll=sin(2.*u)*sin(2.*t+.019*center.x-.013*center.y+.01*center.z);
 float crest=sin(4.*u-t+.93*roll);
 float remaining=1.,lastFill=-1.,lastLine=0.,lastMask=0.;
 vec2 film=vec2(0.);
 vec3 color=vec3(0.);
 for(int i=0;i<31;i++){
   float s=1.+ds*(float(i)+.5);
   if(s>depth||remaining<.018)break;
   vec3 q=p-s*eye;
   vec4 layer=loopAt(q);
   float at=loopPhase(layer);
   float line=levelIn(q,layer,t,at,share);
   float filled=1.-smoothstep(-1.06,.86,line);
   float mask=smoothstep(.83,.99,layer.r);
   float wet=mask*filled;
   if(drink){
     liquid+=ds*wet*vec2(s,1.);
     continue;
   }
   // A grazing ray can cross the free surface in less than a step.
   // Interpolate the crossing and weight by the change in coverage.
   if(lastFill>=0.){
     float where=abs(line-lastLine)<.001?.5:clamp(line/(line-lastLine),0.,1.);
     film+=remaining*abs(filled-lastFill)*mix(mask,lastMask,where)*vec2(s-ds*where,1.);
   }
   lastFill=filled;
   lastLine=line;
   lastMask=mask;
   if(wet<.001)continue;

   float soft,pulp,fleck;
   vec3 lit=chymeAt(q,layer,axis,t,roll,crest,soft,pulp,fleck);
   float opacity=1.-exp(-wet*ds*(.096+.221*soft+.25*pulp+.045*pocket.y));
   color+=remaining*opacity*lit*(1.-.41*smoothstep(2.,19.,s));

   color+=vec3(.186,.137,.039)*pocket.z*remaining*wet*smoothstep(.79,.94,fleck)*.53;
   remaining*=1.-opacity;
 }
 if(drink){
   if(liquid.y<.025)return wall;
   // Estimate the front of the pocket from the depth-weighted center.
   // A thin edge admits more of the unshifted lining.
   float d=max(1.,liquid.x/liquid.y-.5*liquid.y);
   vec3 q=p-eye*d;
   vec4 m=loopAt(q);
   vec3 water=acrossWater(q,eye,levelIn(q,m,t,loopPhase(m),share),t,d)*(1.-.33*smoothstep(6.,31.,d));
   throughDrink=1.-exp(-.63*liquid.y);
   return mix(wall,water,throughDrink);
 }
 vec3 skin=p-eye*film.x/max(.0001,film.y);
 float swirl=.41*skin.z+.26*skin.x+2.*roll;
 float ripple=.5+.5*cos(6.*u-t+swirl+1.85*field(.33*skin+.48*crest));
 float shine=(.083+.31*pow(ripple,6.))*(1.-exp(-1.35*film.y));
 return color+remaining*wall+vec3(1.,.97,.885)*shine;
}
// Fade only rays that continue towards a kidney or bladder. The soft
// bounds follow the atlas in mm, so the window moves as the body turns.
float clearance(vec3 q,vec3 eye,vec3 halfSize) {
  vec3 a=q/halfSize, d=normalize(eye/halfSize);
  return length(a-d*max(0.,dot(a,d)));
}
vec3 alongCoil(vec3 p,vec3 eye,vec3 outer,float edge,inout float alpha){
 float clear=1.;
 if(showKidneys){
   float lower=clearance(p-vec3(0.,889.,-8.),eye,vec3(34.,20.,36.));
   float right=clearance(p-vec3(-58.,1097.,-12.),eye,vec3(31.,54.,26.));
   float left=clearance(p-vec3(61.,1112.,-20.),eye,vec3(30.,56.,24.));
   clear=smoothstep(.9,1.33,min(lower,min(left,right)));
   alpha=.052+.69*clear+.091*edge;
 }
 float opening=smoothstep(-3.,3.,bowelCut*213.-96.-p.x);
 float cut=opening*(1.-smoothstep(.104,.586,edge));
 if(cut<.001)return outer;
 const float dt=1.42;
 float depth=0.,best=0.;
 float t=6.2831853*travel/${squeezeSeconds.toFixed(2)};
 vec3 q=p;
 for(int i=0;i<32;i++){
   depth+=dt;
   q=p-eye*depth;
   vec4 m=loopAt(q);
   if(m.r<.772){
     if(best>.779||i>2)break;
     continue;
   }
   best=max(best,m.r);
 }
 if(best<.78)return outer;
 float lo=depth-dt,hi=depth;
 for(int i=0;i<4;i++){
   float mid=.5*(lo+hi);
   q=p-eye*mid;
   vec4 m=loopAt(q);
   if(m.r<.772)hi=mid;
   else lo=mid;
 }
 q=p-eye*hi;
 float throughDrink=0.;
 vec3 color=mucosaIn(q,eye,hi);
 if(pocket.w>.5)color=pocketContents(p,eye,color,hi,t,throughDrink);
 float rim=smoothstep(.774,.965,best);
 if(showKidneys)alpha=mix(alpha,.10+.876*clear,rim*cut*throughDrink);
 float lip=opening*(1.-rim)*.198;
 return mix(outer+lip*vec3(.95,.467,.323),color*(1.-.47*motility.y),rim*cut);
}
#endif
`;
