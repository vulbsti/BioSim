import { foodLoad } from "./recipe";
import type { Vector4 } from "three";
import type { Case, Frame } from "./model";
import type { Piece } from "./explore";

// Each channel is attached to the corresponding atlas mesh. Height, phase,
// texture and brightness illustrate body-wide readings, never local speeds.
// x = appearance, y = amount or strength, z = transfer rate, w = water.
export function abdominalSignal(v: Vector4, k: Piece, id: Case, f: Frame, watch = false) {
  const food = foodLoad(f);
  const water = id === "drink",
    sat = (n: number) => Math.max(0, Math.min(1, n));
  v.set(0, 0, 0, Number(water));
  if (!water && id !== "meal") return;
  if (watch && !water) {
    // Hormone levels in all blood pools share one denominator, resting arterial blood.
    // The highlights show concentrations in their parent pool, not individual streamlines.
    if (k === "portal" || k === "mesenteric" || k === "pancreaticV")
      v.set(9, sat(f.portalInsulin / 14), sat(f.taggedPortal / 175), 0);
    if (k === "vessels") v.set(10, sat(f.insulin / 4.7), sat(f.taggedArterial / 140), 0);
    if (k === "veins" || k === "hepatic") v.set(11, sat(f.venousInsulin / 4.7), 0, 0);
    if (k === "pancreas") v.set(3, sat(f.release / 4), sat((f.release - 1) / 3), 0);
    if (k === "liver") v.set(4, sat(f.mealLiver / 26), sat(f.liverChange / 0.38), 0);
    if (k === "muscle") v.set(12, sat(f.mealMuscle / 14), sat((f.action - 1) / 2.65), 0);
    return;
  }
  if (k === "stomach")
    v.set(
      1,
      sat(water ? f.water / 1000 : food.stomach / 120),
      sat(water ? f.drinkOutflow / 46 : food.leaving / 2.6),
      +water,
    );
  if (k === "gut")
    v.set(
      2,
      sat(water ? f.intestinalWater / 310 : food.gut / 46),
      sat(water ? f.waterUptake / 20 : (food.blood + food.lymph) / 1.1),
      +water,
    );
  if (water) {
    if (k === "ureters" || k === "drainage" || k === "inflow") v.set(7, sat(f.urine / 12), 0, 1);
    if (k === "bladder") v.set(8, sat(f.bladder / 450), 0, 1);
    return;
  }
  if (k === "pancreas") v.set(3, sat(f.release / 4), sat((f.release - 1) / 3), 0);
  if (k === "liver") v.set(4, sat(f.mealLiver / 36), sat(f.liverChange / 0.38), 0);
  if (k === "portal" || k === "mesenteric") v.set(5, sat(f.taggedPortal / 150), sat(f.absorption / 1.1), 0);
  if (k === "muscle") v.set(6, sat(f.mealMuscle / 21), sat((f.action - 1) / 2.4), 0);
}

