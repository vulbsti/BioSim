import type { VesselGraph } from "../physical/vessel-flow";
import type { Metric } from "./model";

// The general vessel layer contains the organ-specific veins too. Trace
// those walls once, using the same oriented stations as the flow map.
// No local concentration is inferred from position or vessel radius.
export const portalVeinId = "FJ1853";
export const portalParent = "portal-insulin";
export const portalSection = "vessel-wall~" + portalParent;
const source = new Set(["FJ3545", "FJ3646", "FJ3655"]); // pancreaticoduodenal veins
// A pancreatic tributary can join a much longer vessel. Only the
// portion downstream of that junction carries this illustrated release.
// Follow the same contact-checked parents used to orient the flow map.
export type IsletOutlet = { segment: number; mm: number };
// Fractions of the explanatory replay. The same interval crosses
// the junction in the magnified islet and on the whole-body wall.
export const releaseAt = 0.076,
  veinAt = 0.094,
  trunkAt = 0.15;
export function insulinSections({ segments }: VesselGraph, connected: Uint8Array, outlet?: IsletOutlet) {
  const marks = segments.map(section);
  for (const [index, s] of segments.entries()) {
    if (!connected[index] || (outlet ? index !== outlet.segment : !source.has(s.part))) continue;
    let j: number | null = index;
    while (j !== null && !marks[j] && segments[j].circuit === "portal") {
      marks[j] = 1;
      j = segments[j].parent;
    }
  }
  return marks;
}
function section(s: VesselGraph["segments"][number]) {
  switch (s.circuit) {
    case "portal":
      return s.away ? 1 : 0;
    case "venous":
      // Hepatic tributaries share a model pool until they reach the cava.
      return s.share.hepatic ? (s.part === "FJ3441" ? 2 : 6) : 0;
    case "pulmonary-arterial":
      return 2;
    case "pulmonary-venous":
      return 3;
    case "arterial":
      return s.share.peripheral ? 4 : 3;
  }
}
// The order is anatomical. The display holds one instant and spreads
// the stations out to make the short return to the heart legible. These
// are replay positions (0..1), never estimates of transit time.
export function signalStation(s: VesselGraph["segments"][number], mm: number) {
  const lerp = (a: number, b: number, lo: number, hi: number) =>
    lo + (hi - lo) * Math.max(0, Math.min(1, (mm - a) / (b - a)));
  switch (s.circuit) {
    case "portal":
      // Let the packet enter pancreatic blood before emphasizing
      // outflow. Leave a little time at the receiving liver cells.
      return mm < 0 ? lerp(-200, 0, 0.078, 0.15) : lerp(0, 180, 0.15, 0.223);
    case "venous":
      return lerp(-233, 0, 0.249, 0.385);
    case "pulmonary-arterial":
      return lerp(0, 282, 0.395, 0.49);
    case "pulmonary-venous":
      return lerp(-154, 0, 0.49, 0.578);
    case "arterial":
      return mm < 1130 ? lerp(0, 1130, 0.594, 0.815) : lerp(1130, 1870, 0.815, 0.85);
  }
}

export type SignalWall = { id: string; name: string; note: string; station?: number };

// Same channel groups as insulinVessel below. A faint neighbour supplies
// context, but cannot steal a tap intended for the highlighted circulation.
export function signalChannel(channel: number) {
  return channel === 6 ? 2 : channel === 4 ? 3 : channel;
}
export function signalWall(s: VesselGraph["segments"][number], name: string): SignalWall {
  let note: string;
  switch (s.circuit) {
    case "portal":
      note = s.away
        ? "Some insulin in portal blood enters liver cells."
        : "Blood carries insulin from the pancreas to the liver.";
      break;
    case "venous":
      note =
        s.part === "FJ3441"
          ? "Blood from the liver mixes here with other returning blood."
          : "Blood leaves the liver for the inferior vena cava.";
      break;
    case "pulmonary-arterial":
      note = "Blood carries insulin from the heart toward the lungs.";
      break;
    case "pulmonary-venous":
      note = "Blood carries insulin back from the lungs to the left atrium.";
      break;
    case "arterial":
      note =
        s.part === "FJ1932"
          ? "This artery splits to send blood toward both legs."
          : "The left ventricle sends insulin out in arterial blood.";
      break;
  }
  return { id: s.part, name, note };
}

export function insulinStep(metric?: Metric) {
  switch (metric) {
    case "release":
    case "portalInsulin":
      return 1;
    case "venousInsulin":
    case "liverInsulin":
      return 2;
    case "lungInsulin":
    case "insulin":
      return 3;
    case "action":
      return 4;
    case "mealMuscle":
      return 5;
    default:
      return 0;
  }
}

