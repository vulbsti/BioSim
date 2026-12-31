import { addPeripheralExample } from "../simulation/peripheral";
import { amount, mealFuel } from "./mealUse";
import { bloodSamples, mealShare, perBloodDL } from "./mealBlood";
import { fuelBoundary, fuelInterval, type FuelInterval } from "./hepaticFuel";
import { voidAt, type OutletMode } from "../simulation/voiding";
import { sodiumMg } from "../simulation/sodium";
import { hormoneIn } from "../simulation/endocrine";
import { insulinAtLiver, liverBoundary, liverInterval } from "./hepaticInsulin";
import { coronarySupply } from "../simulation/coronary";
import { coronaryFinding, choices, samples, prepare, sampleId, type SampleId } from "../simulation/prepared";
import { oxygenFraction, oxygenPressure, referenceHemoglobin } from "../simulation/transport";
import { coarseFat, lipaseActivity } from "../simulation/fatDigestion";
import { activePepsin, intestinalProtease, longInGut } from "../simulation/gastricProtein";
import { sweatFate, usualEvaporation, reducedEvaporation } from "../simulation/thermal";
import { slowMeal } from "../simulation/retention";
import { portion, type Recipe } from "./recipe";
import { mealFate } from "../physical/body-lens";
import { concentration } from "../simulation/transport";
import { bedFlows } from "../physical/vessel-flow";
import { advance, applyAction, createBody, insulinAction, sample } from "../simulation/engine";
import type { BodyState, Organ } from "../simulation/types";