// These families are used solely to avoid compiling every switching
// experiment for every tissue. Group related organs to share programs.
// Keep the original atlas fallback in the same family as a display surface.
export function transportDefines(k: Piece) {
  if (k === "stomach" || k === "liver" || k === "bladder" || k === "pancreas") return { ABDOMINAL: 1 };
  if (k === "pituitary") return { PITUITARY: 1 };
  if (
    k === "ureters" ||
    k === "drainage" ||
    k === "inflow" ||
    k === "portal" ||
    k === "mesenteric" ||
    k === "pancreaticV" ||
    k === "vessels" ||
    k === "veins" ||
    k === "hepatic" ||
    k === "renalA"
  )
    return { CARRIER: 1 };
  return {};
}
export const transportLight = `
#ifdef BOWEL
varying vec3 motility;
#endif
uniform vec4 transfer, stomachWave;
varying float squeeze;
uniform float travel;
// The response view is shaded once. Its two translucent layers do not
// need the stomach, bowel, bladder or liver programs.
vec3 hormoneLayer(vec3 c,vec3 p,float edge,inout float alpha){
 float role=transfer.x,amount=transfer.y,rate=transfer.z;
 vec3 gold=vec3(1.,.66,.16),aqua=vec3(.27,.97,.89);
 #ifdef MUSCLE
   float limb=1.-smoothstep(774.,970.,p.y);
   float arms=smoothstep(183.,264.,abs(p.x));
   float show=max(arms,limb);
   if(show<.002){alpha=.014;return c;}
   float fieldOfStores=field(p*.092+.34*sin(p*.23));
   float storage=smoothstep(.89-.61*sqrt(amount),.97-.37*sqrt(amount),fieldOfStores)*smoothstep(0.,.095,amount);
   float activation=rate*smoothstep(.85-.56*rate,.96-.47*rate,field(.063*p+vec3(0.,.33*travel,0.)));
   alpha=(.105+.51*edge)*show+.008;
   return mix(mix(c*.83,aqua,.38*activation),gold,storage*.88);
 #else
   float vessel=role<9.5?1.:0.;
   float venous=role>10.5?1.:0.;
   float phase=role<9.5?distance(p,vec3(-16.,1186.,42.)):p.y*(venous>.5?-1.:1.);
   float crest=pow(.5+.5*cos(.079*phase+travel*2.32),2.);
   float glow=amount*(.75+.36*crest);
   alpha=min(.92,.02+glow*.55+vessel*.46+edge*.14)*mix(1.,.26,venous);
   return mix(c*.48,aqua,.26+.72*glow)+gold*(rate*.21*(1.-crest));
 #endif
}
vec3 paintTransfer(vec3 c,vec3 p,float edge,float kind,inout float alpha,vec3 normal){
 float role=transfer.x,amount=transfer.y,rate=transfer.z;
 bool water=transfer.w>.5;
 vec3 gold=vec3(1.,.66,.16),aqua=vec3(.27,.97,.89);
 vec3 food=water?vec3(.23,.78,.97):gold;
 if (role<.5) return c;
 #ifdef MUSCLE
 return mix(c,gold,.6*sqrt(amount));
 #endif
 #ifdef ABDOMINAL
 if(role<1.5){
    // Reveal the loaded part of the stomach. Preserve curvature and the outer rim.
    float t=travel*(.67+rate*.58);
    float wave=sin(.12*p.x+.084*p.z-2.3*t)+.53*sin(3.1*t+.24*p.z);
    float ripple=field(.125*p+vec3(1.7*t,0.,0.));
    float level=1117.+103.*sqrt(amount)+2.1*wave+3.*ripple;
    float wet=(1.-smoothstep(level-2.,level+2.,p.y))*smoothstep(0.,.016,amount);
    float foam=1.-smoothstep(.4,2.4,abs(level-p.y));
    float outlet=(1.-smoothstep(-18.,44.,p.x))*min(1.,rate*2.2)*stomachWave.z;
    float tint=max(wet,outlet);
    float grain=field(.48*p+vec3(.5*t,.24*t,0.)+.69*sin(p*.27));
    float island=smoothstep(.48,.77,ripple+.24*(grain-.5));
    vec3 liquid=food*(.52+.23*ripple+(water?.12:.32)*island+.11*grain)*(.57+.64*c.r)+.039*wave;
    return mix(c,liquid+c*.17+foam*.34, .84*tint*(1.-edge*.78))*(1.-1.47*squeeze);
 }
 #endif
 #ifdef BOWEL
 if(role<2.5){
    // Leave the surrounding colon quieter and translucent over the pancreas.
    if(kind>16.5){
       float over= smoothstep(1040.,1096.,p.y)*(1.-smoothstep(68.,115.,abs(p.x-10.)));
       alpha=(.74+.25*edge)*(1.-.86*over)*(water?.32:1.);
       return c*.82;
    }
    float pulse=motility.x;
    float pinch=motility.y;
    float amountHere=motility.z*sqrt(amount);
    float wet=smoothstep(.11,.79,pulse+.062*amountHere);
    float swirl=field(.14*p+vec3(.43*travel,.22*travel,0.)+.74*sin(.21*p));
    float fleck=smoothstep(.51,.82,swirl+.24*(field(.41*p+swirl)-.5));
    vec3 inner=water?food:vec3(1.,.63,.16);
    vec3 core=inner*(.59+.18*swirl+.25*fleck)*(.58+.54*c.r)+.24*c;
    float sheen=pow(max(0.,dot(normal,normalize(vec3(-.21,.27,.81)))),38.);
    vec3 surface=c*(1.-.39*pinch)+.12*sheen;
    alpha=water?.27+.55*wet:.83+.15*edge;
    return mix(surface,core,wet*(.88-.52*edge))*(1.-.36*pinch);
 }
 #endif
 #if defined(ABDOMINAL) || defined(PITUITARY)
 if(role<3.5){
    float granules=field(.122*p);
    float pulse=smoothstep(.18,.91,granules+.23*cos(18.*granules+travel*3.3));
    return mix(c,aqua*(.72+.51*pulse),(.12+.7*sqrt(rate)+.11*amount)*(.74+.22*pulse));
 }
 #endif
 #ifdef ABDOMINAL
 if(role<4.5){
    float pool=field(.084*p+.36*field(p*.31));
    float glow=smoothstep(.89-.48*sqrt(amount),.97-.44*sqrt(amount),pool);
    alpha=.58+edge*.41;
    return mix(c,gold*(.77+.23*field(.56*p)),min(.84,1.4*sqrt(amount))*glow)+gold*(rate*.086);
 }
 #endif
 #ifdef CARRIER
 if(role<5.5){
    float d=distance(p,vec3(-16.,1186.,42.));
    float path=p.y<1184.&&abs(p.x+15.)<10.?p.y-1186.:p.y<1142.?p.y-1186.:d;
    float front=pow(.5+.5*cos(path*.14-travel*(2.4+1.74*rate)),2.);
    alpha=.68+.3*sqrt(amount);
    float light=clamp(dot(normal,normalize(vec3(-.45,.73,.52))),0.,1.);
    vec3 blood=gold*(.36+.4*front+.32*light)+c*.19+vec3(.23,.1,.025)*pow(light,12.);
    return mix(c*.69, blood,smoothstep(.003,.26,amount));
 }
 if(role<7.5){
    float u=cos(.116*p.y+travel*(1.42+1.88*amount)+sign(p.x)*1.7);
    float pulse=pow(.5+.5*u,2.8);
    return mix(c*.75,gold*(1.+.24*pulse),min(1.,.12+.8*sqrt(amount)+.53*pulse));
 }
 #endif
 #ifdef ABDOMINAL
 float line=870.+36.*sqrt(amount)+.68*sin(.18*p.x+travel);
 return mix(c,gold*(.8+.35*field(p*.22)),smoothstep(0.,.08,amount)*(1.-smoothstep(line-1.,line+1.,p.y))*(1.-.6*edge)*.84);
 #else
 return c;
 #endif
}
`;
