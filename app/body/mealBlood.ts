import type { VesselGraph } from "../physical/vessel-flow";
import type { BodyState } from "../simulation/types";
import type { Frame, Metric } from "./model";
import type { Region } from "./organs";

// Along the illustrated journey these are samples taken at ONE instant.
// The meal tracer is mixed within each modelled blood compartment. The
// amount is in grams and the compartment volume in mL.
function inBloodPools(value: (key: string) => number) {
  return {
    portal: value("portal"),
    liver: value("liver-blood"),
    returning: value("venous"),
    lungs: value("lungs-blood"),
    arterial: value("arterial"),
    muscle: value("muscle-blood"),
  };
}
export type MealBlood = ReturnType<typeof inBloodPools>;
type Solute = "glucose" | "aminoAcids";
export function perBloodDL(s: BodyState, key: string, grams: number) {
  return (100000 * grams) / s.transport.compartments[key].volume;
}
export function bloodSamples(s: BodyState, kind: Solute) {
  return inBloodPools((key) => perBloodDL(s, key, s.transport.mark.pools[key][kind]));
}
// This is the fraction of the local solute that originated in this meal.
// Use masses from the same compartment. The systemic glucose chart uses a
// different distribution volume from the labelled whole-blood readings.
export function mealShare(s: BodyState, kind: Solute) {
  return inBloodPools((key) => {
    const total = s.transport.compartments[key].amounts[kind];
    return total > 0 ? s.transport.mark.pools[key][kind] / total : 0;
  });
}
export function shareReading(fraction: number) {
  if (fraction > 0 && fraction < 0.01) return "<1%";
  if (fraction > 0.99 && fraction < 1) return ">99%";
  return Math.round(fraction * 100) + "%";
}
// A very small positive sample must not read as absent on one
// label while the same compartment has tracer on another.
export function tracerReading(value: number) {
  return (value > 0 && value < 0.05 ? "<0.1" : value.toFixed(1)) + " mg/dL";
}
export const deliveryPins: Partial<
  Record<Region, { label: string; pool: keyof MealBlood; y: number; wideY: number }>
