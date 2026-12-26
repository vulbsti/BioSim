import type { VesselGraph } from "../physical/vessel-flow";
import type { BodyState } from "../simulation/types";
import type { Frame, Metric } from "./model";
import type { Region } from "./organs";

// Along the illustrated journey these are samples taken at ONE instant.
// The meal tracer is mixed within each modelled blood compartment. The
// amount is in grams and the compartment volume in mL.
export function bloodSamples(s: BodyState, kind: "glucose" | "aminoAcids") {
  const value = (key: string) =>
    (100000 * s.transport.mark.pools[key][kind]) / s.transport.compartments[key].volume;
  return {
    portal: value("portal"),
    liver: value("liver-blood"),
    returning: value("venous"),
    lungs: value("lungs-blood"),
    arterial: value("arterial"),
    muscle: value("muscle-blood"),
  };
}
export type MealBlood = ReturnType<typeof bloodSamples>;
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
export const foodLight = `
#ifdef CIRCULATION
uniform vec4 foodBlood;
vec4 mealStream(vec3 baseColor,float edge,vec3 normal){
  float segment=floor(onPath+.5);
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
    float age=signalTime-signalPosition;
    float width=segment<4.?.019:.023;
    float crest=1.-smoothstep(.0,width,abs(age));
    float trail=smoothstep(-width,0.,age)*(1.-smoothstep(.026,.122,age));
    float strength=1.-exp(-max(0.,level)/12.);
    float relief=clamp(.22+.83*shade+.29*edge,0.,1.);
    vec3 dye=tint*(.72+.59*relief)+vec3(.62,.55,.48)*crest;
    vec3 tracer=mix(tissue,dye,clamp((trail+.57*crest)*strength,0.,1.));
    return vec4(tracer,clamp(.115+strength*(.72*trail+.55*crest+.086*edge),0.,1.));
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
): { note: string; next: Region; readings: Metric[] } | undefined {
  if (key !== "proteinCirculating" && key !== "mealCirculating" && key !== "proteinStored") return;
  const aa = key !== "mealCirculating",
    label = aa ? "amino acids" : "glucose";
  const amount = f.mealBlood[aa ? "aminoAcids" : "glucose"];
  const at = (name: keyof MealBlood) => amount[name].toFixed(1) + " mg/dL";
  const portal = aa ? "proteinPortal" : "taggedPortal",
    hepatic = aa ? "proteinHepatic" : "liverTracer",
    returning = aa ? "proteinVenous" : "taggedVenous",
    lung = aa ? "proteinPulmonary" : "taggedPulmonary",
    artery = aa ? "proteinArterial" : "taggedArterial",
    muscle = aa ? "proteinMuscle" : "taggedMuscle";
  if (organ === "liver")
    return {
      note:
        "Blood leaving the liver carries " +
        at("liver") +
        " of " +
        label +
        " from this meal. It mixes with other returning blood on the way to the right heart.",
      next: "heart",
      readings: [hepatic, portal, returning],
    };
  if (organ === "heart")
    return {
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
      note:
        "Blood in the lungs carries " +
        at("lungs") +
        " of meal " +
        label +
        ". It returns to the left heart and reaches muscle through arteries.",
      next: "muscle",
      readings: [lung, artery, muscle],
    };
  if (organ === "muscle")
    return {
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
