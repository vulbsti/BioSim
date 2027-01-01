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
#ifdef URINARY_TUBE
 varying vec3 surge,radial;
#endif
#ifdef BOWEL
varying vec3 motility;
#endif
uniform vec4 transfer, stomachWave;
#ifdef MUSCLE
uniform vec4 musclePhase;
uniform float extraStore;
#endif
uniform float portion;
varying float squeeze;
uniform float travel;
// The response view is shaded once. Its two translucent layers do not
// need the stomach, bowel, bladder or liver programs.
vec3 hormoneLayer(vec3 c,vec3 p,float edge,vec3 axis,float shadow,bool selected,inout float alpha){
 float role=transfer.x,amount=transfer.y,rate=transfer.z;
 vec3 gold=vec3(1.,.66,.16),aqua=vec3(.27,.97,.89);
 #ifdef MUSCLE
  // The pancreas, liver and arterial tree stay in view through the
  // trunk. Reveal striated tissue across the limbs even at rest.
  float limb=1.-smoothstep(755.,954.,p.y);
  float arms=smoothstep(140.,214.,abs(p.x))*(1.-smoothstep(1300.,1410.,p.y));
  float show=selected?1.-smoothstep(1448.,1508.,p.y):max(arms,limb);
  if(show<.002){if(selected)discard;alpha=.014;return c;}
  vec3 transverse=p-axis*dot(p,axis);
  // These bundles register to the muscle surface at every zoom. Wide
// bands carry the signal when a thigh spans only a few dozen pixels.
// The two mappings read different state variables and never mix.
float band=field(.020*transverse+.0038*p);
float fibrils=field(.105*transverse+.008*p+.56*band);
float grain=field(.425*transverse+.023*p+.32*fibrils);
float well=.72*band+.28*fibrils;
float stores=field(.064*transverse+.017*p+.61*fibrils);
float response=smoothstep(.79-.55*rate,.89-.55*rate,well)*smoothstep(.0,.18,rate);
float saved=smoothstep(.849-.69*sqrt(amount),.924-.69*sqrt(amount),.46*stores+.54*band)*smoothstep(0.,.05,amount);
bool effect=transfer.w==4.;
bool saving=transfer.w==5.;
bool upstream=transfer.w==1.||transfer.w==2.;
float lit=saving?saved:response;
float strength=saving?smoothstep(0.,.69,sqrt(amount)):rate;
float sheath=smoothstep(.7,.84,grain+.15*(fibrils-.5));
vec3 tissue=c*(.7+.48*band+.39*fibrils);
tissue=mix(tissue,vec3(.87,.6,.51),.42*sheath);
vec3 purple=mix(vec3(.445,.123,.97),vec3(.87,.6,1.),.64*fibrils+.18*grain);
vec3 hue=saving?mix(vec3(1.,.44,.04),vec3(1.,.88,.32),fibrils):purple;
float strengthAt=lit*(.44+.76*strength);
vec3 tint=mix(tissue,hue,clamp(strengthAt,0.,1.));
 if(musclePhase.w>=0.){
   // Stagger the reveal across registered bundles. The field is a visual
   // key to a whole-muscle response, never an estimate for one fibre.
   float signal=musclePhase.x;
   float carriers=musclePhase.y;
   float crossed=musclePhase.z;
   float stored=musclePhase.w;
   float bundleField=clamp(.64*band+.36*fibrils,0.,1.);
   float turn=clamp(.82-.74*bundleField+.13*(grain-.5),.1,.8);
   float bound=smoothstep(turn-.09,turn+.12,signal)*(1.-carriers);
   float ready=smoothstep(turn-.10,turn+.16,carriers);
   float entry=smoothstep(turn-.09,turn+.19,sqrt(crossed));
   vec3 waking=mix(tissue,aqua,.88*bound);
   float pattern=smoothstep(.69-.42*rate,.86-.42*rate,well);
   float load=ready*(.27+.73*pattern)*smoothstep(0.,.12,rate);
   waking=mix(waking,purple,load);
   waking=mix(waking,vec3(1.,.72,.13),entry*(.44+.56*pattern));
   // Highlight the pool even at early minutes when very little has
   // accumulated. Leave fibres unmarked when the pool is empty.
   float reserve=pow(amount*(1.-extraStore),.25);
   float grains=smoothstep(.76-.48*reserve,.90-.48*reserve,.58*stores+.42*band)*smoothstep(0.,.12,reserve);
   // In a paired study only, distinguish extra glucose in either
   // body. The exact amount is given next to the matched fibre.
   vec3 pool=mix(tissue,mix(gold,vec3(1.,.88,.31),grain),grains);
   if(extraStore>0.){
     float more=pow(amount*extraStore,.25);
     float extra=smoothstep(.76-.52*more,.88-.52*more,.56*fibrils+.44*grain);
     extra*=smoothstep(.0,.14,more)*(1.-smoothstep(.03,.35,grains));
     pool=mix(pool,vec3(.11,.92,1.),extra);
     grains=max(grains,extra);
   }
   tint=mix(waking,pool,stored);
   lit=mix(max(max(bound,load),entry),grains,stored);
   strength=lit;
 }
float shine=.69+.32*grain+.12*fibrils+.18*edge;
alpha=(.39+.21*edge+.33*lit+.055*strength)*show*(upstream?.22:effect||saving?1.:.47)+.008;
if(selected)alpha=(.85+.14*lit)*show;
return tint*shine*(1.-.49*shadow)+vec3(.15,.12,.165)*edge;
#else
   float vessel=role<9.5?1.:0.;
   float venous=role>10.5?1.:0.;
   // While the vessel graph is unavailable only show the pool level.
   float crest=.42;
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
    vec3 inner=water?food:portion>1.5?vec3(.78,.99,.61):portion>.5?vec3(1.,.51,.41):vec3(1.,.63,.16);
    vec3 core=inner*(.59+.18*swirl+.25*fleck)*(.58+.54*c.r)+.24*c;
    float sheen=pow(max(0.,dot(normal,normalize(vec3(-.21,.27,.81)))),38.);
    vec3 surface=c*(1.-.39*pinch)+.12*sheen;
    if(water){
      // The wall is a window onto the kidneys. Cool highlights on the
      // contracting coils show the still unabsorbed volume in front.
      float load=sqrt(amount);
      surface=mix(surface,food*(.28+.42*swirl+.23*fleck),.66*load);
      core+=food*.21*load;
      alpha=.25+.23*load+.45*wet;
    }else alpha=.83+.15*edge;
    return mix(surface,core,wet*(.88-.52*edge))*(1.-.36*pinch);
 }
 #endif
 #if defined(ABDOMINAL) || defined(PITUITARY)
 if(role<3.5){
    float granules=field(.122*p);
    float pulse=smoothstep(.18,.91,granules+.23*cos(18.*granules+travel*3.3));
    #ifdef PANCREAS
       // Let the gland texture and its lobules show between release sites.
       float islet=smoothstep(.55,.82,granules+.113*pulse);
       vec3 glandBase=mix(c,c*vec3(.65,1.26,1.1)+aqua*.12,amount);
       return mix(glandBase,aqua*(.58+.45*pulse),(.08+.55*sqrt(rate)+.18*amount)*(.16+.84*islet));
     #else
       return mix(c,aqua*(.72+.51*pulse),(.12+.7*sqrt(rate)+.11*amount)*(.74+.22*pulse));
     #endif
 }
 #endif
 #ifdef ABDOMINAL
 if(role<4.5){
    if(portion>.5) gold=vec3(1.,.54,.42);
    float pool=.84*field(.071*p+.36*field(p*.31))+.16*field(.39*p);
    float glow=smoothstep(.89-.48*sqrt(amount),.97-.44*sqrt(amount),pool);
    alpha=.58+edge*.41;
    // Stored meal material is cumulative. Retain tissue shading under
       // it, in contrast to the travelling pulses on incoming branches.
       vec3 stain=gold*(.27+.65*c.r+.18*field(.56*p));
       return mix(c,stain,min(.64,1.15*sqrt(amount))*glow)+gold*(rate*.073);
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
 #ifdef URINARY_TUBE
 if(role<7.5){
    float wet=surge.x,pressed=surge.y,branch=1.-smoothstep(-.76,.04,surge.z);
    vec3 key=normalize(vec3(-.72,.51,.57));
    float grain=field(.92*p+.31*field(.22*p));
    float mottled=field(.38*p+grain*.43);
    float run=surge.z*212.;
    float theta=atan(radial.z,radial.x+.00001);
    float stem=sin(theta*2.+.077*run+.31*sin(.64*run+grain*1.17));
    float twig=sin(theta*5.+.77*run+1.48*grain+.66*sin(.4*run+theta*4.));
    float fibers=cos(theta*44.+.38*run+grain*5.);
    float detail=(1.-branch)*(1.-smoothstep(.12,.9,fwidth(run)));
    float vine=1.-smoothstep(.014,.078+.53*fwidth(stem),abs(stem));
    float capillary=(1.-smoothstep(.01,.065+.67*fwidth(twig),abs(twig)))*(1.-abs(stem));
    float fine=field(p*5.7+grain*.92);
    vec3 N=normalize(normal+vec3(grain-.5,fine-.5,mottled-.5)*(.16*detail));
    float light=clamp(.47+.53*dot(key,N),0.,1.);
    vec3 wall=mix(vec3(.51,.165,.143),vec3(1.,.638,.444),.29+.55*mottled+.23*grain);
    wall+=vec3(.093,.071,.067)*(fine-.5+.37*fibers)*detail;
    wall=mix(wall,c,.21+.25*branch)*(1.-.42*pressed);
    vec3 amber=vec3(1.13,.614,.076)+vec3(.07,.14,.026)*grain;
    float tint=step(.00001,amount)*(.10+.176*sqrt(amount)+.24*branch);
    wall=mix(wall,amber,min(.97,tint+.67*wet));
    wall=mix(wall,vec3(.48,.071,.053),(.55*vine+.38*capillary)*detail*(1.-.4*wet));
    wall*=vec3(.35,.17,.14)+vec3(.78,.93,.95)*light;
    wall+=vec3(.19,.065,.025)*wet*(1.-.67*edge);
    vec3 halfVector=normalize(key+vec3(0.,0.,1.));
    float spec=max(0.,dot(N,halfVector));
    float glint=.33*pow(spec,15.)+.64*pow(spec,63.);
    wall+=vec3(.85,.87,.87)*glint*(.52+.32*fine);
    wall+=vec3(.42,.31,.27)*edge*(.33+.67*light);
    // Retain contrast at the much smaller scale of the whole body.
    return mix(wall+vec3(.144,.129,.049)*(.35+wet),wall,detail);
 }
 #endif
 #endif
 #ifdef ABDOMINAL
 // Urine is enclosed by the expanding wall. Its amber tint shows
 // through the tissue across the sac, with the edge left readable.
 float depth=1.-smoothstep(.14,1.,edge);
 float film=field(.22*p+.18*field(.12*p));
 float held=smoothstep(0.,.06,amount)*(.57+.31*sqrt(amount));
 return mix(c,gold*(.71+.39*film),held*(.25+.75*depth));
 #else
 return c;
 #endif
}
`;