export const experiments = {
  run: {
    name: "Exercise",
    question: "Where does the blood go?",
    note: "Work the muscles for 20 minutes, then follow the recovery. Compare the heart’s output with the share reaching skeletal muscles.",
    control: "Effort",
    unit: "%",
    lo: 10,
    hi: 90,
    step: 10,
    start: 60,
    minutes: 40,
    focus: "muscleFlow",
  },
  meal: {
    name: "Meal",
    question: "Where does sugar go?",
    note: "Follow the gold sugar through the intestine and liver. Select a share below the model to trace its change over time.",
    control: "Carbohydrate",
    unit: "g",
    lo: 15,
    hi: 120,
    step: 15,
    start: 75,
    minutes: 120,
    focus: "glucose",
  },
  drink: {
    name: "Water",
    question: "Where does water go?",
    note: "Blue shows the drink entering the gut. Once absorbed, it mixes with body water. Gold follows urine to the bladder.",
    control: "Water",
    unit: "mL",
    lo: 100,
    hi: 1000,
    step: 50,
    start: 600,
    minutes: 120,
    focus: "urine",
  },
  heat: {
    name: "Heat",
    question: "How does the body cool?",
    note: "Warm the air. A redder surface shows more blood reaching the skin. Watch the fine blue mist and the drops that run down.",
    control: "Air temperature",
    unit: "°C",
    lo: 24,
    hi: 40,
    step: 1,
    start: 36,
    minutes: 60,
    focus: "sweat",
  },
} as const;
export type Case = keyof typeof experiments;
export const ids = Object.keys(experiments) as Case[];
export function settings(query: URLSearchParams) {
  const id = ids.find((k) => k === query.get("case")) ?? "run",
    p = experiments[id];
  const raw = Number(query.get("dose")),
    dose =
      Number.isFinite(raw) && raw >= p.lo && raw <= p.hi
        ? p.lo + p.step * Math.round((raw - p.lo) / p.step)
        : p.start;
  const t = Number(query.get("t"));
  return {
    id,
    dose,
    index: Math.min(steps, Math.max(0, Number.isFinite(t) && query.has("t") ? Math.round(t) : 48)),
  };
}
export const steps = 240;
function boundary(s: BodyState) {
  return {
    ...s.transport.musclePassage,
    made: s.transport.co2Produced,
    held: s.transport.compartments["muscle-blood"].amounts.oxygen,
    time: s.time,
  };
}
function between(s: BodyState, before: ReturnType<typeof boundary>) {
  const end = boundary(s);
  return {
    seconds: end.time - before.time,
    blood: end.blood - before.blood,
    entering: end.entering - before.entering,
    leaving: end.leaving - before.leaving,
    used: end.used - before.used,
    produced: end.produced - before.produced,
    made: end.made - before.made,
    held: end.held - before.held,
  };
}
export function snapshot(
  s: BodyState,
  uptake = s.oxygenConsumption,
  clearance = 0,
  localLoss = 0,
  passage?: ReturnType<typeof between>,
  insulinBalance?: ReturnType<typeof liverInterval>,
) {
  const flow = (id: Organ) => s.flows.find((f) => f.id === id)!;
  const a = sample(s);
  const mealLiver = s.transport.mark.pools["hepatic glycogen"].glucose;
  const nutrients = s.transport.mark.eaten.glucose > 0 ? mealFate(s) : undefined;
  const fate = nutrients?.glucose,
    protein = nutrients?.aminoAcids,
    fat = nutrients?.lipids;
  const mealBlood = { glucose: bloodSamples(s, "glucose"), aminoAcids: bloodSamples(s, "aminoAcids") };
  const lymphFat = s.transport.mark.pools.lymph.lipids;
  // The next step mutates these counters. Each frame owns its values.
  const usedBy: NonNullable<typeof s.transport.mark.usedBy> = {};
  if (nutrients)
    for (const [organ, amounts] of Object.entries(s.transport.mark.usedBy ?? {}))
      usedBy[organ as Organ] = { ...amounts };
  const content = concentration(s.transport.compartments.arterial, "oxygen") * 1000;
  const venousContent = concentration(s.transport.compartments.venous, "oxygen") * 1000;
  const muscleInlet = passage && passage.blood > 0 ? (1000 * passage.entering) / passage.blood : content;
  const muscleOutlet =
    passage && passage.blood > 0
      ? (1000 * passage.leaving) / passage.blood
      : concentration(s.transport.compartments["muscle-blood"], "oxygen") * 1000;
  const filled = (value: number) =>
    100 * oxygenFraction(oxygenPressure(value / 1000, s.params.oxygenCarrying));
  const delivery = flow("muscle").flow * content;

  const beds = bedFlows(s);
  return {
    beds,
    peripheralFlow: 60000 * beds.peripheral,
    hepaticArtery: 60000 * beds.liver,
    // Same two inflows as the liver-blood to venous edge in transport.
    hepaticOut: 60000 * beds.hepatic,
    time: s.time,
    air: s.inputs.temperature,
    exercise: s.inputs.exercise,
    efficiency: s.inputs.evaporation,
    cooling: sweatFate(s.sweatRate, s.inputs.evaporation).watts,
    vapor: s.sweatVapor,
    runoff: Math.max(0, s.sweatLost - s.sweatVapor),
    otherVapor: Math.max(0, s.insensibleLoss - s.sweatLost),
    heartRate: s.heartRate,
    strokeVolume: s.strokeVolume,
    map: s.map,
    sympathetic: s.sympathetic,
    breaths: s.respiratoryRate,
    output: s.cardiacOutput,
    branchSupply: 100 * coronarySupply(s.cardiacOutput, localLoss).met,
    tidal: s.tidalVolume,
    saturation: s.saturation,
    hemoglobin: referenceHemoglobin * s.params.oxygenCarrying,
    dissolved: 0.03 * s.paO2,
    bound: Math.max(0, content - 0.03 * s.paO2),
    capacity: 201 * s.params.oxygenCarrying,
    venousContent,
    passage,
    muscleInlet,
    inletSaturation: filled(muscleInlet),
    muscleOutlet,
    venousSaturation: filled(venousContent),
    muscleSaturation: filled(muscleOutlet),
    oxygen: s.oxygenConsumption,
    ventilation: (s.respiratoryRate * s.tidalVolume) / 1000,
    uptake,
    clearance,
    carbonMade: passage && passage.seconds > 0 ? (60 * passage.made) / passage.seconds : 0,
    muscleCarbon: passage && passage.seconds > 0 ? (60 * passage.produced) / passage.seconds : 0,
    content,
    delivery,
    carried: s.cardiacOutput * content,
    extraction: delivery > 0 ? (100 * flow("muscle").oxygenUse) / delivery : 0,
    muscleFlow: flow("muscle").flow,
    muscleUse: flow("muscle").oxygenUse,
    brainFlow: a.brainFlow,
    brainDelivery: a.brainFlow * content,
    brainUse: flow("brain").oxygenUse,
    brainOutlet: concentration(s.transport.compartments["brain-blood"], "oxygen") * 1000,
    brainLabel: s.transport.mark.pools["brain-tissue"].glucose * 1000,
    brainUptake: 0,
    skinFlow: flow("skin").flow,
    kidneyFlow: flow("kidneys").flow,
    gutFlow: flow("gut").flow,
    heartFlow: flow("heart").flow,
    glucose: a.glucose,
    // Estimated filtered load. Use modeled blood glucose as a proxy for
    // freely filtered plasma glucose. Convert dL to mL once.
    filteredGlucose: (a.glucose * s.gfr) / 100,
    // Compare the meal with the total in the same volume of portal blood.
    // The engine's plasma value uses a smaller distribution volume.
    portal: perBloodDL(s, "portal", s.transport.compartments.portal.amounts.glucose),
    insulin: s.hormones.insulin,
    portalInsulin: hormoneIn(s, "insulin", "portal"),
    venousInsulin: hormoneIn(s, "insulin", "venous"),
    lungInsulin: hormoneIn(s, "insulin", "lungs-blood"),
    ...insulinAtLiver(s, beds.gut, beds.liver, insulinBalance),
    release: s.secretion.insulin,
    action: insulinAction(s),
    // Tracer concentrations (mg/dL) use the actual blood compartment volumes.
    // They exclude sugar already present before the meal.
    taggedPortal: mealBlood.glucose.portal,
    proteinPortal: mealBlood.aminoAcids.portal,
    proteinLiver: 1000 * s.transport.mark.pools["liver-tissue"].aminoAcids,
    proteinHepatic: mealBlood.aminoAcids.liver,
    proteinVenous: mealBlood.aminoAcids.returning,
    proteinPulmonary: mealBlood.aminoAcids.lungs,
    proteinArterial: mealBlood.aminoAcids.arterial,
    proteinMuscle: mealBlood.aminoAcids.muscle,
    taggedVenous: mealBlood.glucose.returning,
    taggedPulmonary: mealBlood.glucose.lungs,
    taggedArterial: mealBlood.glucose.arterial,
    taggedMuscle: mealBlood.glucose.muscle,
    liverFuel: undefined as FuelInterval["liverFuel"] | undefined,
    muscleFuel: undefined as FuelInterval["muscleFuel"] | undefined,
    liverTracer: mealBlood.glucose.liver,
    liverChange: 0,
    muscleChange: 0,
    mealLiver,
    otherLiver: Math.max(0, s.glycogen - mealLiver),
    mealMuscle: s.transport.mark.pools["muscle glycogen"].glucose,
    stored: s.glycogen,
    muscleStore: s.muscleGlycogen,
    mealDigest: s.stomach.carbs + s.gut.carbs,
    mealCirculating: fate ? fate.blood + fate.tissues : 0,
    mealStored: fate?.stored ?? 0,
    mealUsed: fate?.burned ?? 0,
    usedBy,
    mealLost: fate?.excreted ?? 0,
    // Quantities from this meal only. The balance helper groups intestinal
    // lymph with blood. Keep it separate here so it has its own destination.
    mealBlood,
    fromMeal: { glucose: mealShare(s, "glucose"), aminoAcids: mealShare(s, "aminoAcids") },
    proteinIn: s.transport.mark.eaten.aminoAcids,
    stomachProtein: s.stomach.protein,
    gutProtein: s.gut.protein,
    proteinDigest: s.stomach.protein + s.gut.protein,
    proteinCirculating: protein ? protein.blood + protein.tissues : 0,
    proteinStored: protein?.stored ?? 0,
    // Tagged meal amino acids only. The muscle tissue compartment
    // includes the space outside the fibre and the free pool inside it.
    muscleAminoBlood: 1000 * s.transport.mark.pools["muscle-blood"].aminoAcids,
    muscleAmino: 1000 * s.transport.mark.pools["muscle-tissue"].aminoAcids,
    proteinGain: 0,
    proteinUsed: protein?.burned ?? 0,
    proteinUptake: 0,
    proteinOutflow: 0,
    fatIn: s.transport.mark.eaten.lipids,
    stomachFat: s.stomach.fat,
    gutFat: s.gut.fat,
    bileStore: 100 * s.duodenum.reserve,
    bileRelease: 100 * s.duodenum.discharging,
    lipaseSupply: s.enzymes.lipase,
    lipase: lipaseActivity(s),
    coarseFat: coarseFat(s),
    dispersedFat: s.duodenum.dispersed,
    lipidProducts: s.duodenum.products,
    fatSplit: s.duodenum.split,
    splitting: 0,
    fatDigest: s.stomach.fat + s.gut.fat,
    lymphFat,
    fatCirculating: fat ? Math.max(0, fat.blood + fat.tissues - lymphFat) : 0,
    fatInBlood: fat ? Math.max(0, fat.blood - lymphFat) : 0,
    fatAtTissues: fat?.tissues ?? 0,
    fatStored: fat?.stored ?? 0,
    fatReserve: (fat?.stored ?? 0) * 1000,
    fatReturn: fat ? Math.max(0, fat.blood + fat.tissues - lymphFat + fat.stored + fat.burned) : 0,
    fatUsed: fat?.burned ?? 0,
    fatUptake: 0,
    lymphOutflow: 0,
    fatChange: 0,
    fatBlood: s.transport.mark.pools["adipose-blood"].lipids * 1000,
    fatTissue: s.transport.mark.pools["adipose-tissue"].lipids * 1000,
    fatOutflow: 0,
    pepsin: s.enzymes.pepsin,
    activePepsin: activePepsin(s),
    fixedPH: s.gastric.fixedPH,
    intactProtein: Math.max(0, s.stomach.protein - s.gastric.short),
    stomachPeptides: s.gastric.short,
    gutPeptides: s.gastric.intestinalShort,
    longProtein: longInGut(s),
    proteinReady: s.gastric.ready,
    proteinProcessed: s.gastric.processed,
    protease: intestinalProtease(s),
    cutProtein: s.gastric.cleaved,
    absorption: s.digestionRates.carbs,
    emptying: 0,
    drinkOutflow: 0,
    waterUptake: 0,
    // Same age-dependent mixing ramp as the digestive model. This is
    // used for the illustration, not a measurement of particle size.
    mixing: s.lastFood < 0 ? 0 : Math.min(1, Math.max(0, (s.time - s.lastFood) / 900)),
    stomach: s.stomach.carbs,
    gut: s.gut.carbs,
    water: s.stomach.water,
    intestinalWater: s.gut.water,
    absorbed: Math.max(0, s.waterIn - s.stomach.water - s.gut.water),
    reclaimed: s.gfr - s.urineRate,
    evaporated: s.insensibleLoss,
    urineTotal: s.urineTotal,
    plasma: s.plasma,
    interstitial: s.interstitial,
    intracellular: s.intracellular,
    metabolicWater: s.metabolicWater,
    waterGain: 0,
    plasmaGain: 0,
    betweenGain: 0,
    cellGain: 0,
    tissueShift: 0,
    cellShift: 0,
    epinephrineRelease: s.secretion.epinephrine,
    adrenaline: s.hormones.epinephrine,
    cortisol: s.hormones.cortisol,
    aldo: s.hormones.aldosterone,
    saltResponse: s.salt.effect,
    filteredSodium: s.salt.filtered * sodiumMg,
    kidneySodium: s.salt.rate * sodiumMg,
    saltUrine: s.salt.urine * sodiumMg,
    saltSweat: s.salt.sweat * sodiumMg,
    sodiumLoss: s.sodiumExcreted * sodiumMg,
    urinarySodium: s.urineRate > 0 ? (s.salt.rate * 1000) / s.urineRate : 0,
    aldoRelease: s.secretion.aldosterone,
    adh: s.hormones.adh,
    adhRelease: s.secretion.adh,
    osmolarity: s.osmolarity,
    urine: s.urineRate,
    bladder: s.bladder,
    voided: s.urineTotal - s.bladder,
    gfr: s.gfr,
    sweat: s.sweatRate,
    temp: s.coreTemperature,
  };
}
export type Frame = ReturnType<typeof snapshot>;
// Whole muscle can store unlabelled fuel before the current meal arrives.
// A branch-tip close-up needs both synthesis and a measurable gain of
// meal glucose. Use the same small influx threshold as the cell crossing.
export const addingMealSugar = (f: Frame) =>
  !!f.muscleFuel?.made && f.muscleChange > 0.0001 && f.mealMuscle >= 0.00005;
