import type { VesselGraph } from "../physical/vessel-flow";
import type { Metric } from "./model";

// The general vessel layer contains the organ-specific veins too. Trace
// those walls once, using the same oriented stations as the flow map.
// No local concentration is inferred from position or vessel radius.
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
uniform float liverOut,lungLevel,signalTime,entryMm;
varying float signalPosition;
vec4 insulinVessel(vec3 baseColor, float edge, vec3 normal){
 float segment=floor(onPath+.5);
 float cue=hormoneLevels.w;
 if(segment<.5 || circulation.w<=0.) return vec4(baseColor*.59,.025+.027*edge);
 bool portal=segment==1.;
 bool hepatic=segment==6.;
 bool returning=segment==2.||hepatic;
 bool artery=segment==3.||segment==4.;
 bool focus=cue==0.||segment==cue||(cue==2.&&hepatic)||(cue==3.&&artery)||(cue==5.&&segment==4.);
 float level=portal?hormoneLevels.x:hepatic?liverOut:returning?hormoneLevels.y:hormoneLevels.z;
 if(artery && circulation.z<.5)level=lungLevel;
 float gain=clamp(sqrt(level*.12),0.,1.);
 // On a held picture only the leading band and the trail on the
 // connected walls are bright. Small vessels in a different bed stay dim.
 if(signalTime>=0.){
   float arrival=signalPosition;
   if(portal && entryMm<0. && circulation.x<0.)
     arrival=mix(${veinAt},${trunkAt},clamp(1.-circulation.x/entryMm,0.,1.));
   float age=signalTime-arrival;
   float width=portal?.018:returning?.021:.027;
   float front=1.-smoothstep(0.,width,abs(age));
   float trail=smoothstep(-width,0.,age)*(1.-smoothstep(.014,.115,age));
   float arrived=smoothstep(-width,0.,age)*(1.-smoothstep(.055,.24,age));
   float relief=.51+.48*max(0.,dot(normal,normalize(vec3(-.43,.78,.57))));
   vec3 wall=mix(.53*baseColor,vec3(.05,.24,.3),.52)*relief;
   vec3 teal=mix(vec3(.12,.78,.91),vec3(.31,1.,.76),float(portal));
   vec3 signal=teal*(.47+.45*relief+.19*edge)*(.48+.73*gain);
   vec3 lit=mix(wall,signal,.31*arrived+.68*trail)+front*vec3(.65,.48,.24)*(.64+.54*gain);
   float show=.073+(.17*arrived+.81*trail+.44*front)*(.72+.52*gain);
   return vec4(lit,min(1.,show));
 }
 // Signed distance follows the wall into the portal trunk, out into
 // the liver and back through the hepatic veins. A negative station
 // moves toward the root. The period is a display convention.
 float u=fract(circulation.x/(portal?45.:124.)-mix(transit.z,transit.y,circulation.z));
 float front=smoothstep(.17,.88,u)*(1.-smoothstep(.88,.99,u));
 float line=pow(max(0.,1.-abs(u-.89)*11.),3.);
 float light=.49+.45*max(0.,dot(normal,normalize(vec3(-.47,.55,.7))));
 vec3 tint=portal?vec3(.39,1.,.86):returning?vec3(.16,.67,.77):vec3(.23,.94,.92);
 vec3 wall=mix(baseColor*.33,vec3(.06,.22,.26),.51)*(.64+.31*light);
 float energy=(.24+.65*front+.47*line)*gain;
 vec3 color=wall+tint*(.23+energy+.13*edge)+vec3(.47,.14,.08)*line*gain;
 float show=(portal?.58:returning?.22:.28)+energy*.58+.14*edge;
 if(cue>0.&&focus)show+=.14;
 if(cue>3.5) show*=.58;
 if(!focus) {show*=.18; color=mix(wall,color,.34);}
 return vec4(color,clamp(show,0.,1.));
}
#endif
`;