// x, y and z are portal, mixed venous and arterial levels, all relative
// to resting arterial insulin. w chooses the stage of interest.
export const insulinLight = `
#ifdef CIRCULATION
uniform vec4 hormoneLevels;
uniform float liverOut,lungLevel,signalTime,entryMm,cavaEntry,sharedPath,portalDetail;
varying float signalPosition;
// On the venous side only the inferior cava carries the heart mask.
// Cut at the actual hepatic join, never interpolate section labels
// across its long faces. The meal and insulin traces share this cut.
float bloodRoute(float hepatic){
  if(circulation.y<.5 && circulation.z<.5 && signalPosition>.23){
    if(covered>0.)return onPath>0.&&circulation.x>=cavaEntry?2.:0.;
    return onPath>=.5*hepatic?hepatic:0.;
  }
  return floor(onPath+.5);
}
vec4 inspectWall(vec3 lit,vec3 wall,vec3 signal,float edge,float major,float show){
   if(transit.w<0.){
     if(circulation.w<1.15)show*=.21;
     else if(circulation.w<2.15){
       lit=mix(wall,lit,.68)+vec3(.08,.055,.038)*edge;
       show=max(show*.61,.22+.37*major);
     }else{
       vec3 sheen=vec3(.96,.79,.55)*(.18+.62*edge);
       lit=mix(lit,signal,.24)+sheen;
       show=max(show,.96);
     }
   }
   return vec4(lit,min(1.,show));
}
vec4 insulinVessel(vec3 baseColor, float edge, vec3 normal){
 float segment=bloodRoute(6.);
  if(sharedPath>0. && (segment==1.||segment==6.)) segment=0.;
 float cue=hormoneLevels.w;
 if(portalDetail==2. && segment==1.)return vec4(baseColor*.57,.021+.018*edge);
 if(segment<.5 || circulation.w<=0.) return vec4(baseColor*.59,.025+.027*edge);
 bool portal=segment==1.;
 bool hepatic=segment==6.;
 bool returning=segment==2.||hepatic;
 bool artery=segment==3.||segment==4.;
 bool focus=cue==0.||segment==cue||(cue==2.&&hepatic)||(cue==3.&&artery)||(cue==5.&&segment==4.);
 float level=portal?hormoneLevels.x:hepatic?liverOut:returning?hormoneLevels.y:hormoneLevels.z;
 if(artery && circulation.z<.5)level=lungLevel;
 float gain=clamp(sqrt(level*.12),0.,1.);
 // Show the receiving bed before arrival. Keep the wall distinguishable
 // behind the moving band so the crossing can be read in either direction.
 float relief=.44+.56*max(0.,dot(normal,normalize(vec3(-.43,.78,.57))));
 vec3 receiving=portal?vec3(.14,.53,.57):returning?vec3(.15,.39,.57):vec3(.58,.26,.29);
 vec3 wall=mix(.64*baseColor,receiving,.76)*relief+edge*vec3(.14,.16,.19);
 float major=smoothstep(1.,4.1,caliber);
 if(signalTime>=0.){
   float arrival=signalPosition;
   if(portal && entryMm<0. && circulation.x<0.)
     arrival=mix(${veinAt},${trunkAt},clamp(1.-circulation.x/entryMm,0.,1.));
   float age=signalTime-arrival;
   float width=portal?.015:returning?.018:.023;
   float front=1.-smoothstep(.002,width,abs(age));
   float trail=smoothstep(-width,0.,age)*(1.-smoothstep(.011,.071,age));
   float arrived=smoothstep(-width,0.,age)*(1.-smoothstep(.047,.185,age));
   float relay=1.-smoothstep(.043,.204,abs(age));
   vec3 teal=mix(vec3(.08,.86,.99),vec3(.11,.99,.69),float(portal));
   vec3 signal=teal*(.55+.44*relief+.16*edge)*(.57+.62*gain);
   vec3 lit=mix(wall,signal,.47*arrived+.53*trail)+front*vec3(.65,.58,.25)*(.58+.42*gain);
   float outline=(portal||hepatic)?.56:mix(.19,.5,major);
   float detail=portal||hepatic?1.:mix(.24,1.,major);
   float show=.042+.07*major+outline*relay+detail*(.23*arrived+.72*trail+.47*front)*(.68+.59*gain);
   if((portalDetail==1. && portal)||(portalDetail==2. && returning && circulation.z<.5)){
     // Keep a dark red lumen while the band of plasma moves past.
     vec3 wet=mix(vec3(.34,.115,.149),vec3(.88,.47,.43),edge)*(.71+.45*relief);
     vec3 flush=mix(wet,signal,.059*arrived+.14*trail)+vec3(.01,.11,.084)*front;
     if(portalDetail==2.) flush=mix(wet,vec3(.24,.69,.63)*relief,.084*arrived+.34*trail)+vec3(.014,.13,.076)*front;
     return inspectWall(flush,wet,.24*signal,edge,major,.71+.26*edge);
   }
   // Hold the selected wall in place, with the original moving band.
   // One named vessel either side supplies context at the branch.
   return inspectWall(lit,wall,signal,edge,major,show);
 }
 // Signed distance follows the wall into the portal trunk, out into
 // the liver and back through the hepatic veins. A negative station
 // moves toward the root. The period is a display convention.
 float u=fract(circulation.x/(portal?45.:124.)-mix(transit.z,transit.y,circulation.z));
 float front=smoothstep(.17,.88,u)*(1.-smoothstep(.88,.99,u));
 float line=pow(max(0.,1.-abs(u-.89)*11.),3.);
 // Preserve recognizable walls at rest. Teal increases with the
 // concentration in the parent blood pool, on the same scale for
 // usual and reduced sensitivity.
 float amount=1.-exp(-max(0.,level)/4.5);
 float detail=portal||hepatic?1.:mix(.29,1.,major);
 vec3 tint=portal?vec3(.15,1.,.71):returning?vec3(.13,.79,.96):vec3(.12,.98,.93);
 float energy=amount*(.68+.71*front+.46*line);
 vec3 color=mix(wall,tint*(.5+.67*relief+.19*edge),min(.98,energy));
 color+=vec3(.71,.74,.52)*amount*(.44*front+.9*line);
 float show=.097+.18*major+detail*(.18+.72*energy+.13*edge);
 if(cue>0.&&focus)show+=.14;
 if(cue>3.5) show*=.5;
 if(!focus) {show*=.18; color=mix(wall,color,.28);}
 return inspectWall(color,wall,tint,edge,major,show);
}
#endif
`;