// The side panel and live anatomy compare against the same starting dose.
export function alternateDose(id: Case, dose: number) {
  const p = experiments[id];
  const smaller = Math.max(p.lo, p.step * Math.round(dose / 2 / p.step));
  return smaller === dose ? p.start : smaller;
}
// Numeric comparison = keep the previous dose fixed as the dashed line.
export type Trial =
  | number
  | "aldosterone"
  | "adrenaline"
  | "walk"
  | SampleId
  | "acidity"
  | "retention"
  | "free-emptying"
  | "protease"
  | "lipase"
  | "runoff"
  | null;
export function parseTrial(id: Case, query: URLSearchParams): Trial {
  const value = query.get("compare");
  const source = sampleId(value);
  if (source && choices(id).includes(source)) return source;
  if ((id === "drink" || id === "heat") && value === "aldosterone") return value;
  if (id === "run" && value === "adrenaline") return value;
  if (id === "heat" && value === "runoff") return value;
  if (
    id === "meal" &&
    (value === "free-emptying" ||
      value === "retention" ||
      value === "walk" ||
      value === "acidity" ||
      value === "protease" ||
      value === "lipase")
  )
    return value;
  const n = Number(value),
    p = experiments[id];
  return (id === "drink" || id === "run") && n >= p.lo && n <= p.hi && (n - p.lo) % p.step === 0 ? n : null;
}
// Signed grams that crossed from blood into the brain tissue pool.
// A net return goes the other way. No position within the bed is known.
function brainExchange(s: BodyState) {
  let grams = 0;
  for (const v of s.transport.cumulativeFluxes) {
    if (v.substance !== "glucose" || v.mechanism !== "exchange") continue;
    if (v.from === "brain-blood" && v.to === "brain-tissue") grams += v.amount;
    if (v.from === "brain-tissue" && v.to === "brain-blood") grams -= v.amount;
  }
  return grams;
}
export function timeline(
  id: Case,
  dose: number,
  rest = false,
  trial: Trial = null,
  recipe: Recipe = "carbs",
  input?: "peripheral-example",
) {
  const meal = !rest && id === "meal";
  const key = sampleId(trial);
  const baseline = key && choices(id).includes(key) ? prepare(samples[key].rows) : {};
  const s = createBody(baseline),
    interval = (experiments[id].minutes * 60) / steps;
  if (!rest) {
    // A controlled two-condition exercise. Never inferred from a lab result.
    if ((id === "drink" || id === "heat") && trial === "aldosterone") s.salt.steady = true;
    if (id === "run" && trial === "adrenaline") s.steadyEpinephrine = true;
    if (id === "meal" && trial === "protease") s.gastric.pancreaticActivity = 0.5;
    if (id === "meal" && trial === "lipase") s.duodenum.activity = 0.5;
    if (id === "meal") s.gastric.fixedPH = trial === "acidity" ? 4 : 2;
    if (id === "meal" || id === "drink")
      applyAction(s, {
        kind: "meal",
        meal: portion(id, dose, recipe),
      });
    else
      applyAction(s, {
        kind: "environment",
        values:
          id === "run"
            ? { exercise: dose / 100 }
            : { temperature: dose, evaporation: trial === "runoff" ? reducedEvaporation : usualEvaporation },
      });
  }
  if (meal && input === "peripheral-example") addPeripheralExample(s);
  if (meal && trial === "retention") s.gastric.marker = slowMeal;
  const localLoss = id === "run" ? (coronaryFinding(key)?.loss ?? 0) : 0;
  const frames = [snapshot(s, undefined, 0, localLoss)];
  for (let i = 1; i <= steps; i++) {
    if (!rest && id === "run" && i === steps / 2 + 1)
      applyAction(s, { kind: "environment", values: { exercise: 0 } });
    if (meal && trial === "walk") {
      // Apply the change after the sample at the boundary, as for the run.
      const minute = ((i - 1) * interval) / 60;
      if (minute === 20 || minute === 40)
        applyAction(s, { kind: "environment", values: { exercise: minute === 20 ? 0.25 : 0 } });
    }
    const previousGas = boundary(s);
    const beforeLiver = liverBoundary(s);
    const beforeFuel = fuelBoundary(s);
    const beforeBrain = brainExchange(s);
    const before = s.transport.oxygenAbsorbed,
      carbonBefore = s.transport.co2Exhaled;
    advance(s, interval);
    // Net gas transfer over the preceding interval, in mL/min. Use the
    // steady resting estimate only for the initial sample with no history.
    const f = snapshot(
      s,
      ((s.transport.oxygenAbsorbed - before) * 60) / interval,
      ((s.transport.co2Exhaled - carbonBefore) * 60) / interval,
      localLoss,
      between(s, previousGas),
      liverInterval(s, beforeLiver),
    );
    Object.assign(f, fuelInterval(s, beforeFuel));
    f.brainUptake = (60000 * (brainExchange(s) - beforeBrain)) / interval;
    const last = frames[i - 1];
    // Each experiment has one input at t=0. Loss from the stomach is
    // precisely what entered the gut. Net gut change also includes uptake.
    f.emptying = ((last.stomach - f.stomach) * 60) / interval;
    f.proteinOutflow = ((last.stomachProtein - f.stomachProtein) * 60) / interval;
    f.fatOutflow = ((last.stomachFat - f.stomachFat) * 60) / interval;
    f.proteinUptake = Math.max(0, ((last.proteinDigest - f.proteinDigest) * 60) / interval);
    f.splitting = Math.max(0, ((f.fatSplit - last.fatSplit) * 60) / interval);
    f.fatUptake = Math.max(0, ((last.fatDigest - f.fatDigest) * 60) / interval);
    // The only exit for tagged dietary fat in intestinal lymph is venous
    // return. Uptake and inventory are in grams. Convert storage to mg/min.
    f.lymphOutflow = Math.max(0, f.fatUptake - ((f.lymphFat - last.lymphFat) * 60) / interval);
    f.fatChange = (60000 * (f.fatStored - last.fatStored)) / interval;
    f.proteinGain = (60000 * (f.proteinStored - last.proteinStored)) / interval;
    f.drinkOutflow = ((last.water - f.water) * 60) / interval;
    f.absorption = Math.max(0, ((last.mealDigest - f.mealDigest) * 60) / interval);
    f.waterUptake = Math.max(0, ((f.absorbed - last.absorbed) * 60) / interval);
    // Body water is mixed. These are changes from the initial stores, not
    // tagged amounts from the drink. Only plasma exchanges with the outside
    // in the solver. The change downstream of each boundary therefore gives
    // its signed net transfer over the last sample, including lymph return.
    f.plasmaGain = f.plasma - frames[0].plasma;
    f.betweenGain = f.interstitial - frames[0].interstitial;
    f.cellGain = f.intracellular - frames[0].intracellular;
    f.waterGain = f.plasmaGain + f.betweenGain + f.cellGain;
    f.cellShift = ((f.cellGain - last.cellGain) * 60) / interval;
    f.tissueShift = ((f.betweenGain - last.betweenGain) * 60) / interval + f.cellShift;
    // Net change in this meal's tagged stores over the last interval (g/min).
    // A muscle can be using stored fuel while new sugar is coming in.
    f.liverChange = ((f.mealLiver - last.mealLiver) * 60) / interval;
    f.muscleChange = ((f.mealMuscle - last.mealMuscle) * 60) / interval;
    frames.push(f);
  }
  return frames;
}
export const readings = {
  heartRate: ["Heart rate", "bpm", 0],
  branchSupply: ["Branch supply", "% of need", 0],
  output: ["Blood pumped", "L/min", 1],
  strokeVolume: ["Per beat", "mL", 0],
  breaths: ["Breathing", "/min", 0],
  tidal: ["Air per breath", "mL", 0],
  saturation: ["Oxygen saturation", "%", 1],
  ventilation: ["Air breathed", "L/min", 1],
  uptake: ["O₂ uptake", "mL/min", 0],
  clearance: ["CO₂ to air", "mL/min", 0],
  muscleCarbon: ["Muscle CO₂", "mL/min", 0],
  carbonMade: ["CO₂ made", "mL/min", 0],
  venousContent: ["Returning O₂", "mL/L", 0],
  muscleOutlet: ["Leaving muscle", "mL/L", 0],
  venousSaturation: ["Return saturation", "%", 1],
  muscleSaturation: ["Exit saturation", "%", 1],
  content: ["O₂ per litre", "mL/L", 0],
  hemoglobin: ["Hemoglobin", "g/dL", 1],
  bound: ["Bound O₂", "mL/L", 1],
  dissolved: ["Dissolved O₂", "mL/L", 2],
  capacity: ["Binding capacity", "mL/L", 1],
  delivery: ["O₂ to muscle", "mL/min", 0],
  carried: ["O₂ pumped", "mL/min", 0],
  extraction: ["Used / delivered", "%", 0],
  oxygen: ["Oxygen used", "mL/min", 0],
  muscleFlow: ["Muscle flow", "L/min", 2],
  muscleUse: ["Muscle oxygen use", "mL/min", 0],
  muscleStore: ["Muscle glycogen", "g", 1],
  brainFlow: ["Brain flow", "L/min", 2],
  brainDelivery: ["O₂ to brain", "mL/min", 0],
  brainUse: ["Brain O₂ use", "mL/min", 0],
  brainOutlet: ["O₂ in bed", "mL/L", 0],
  brainLabel: ["Meal sugar here", "mg", 1],
  brainUptake: ["Net glucose in", "mg/min", 0],
  skinFlow: ["Skin flow", "L/min", 2],
  kidneyFlow: ["Kidney flow", "L/min", 2],
  gutFlow: ["Gut flow", "L/min", 2],
  heartFlow: ["Heart muscle flow", "L/min", 2],
  peripheralFlow: ["Peripheral flow", "L/min", 2],
  hepaticArtery: ["Liver artery", "L/min", 2],
  hepaticOut: ["Leaving liver", "L/min", 2],
  glucose: ["Blood glucose", "mg/dL", 1],
  filteredGlucose: ["Glucose filtered", "mg/min", 1],
  portal: ["Portal glucose", "mg/dL", 1],
  taggedPortal: ["Meal glucose", "mg/dL", 1],
  liverTracer: ["Leaving liver", "mg/dL", 1],
  proteinHepatic: ["Leaving liver", "mg/dL", 1],
  taggedVenous: ["Returning to heart", "mg/dL", 1],
  proteinVenous: ["Returning to heart", "mg/dL", 1],
  taggedPulmonary: ["Lung blood", "mg/dL", 1],
  proteinPulmonary: ["Lung blood", "mg/dL", 1],
  taggedArterial: ["In arteries", "mg/dL", 1],
  proteinArterial: ["In arteries", "mg/dL", 1],
  taggedMuscle: ["Muscle blood", "mg/dL", 1],
  proteinMuscle: ["Muscle blood", "mg/dL", 1],
  proteinPortal: ["Amino acids", "mg/dL", 1],
  proteinLiver: ["In liver fluid", "mg", 1],
  insulin: ["Insulin", "× baseline", 2],
  portalInsulin: ["Portal insulin", "× resting artery", 2],
  liverIn: ["Mixed inflow", "× resting artery", 2],
  liverInsulin: ["Leaving liver", "× resting artery", 2],
  removedInsulin: ["Insulin removed", "% of inflow", 1],
  venousInsulin: ["Venous insulin", "× resting artery", 2],
  lungInsulin: ["Lung blood insulin", "× resting artery", 2],
  release: ["Insulin release", "× baseline", 2],
  action: ["Insulin action", "× baseline", 2],
  mealLiver: ["From this meal", "g", 2],
  otherLiver: ["Other stores", "g", 2],
  mealMuscle: ["From this meal", "g", 2],
  stored: ["Liver glycogen", "g", 1],
  mealDigest: ["Still digesting", "g", 1],
  mealCirculating: ["Blood + tissues", "g", 1],
  mealStored: ["Stored from meal", "g", 2],
  mealUsed: ["Used from meal", "g", 1],
  mealLost: ["Excreted", "g", 2],
  absorption: ["Absorption", "g/min", 2],
  emptying: ["To intestine", "g/min", 2],
  drinkOutflow: ["To intestine", "mL/min", 1],
  waterUptake: ["Water uptake", "mL/min", 1],
  intestinalWater: ["Intestine water", "mL", 0],
  absorbed: ["Water absorbed", "mL", 0],
  reclaimed: ["Reabsorbed", "mL/min", 2],
  evaporated: ["Sweat + vapor", "mL", 1],
  vapor: ["Sweat evaporated", "mL", 1],
  runoff: ["Sweat runoff", "mL", 1],
  otherVapor: ["Other vapor", "mL", 1],
  cooling: ["Sweat cooling", "W", 0],
  urineTotal: ["Urine made", "mL", 1],
  stomach: ["Carbs in stomach", "g", 1],
  stomachProtein: ["Stomach protein", "g", 1],
  stomachFat: ["Stomach fat", "g", 1],
  proteinDigest: ["Protein digesting", "g", 1],
  proteinCirculating: ["Amino acids in transit", "g", 1],
  proteinStored: ["Protein stored", "g", 2],
  muscleAminoBlood: ["Muscle blood", "mg", 1],
  muscleAmino: ["Free in muscle", "mg", 1],
  proteinGain: ["Added to protein", "mg/min", 2],
  proteinUsed: ["Protein converted", "g", 3],
  gutProtein: ["Gut protein", "g", 1],
  longProtein: ["Long chains in gut", "g", 2],
  gutPeptides: ["Intermediate fragments", "g", 2],
  proteinReady: ["Ready for uptake", "g", 2],
  proteinProcessed: ["Digested in gut so far", "g", 2],
  protease: ["Active proteases", "× baseline", 2],
  proteinUptake: ["Protein uptake", "g/min", 2],
  proteinOutflow: ["Protein leaving", "g/min", 2],
  fatDigest: ["Fat digesting", "g", 1],
  fatCirculating: ["Fat in blood + tissue", "g", 2],
  fatInBlood: ["Across blood", "g", 2],
  fatAtTissues: ["At tissues", "g", 2],
  fatStored: ["Fat stored", "g", 3],
  fatReserve: ["Stored so far", "mg", 1],
  fatReturn: ["Entered blood", "g", 2],
  fatUsed: ["Fat used", "g", 2],
  lymphFat: ["Fat in lymph", "g", 2],
  gutFat: ["Gut fat", "g", 1],
  bileStore: ["Bile store", "% full", 0],
  bileRelease: ["Bile release", "% store/min", 2],
  lipaseSupply: ["Lipase supply", "× baseline", 2],
  lipase: ["Active lipase", "× baseline", 2],
  coarseFat: ["Coarse fat", "g", 2],
  dispersedFat: ["Small drops", "g", 2],
  lipidProducts: ["Split in gut", "g", 2],
  fatSplit: ["Fat split so far", "g", 2],
  splitting: ["Fat splitting", "g/min", 3],
  lymphOutflow: ["Into veins", "g/min", 3],
  fatChange: ["Net storage", "mg/min", 2],
  fatBlood: ["Adipose blood", "mg", 2],
  fatTissue: ["Between cells", "mg", 2],
  fatUptake: ["Fat uptake", "g/min", 2],
  fatOutflow: ["Fat leaving", "g/min", 2],
  pepsin: ["Pepsin supply", "× baseline", 2],
  activePepsin: ["Pepsin activity", "× baseline", 2],
  intactProtein: ["Still intact", "g", 2],
  stomachPeptides: ["Shorter chains", "g", 2],
  cutProtein: ["Split so far", "g", 2],
  gut: ["Carbs in intestine", "g", 1],
  water: ["Stomach water", "mL", 0],
  plasma: ["Plasma volume", "mL", 0],
  waterGain: ["Body water change", "mL", 0],
  plasmaGain: ["Plasma change", "mL", 0],
  betweenGain: ["Between cells", "mL", 0],
  cellGain: ["Inside cells", "mL", 0],
  epinephrineRelease: ["Adrenaline release", "× baseline", 2],
  adrenaline: ["Adrenaline in blood", "× baseline", 2],
  cortisol: ["Cortisol", "× baseline", 2],
  aldo: ["Aldosterone", "× baseline", 2],
  saltResponse: ["Kidney response", "× baseline", 2],
  filteredSodium: ["Sodium filtered", "mg/min", 1],
  kidneySodium: ["Sodium to urine", "mg/min", 2],
  saltUrine: ["Sodium in urine so far", "mg", 1],
  saltSweat: ["Sodium in sweat so far", "mg", 1],
  sodiumLoss: ["Sodium lost so far", "mg", 1],
  urinarySodium: ["Sodium in new urine", "mmol/L", 1],
  aldoRelease: ["Aldosterone release", "× baseline", 2],
  adh: ["Water signal (ADH)", "× baseline", 2],
  adhRelease: ["ADH release", "× baseline", 2],
  osmolarity: ["Fluid concentration", "mOsm/L", 1],
  urine: ["Urine production", "mL/min", 2],
  bladder: ["Bladder volume", "mL", 1],
  voided: ["Emptied", "mL", 1],
  gfr: ["Filtration", "mL/min", 1],
  sweat: ["Sweat rate", "mL/min", 1],
  temp: ["Core temperature", "°C", 2],
  map: ["Mean pressure", "mmHg", 0],
} as const;
export type Metric = keyof typeof readings;
export const defaults: Record<Case, Metric[]> = {
  run: ["muscleUse", "heartRate", "breaths", "muscleFlow"],
  meal: ["absorption", "glucose", "insulin", "mealLiver"],
  drink: ["absorbed", "adh", "urine", "bladder"],
  heat: ["sweat", "cooling", "skinFlow", "temp"],
};
export type TrialInput = { id: Case; dose: number; trial: Trial; recipe?: Recipe };
export type Series = TrialInput & {
  emptyAt?: number;
  frames: Frame[];
  reference: Frame[];
  resting: Frame[];
  peripheral?: { trial: Trial; frames: Frame[] };
};
// A separate series with the same meal and selected background.
// The comparison never replaces either the visible run or its reference.
export function withPeripheral(run: Series, trial: Trial | undefined): Series {
  if (
    run.id !== "meal" ||
    trial === undefined ||
    !(trial === run.trial || (trial === null && run.trial === "sensitivity"))
  )
    return run;
  return {
    ...run,
    peripheral: { trial, frames: timeline("meal", run.dose, false, trial, run.recipe, "peripheral-example") },
  };
}
export function emptyingPair(trial: Trial) {
  return trial === "retention" || trial === "free-emptying";
}