> = {
  vessels: { label: "Portal vein", pool: "portal", y: 58, wideY: 60 },
  liver: { label: "Liver out", pool: "liver", y: 39, wideY: 39 },
  heart: { label: "Heart in", pool: "returning", y: 28, wideY: 27 },
  lungs: { label: "Lungs", pool: "lungs", y: 19, wideY: 17 },
  muscle: { label: "Muscle", pool: "muscle", y: 72, wideY: 64 },
};
// The portal branches use the dedicated intestinal flow map. Start
// here at hepatic venous outflow. No tissue-specific estimate is made
// along the arteries before they reach an organ bed.
export function bloodSection(s: VesselGraph["segments"][number]) {
  if (s.circuit === "venous" && s.share.hepatic) return s.part === "FJ3441" ? 2 : 1;
  if (s.circuit === "pulmonary-arterial") return 2;
  if (s.circuit === "pulmonary-venous") return 3;
  return s.circuit === "arterial" ? 4 : 0;
}
// Illustration contrast in mg/dL. The same gain in vessel and chamber
// keeps the weaker amino acid sample visible. Use the readouts to compare
// quantities across nutrients. Zero must stay dark for either material.
export const tracerScale = { glucose: 12, aminoAcids: 4 };
export const foodLight = `
#ifdef CIRCULATION
uniform vec4 foodBlood;
vec4 mealStream(vec3 baseColor,float edge,vec3 normal){
  float segment=bloodRoute(1.);
  if(segment<.5||circulation.w<=0.)return vec4(.37*baseColor,.005);
  bool protein=transit.w>.5;
  float level=segment==1.?foodBlood.x:segment==2.?foodBlood.y:segment==3.?foodBlood.z:foodBlood.w;
  float gain=1.-exp(-max(level,0.)/32.);
  float u=fract(circulation.x/(segment<4.?76.:137.)-mix(transit.z,transit.y,circulation.z));
  float front=smoothstep(.075,.93,u)*(1.-smoothstep(.93,1.,u));
  float line=pow(max(0.,1.-abs(u-.91)*12.),3.);
  float shade=.46+.49*max(0.,dot(normal,normalize(vec3(-.38,.63,.68))));
  vec3 tissue=mix(baseColor*.37,vec3(.083,.166,.241),.61)*shade;
  vec3 tint=protein?vec3(1.,.324,.19):vec3(1.,.61,.103);
  // signalPosition is signed along each registered blood vessel. The
  // portal wall feeds the hepatic outlet at the same dial position.
  if(signalTime>=0.){
    // Leave room for the sample to cross each side of the heart.
    // The vena cava reaches the right atrium at .398 of the replay
    // and the pulmonary veins reach the left at .636. Only retime
    // the nutrient light on the shared walls, never the insulin clock.
    float place=signalPosition;
    if(segment<=2.&&circulation.z<.5)place=mix(.249,.338,(place-.249)/.136);
    else if(segment==2.)place=mix(.410,.49,(place-.395)/.095);
    else if(segment==3.)place=mix(.49,.541,(place-.49)/.088);
    else if(segment==4.)place=mix(.616,.85,(place-.594)/.256);
    float age=signalTime-place;
    float width=segment<4.?.019:.023;
    float crest=1.-smoothstep(.0,width,abs(age));
    float tail=circulation.z<.5?.071:.122;
    float trail=smoothstep(-width,0.,age)*(1.-smoothstep(.019,tail,age));
    float strength=1.-exp(-max(0.,level)/(protein?${tracerScale.aminoAcids.toFixed(1)}:${tracerScale.glucose.toFixed(1)}));
    // The same physical wall continues on either side of the moving
    // sample. Use the usual blood colors, including the return from the
    // lungs. Reserve gold and coral for material from this meal.
    float major=smoothstep(.72,4.3,caliber);
    float here=(1.-smoothstep(.021,.166,abs(age)))*strength;
    vec3 blood=mix(vec3(.123,.398,.573),vec3(.663,.154,.155),circulation.y);
    float gloss=pow(max(0.,dot(normal,normalize(vec3(-.26,.38,.89)))),18.);
    vec3 wall=blood*(.39+.68*shade)+vec3(.12,.14,.15)*edge+.19*gloss;
    float weight=mix(.46,1.,major);
    float opacity=.054+.255*major+here*(.25+.29*major);
    float relief=.37+.63*max(0.,dot(normal,normalize(vec3(-.4,.59,.71))));
    vec3 colorant=protein?vec3(1.,.414,.301):vec3(1.,.705,.122);
    vec3 dye=colorant*(.22+.91*relief)+vec3(.58,.53,.49)*crest*(.33+.67*relief)+.28*gloss;
    vec3 tracer=mix(wall,dye,clamp((trail+.52*crest)*strength,0.,1.));
    return vec4(tracer,clamp(opacity+weight*strength*(.64*trail+.58*crest),0.,1.));
  }
  vec3 color=tissue+tint*gain*(.59+front+.44*line+.17*edge)*(.49+.65*shade);
  color+=vec3(.47,.4,.17)*line*gain;
  float pick=segment<4.?smoothstep(.68,3.71,caliber):smoothstep(.94,3.97,caliber);
  float strength=(.13+.87*pick)*(.55+.55*circulation.w);
  return vec4(color, min(1.,strength*(.13+gain*(.39+.55*front+.22*line+.09*edge))));
}
#endif
`;

