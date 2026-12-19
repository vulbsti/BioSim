import type { VesselGraph } from "../physical/vessel-flow";
import type { Metric } from "./model";

// The general vessel layer contains the organ-specific veins too. Trace
// those walls once, using the same oriented stations as the flow map.
// No local concentration is inferred from position or vessel radius.
const source = new Set(["FJ3545", "FJ3646", "FJ3655"]); // pancreaticoduodenal veins
const upstream = new Set(["FJ1853", "FJ3641", "FJ3647"]); // portal trunk, splenic and superior mesenteric
export function insulinSection(s: VesselGraph["segments"][number]) {
  switch (s.circuit) {
    case "portal":
      return s.away || source.has(s.part) || upstream.has(s.part) ? 1 : 0;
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
export function insulinStep(metric?: Metric) {
  switch (metric) {
    case "release":
    case "portalInsulin":
      return 1;
    case "liverInsulin":
      return 2;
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
uniform float liverOut;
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
 float gain=clamp(sqrt(level*.12),0.,1.);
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