// Swap the same two timelines. A new meal without an explicit comparison
// would otherwise use carbs alone or rest for its second timeline.
export function usualEmptying(run: Series): Series {
  if (run.id !== "meal" || run.trial !== "retention") return run;
  return { ...run, trial: "free-emptying", frames: run.reference, reference: run.frames };
}
export function simulate(
  input: TrialInput,
  resting = timeline(input.id, input.dose, true, sampleId(input.trial)),
): Series {
  const { id, dose, trial, recipe } = input;
  if (id === "meal" && trial === "free-emptying")
    return usualEmptying(simulate({ ...input, trial: "retention" }, resting));
  return {
    ...input,
    resting,
    frames: timeline(id, dose, false, trial, recipe),
    reference:
      trial === null
        ? id === "meal" && recipe === "mixed"
          ? timeline(id, dose)
          : resting
        : timeline(id, typeof trial === "number" ? trial : dose, false, null, recipe),
  };
}
export function emptyingIndex(params: URLSearchParams) {
  const i = Number(params.get("empty"));
  return Number.isInteger(i) && i > 0 && i <= steps ? i : 0;
}
// As in engine.applyAction({kind:"void"}), the only state affected is
// bladder volume. Replay from the original series for an instant undo.
// This equivalence is tested against advancing a body through the event.
export function emptyBladder(source: Series, i: number, mode: OutletMode = "open"): Series {
  if (!Number.isInteger(i) || i < 1 || i > steps) return source;
  function apply(frames: Frame[]) {
    const out = voidAt(frames[i].urineTotal, 1, mode).passed;
    return frames.map((f, j) => (j < i ? f : { ...f, bladder: f.urineTotal - out, voided: out }));
  }
  return {
    ...source,
    emptyAt: i,
    frames: apply(source.frames),
    reference: apply(source.reference),
    resting: apply(source.resting),
  };
}
export const timeLabel = (s: number) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
export const display = (f: Frame, k: Metric) => f[k].toFixed(readings[k][2]);