// The visitor selected a site on the blood map. Carry that question
// into the existing in-place organ inspector, including its time graph.
export function bloodInspection(
  f: Frame,
  key: Metric | null,
  organ: Region,
  pool?: keyof MealBlood,
): { note: string; next: Region; readings: Metric[]; brief: string; sample: keyof MealBlood } | undefined {
  if (key !== "proteinCirculating" && key !== "mealCirculating" && key !== "proteinStored") return;
  const aa = key !== "mealCirculating",
    label = aa ? "amino acids" : "glucose";
  const amount = f.mealBlood[aa ? "aminoAcids" : "glucose"];
  const at = (name: keyof MealBlood) => tracerReading(amount[name]);
  const portal = aa ? "proteinPortal" : "taggedPortal",
    hepatic = aa ? "proteinHepatic" : "liverTracer",
    returning = aa ? "proteinVenous" : "taggedVenous",
    lung = aa ? "proteinPulmonary" : "taggedPulmonary",
    artery = aa ? "proteinArterial" : "taggedArterial",
    muscle = aa ? "proteinMuscle" : "taggedMuscle";
  if (organ === "liver" && pool === "portal")
    return {
      brief: "Portal blood brings nutrients from the intestine into liver branches.",
      sample: "portal",
      note:
        "Portal blood brings " +
        at("portal") +
        " of meal " +
        label +
        " from the gut. Blood leaving the liver carries " +
        at("liver") +
        ".",
      next: "heart",
      readings: [portal, hepatic, returning],
    };
  if (organ === "liver")
    return {
      brief: "Blood leaves the liver and joins other veins on the way to the right heart.",
      sample: "liver",
      note:
        "Blood leaving the liver carries " +
        at("liver") +
        " of " +
        label +
        " from this meal. It mixes with other returning blood on the way to the right heart.",
      next: "heart",
      readings: [hepatic, portal, returning],
    };
  if (organ === "heart" && pool === "arterial")
    return {
      brief: "The left ventricle sends blood through the aorta toward muscle.",
      sample: "arterial",
      note:
        "The left ventricle pumps blood into the aorta. Arterial blood carries " +
        at("arterial") +
        " of meal " +
        label +
        " toward muscle and other tissues.",
      next: "muscle",
      readings: [artery, lung, muscle],
    };
  if (organ === "heart" && pool === "lungs")
    return {
      brief: "Blood from the lungs enters the left atrium and fills the left ventricle.",
      sample: "lungs",
      note:
        "The lung blood pool carries " +
        at("lungs") +
        " of meal " +
        label +
        ". Blood returns through the pulmonary veins to the left atrium, then crosses the mitral valve.",
      next: "muscle",
      readings: [lung, artery, muscle],
    };
  if (organ === "heart")
    return {
      brief: "Returning blood fills the right heart before it travels to the lungs.",
      sample: "returning",
      note:
        "Mixed blood entering the right heart carries " +
        at("returning") +
        " of meal " +
        label +
        ". It goes to the lungs. The left heart pumps the returning blood into the arteries.",
      next: "lungs",
      readings: [returning, lung, artery],
    };
  if (organ === "lungs")
    return {
      brief: "Blood passes the air sacs and returns to the left heart with oxygen.",
      sample: "lungs",
      note:
        "Blood in the lungs carries " +
        at("lungs") +
        " of meal " +
        label +
        ". It returns to the left heart and reaches muscle through arteries.",
      next: "muscle",
      readings: [lung, artery, muscle],
    };
  if (organ === "muscle" && pool === "arterial")
    return {
      brief: "Arteries carry the meal sample toward the tiny vessels beside muscle fibres.",
      sample: "arterial",
      note:
        "Arterial blood brings " +
        at("arterial") +
        " of meal " +
        label +
        " toward muscle. Compare it with " +
        at("muscle") +
        " in muscle blood.",
      next: "liver",
      readings: [artery, muscle, aa ? "muscleAmino" : "mealMuscle"],
    };
  if (organ === "muscle")
    return {
      brief: aa
        ? "Muscle can take up amino acids from nearby blood to build protein."
        : "Muscle can take up glucose from nearby blood and store it as glycogen.",
      sample: "muscle",
      note:
        "Muscle blood carries " +
        at("muscle") +
        " of meal " +
        label +
        ". " +
        (aa
          ? "Choose Into muscle to follow free amino acids into protein."
          : "Select Fuel storage to see a muscle fibre store sugar as glycogen."),
      next: "liver",
      readings: aa ? [muscle, "muscleAmino", "proteinGain", "proteinStored"] : [muscle, artery, "mealMuscle"],
    };
}