// The first small deposits arrive long before gram rounding can show them.
// Keep the mass unit attached, including when two totals straddle 100 mg.
export function mealStoreLabel(grams: number) {
  if (grams <= 0 || grams >= 0.1) return grams.toFixed(2) + " g";
  return grams < 0.00005 ? "<0.1 mg" : (grams * 1000).toFixed(1) + " mg";
}
// Use the same units on the distribution bar, timeline and organ
// comparison. Keep display() numeric for code that compares readings.
export function massLabel(grams: number, k: Metric) {
  // The six tissue labels for fuel use round to whole milligrams.
  if (mealFuel(k) && grams > 0 && grams < 0.1) return amount(grams);
  if (grams > 0 && grams < 0.1) return mealStoreLabel(grams);
  return grams.toFixed(readings[k][2]) + " g";
}
export function quantityLabel(f: Frame, k: Metric) {
  return readings[k][1] === "g" ? massLabel(f[k], k) : rateLabel(f, k) + " " + readings[k][1];
}
// Keep display() numeric for comparisons. A visible crossing should
// distinguish a positive rate below the display precision from zero.
export function rateLabel(f: Frame, k: Metric) {
  const value = display(f, k);
  if (
    (k === "absorption" || k === "fatUptake" || k === "proteinUptake" || k === "waterUptake") &&
    f[k] > 0 &&
    Number(value) === 0
  ) {
    const digits = readings[k][2];
    return "<" + (10 ** -digits).toFixed(digits);
  }
  return value;
}
