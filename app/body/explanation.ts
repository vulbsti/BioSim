import { samples, sampleId, bloodInput, coronaryFinding } from "../simulation/prepared";
import {
  display,
  mealStoreLabel,
  type Metric,
  type Frame,
  type Series,
  type Case,
  type Trial,
} from "./model";
import { amount, mealFuel, used } from "./mealUse";
import type { Region } from "./organs";

// These are linked readings at one instant. They can change together.
export const links: Partial<Record<Metric, [Region, string]>> = {
  muscleUse: ["muscle", "O₂ used"],
  content: ["lungs", "O₂ per litre"],
  saturation: ["lungs", "Saturation"],
  carried: ["heart", "O₂ pumped"],
  delivery: ["muscle", "O₂ delivered"],
  gfr: ["kidneys", "Filtered"],
  urineTotal: ["bladder", "Made"],
  branchSupply: ["heart", "Supply"],
  heartRate: ["heart", "Pulse"],
  breaths: ["lungs", "Breaths"],
  muscleFlow: ["muscle", "Blood flow"],
  absorption: ["gut", "Absorbing"],
  glucose: ["pancreas", "Glucose"],
  insulin: ["pancreas", "Insulin"],
  mealLiver: ["liver", "In liver"],
  stomachFat: ["stomach", "Stomach"],
  gutFat: ["gut", "Intestine"],
  fatUptake: ["gut", "Absorbing"],
  lymphFat: ["gut", "In lymph"],
  stomachProtein: ["stomach", "Stomach"],
  gutProtein: ["gut", "Intestine"],
  proteinUptake: ["gut", "Absorbing"],
  absorbed: ["gut", "Absorbed"],
  adh: ["kidneys", "ADH"],
  urine: ["kidneys", "Urine"],
  bladder: ["bladder", "Bladder"],
};
export function comparison({ trial, dose, id, recipe }: Series) {
  if (typeof trial === "number") {
    const unit = id === "run" ? "%" : " mL";
    return [dose + unit, trial + unit];
  }
  if (trial === "aldosterone") return ["Steady response", "Usual response"];
  if (trial === "adrenaline") return ["Steady release", "Usual release"];
  if (trial === "protease") return ["Half protease", "Usual activity"];
  if (trial === "lipase") return ["Half activity", "Usual activity"];
  if (trial === "retention") return ["With scan", "Model only"];
  if (trial === "free-emptying") return ["Model only", "With scan"];
  if (trial === "acidity") return ["Fixed pH 4", "Fixed pH 2"];
  if (trial === "runoff") return ["25% evaporates", "75% evaporates"];
  if (trial === "walk") return ["Meal + walk", "Meal only"];
  const sample = sampleId(trial);
  if (sample) return samples[sample].pair;
  if (id === "meal" && recipe === "mixed") return ["Mixed meal", "Carbs only"];
  return [{ run: "Exercise", drink: "Water", meal: "Meal", heat: "Heat" }[id], "Rest"];
}
export function phase(id: Case, trial: Trial, f: Frame) {
  switch (id) {
    case "run":
      return f.time === 0 ? "Start" : f.time > 1200 ? "Recovery" : "Exercising";
    case "drink":
      return "One drink";
    case "meal":
      return trial === "walk"
        ? f.time <= 1200
          ? "Before walk"
          : f.time <= 2400
            ? "Walking"
            : "After walk"
        : trial === "sensitivity"
          ? "Half sensitivity"
          : "After eating";
    case "heat":
      return "Heat";
  }
}
export function question(data: Series, f: Frame) {
  if (data.trial === "aldosterone") return "Can the kidneys hold on to salt?";
  if (data.trial === "adrenaline") return "What if adrenaline release stays steady?";
  if (data.trial === "ldl") return "Can LDL show a blockage?";
  if (data.trial === "scan") return "Can this branch keep up?";
  if (data.trial === "hemoglobin") return "Same effort, less oxygen?";
  if (data.trial === "ferritin") return "What can ferritin tell us?";
  if (data.trial === "filtration") return "What if less fluid is filtered?";
  if (data.trial === "protease") return "When can protein cross the wall?";
  if (data.trial === "lipase") return "What breaks down fat?";
  if (data.trial === "retention" || data.trial === "free-emptying") return "How much has left the stomach?";
  if (data.trial === "acidity") return "How does acidity affect protein?";
  if (data.trial === "runoff") return "More sweat, less cooling?";
  if (data.trial === "walk") return "What if I walk after eating?";
  if (data.trial === "sensitivity") return "What if insulin has less effect?";
  if (data.recipe === "mixed") return "Where does each nutrient go?";
  if (data.id === "run" && f.time > 1200) return "Why does recovery take time?";
  if (typeof data.trial === "number")
    return data.id === "run" ? "What changes with effort?" : "Does drink size matter?";
}
// Each instant has its own total output, including in a matched effort comparison.
export function muscleShare(f: Frame) {
  return f.output > 0 ? (100 * f.muscleFlow) / f.output : 0;
}
export function showPump(data: Series, k: Metric) {
  return data.id === "run" && k === "muscleFlow" && (!data.trial || typeof data.trial === "number");
}
export function explain(data: Series, i: number, k: Metric) {
  const f = data.frames[i],
    r = data.reference[i];
  const pair = (key: Metric) => display(f, key) + " vs " + display(r, key);
  if (data.trial === "aldosterone")
    return "Aldosterone asks the kidneys to recover more sodium. Compare the usual delay with holding the kidneys at their resting response.";
  if (data.trial === "adrenaline")
    return "Keep the same effort. Hold adrenaline release at its resting rate from the start. Compare the blood level, pulse and output with the usual response.";
  const share = (a: Frame) => Math.round(muscleShare(a)) + "%";
  if (data.trial === "ldl")
    return `LDL is ${coronaryFinding(data.trial)?.ldl} mg/dL. No location or narrowing was supplied. Both runs assume an open artery. Add the fictional scan to see what changes.`;
  if (data.trial === "scan")
    return `LDL is still ${coronaryFinding(data.trial)?.ldl} mg/dL. A separate scan reports ${coronaryFinding(data.trial)?.loss}% diameter loss in one coronary branch. Compare its supply with the same branch open.`;
  if (data.trial === "ferritin")
    return "This example has ferritin alone. Hemoglobin is unknown, so both runs keep the same assumed oxygen capacity. Open Inputs to see why.";
  if (data.trial === "hemoglobin")
    return "Saturation is the percentage of occupied binding sites. A litre of blood can carry less oxygen even with a similar percentage. Compare the amounts at the same effort.";
  if (data.trial === "filtration")
    return "Keep the same drink and reduce the model’s filtering capacity. Follow the change from the kidneys to the bladder.";
  if (data.id === "run") {
    if (f.time === 0)
      return "The muscles are at rest. Press play to see blood flow rise as work begins. Watch the arms and legs.";
    if (f.time > 1200 && f.time <= 1320)
      return (
        "Effort stopped at 20 min. Muscle vessels stay open for a while. They still receive " +
        display(f, "muscleFlow") +
        " L/min of blood as the pulse slows."
      );
    if (f.time > 1320)
      return "During recovery, muscle blood flow and pulse settle toward rest. Compare them with the instant exercise ended at 20 min.";
    if (k === "heartRate")
      return (
        "Each beat moves blood. At " +
        display(f, "heartRate") +
        " beats a minute the heart pumps " +
        display(f, "output") +
        " litres per minute."
      );
    if (k === "breaths")
      return (
        "Faster, deeper breaths bring in oxygen. The lungs move " +
        pair("ventilation") +
        " litres of air each minute."
      );
    if (k === "muscleUse")
      return "Working muscles use oxygen to release energy from fuel. Follow oxygen into a muscle fibre to see the exchange.";
    return (
      "Muscles receive " +
      share(f) +
      " of the blood the heart pumps, compared with " +
      share(r) +
      " " +
      (data.trial ? "in the other run." : "at rest.") +
      " Brighter limbs show more flow. Tap a thigh."
    );
  }
  if (data.id === "meal") {
    if (k === "absorption")
      return "The intestine passes sugar into blood bound for the liver. Absorption is how many grams cross each minute.";
    if (data.trial === "retention" || data.trial === "free-emptying")
      return "The scan example records the fraction of a solid marker left in the stomach. The model uses that fraction for each solid nutrient. Follow the change into the intestine.";
    if (data.trial === "protease")
      return data.recipe === "mixed"
        ? "Compare the amount of meal protein in small pieces ready for uptake, then the rate at which the lining absorbs it."
        : "There is no protein to split in this meal.";
    if (data.trial === "lipase")
      return data.recipe === "mixed"
        ? "Open the digestive ducts in the pancreas. Compare fat splitting and uptake with half the usual lipase activity."
        : "This meal has no fat for lipase to act on. Add protein and fat to try the comparison.";
    if (data.trial === "acidity")
      return f.proteinIn
        ? "Follow protein to the stomach and enter a gland. Compare how much was split at the two fixed pH settings."
        : "No protein was added. Switch on protein and fat to see what changes with the same food.";
    if (data.recipe === "mixed") {
      if (k.endsWith("Fat") || k.startsWith("fat"))
        return "The pale branches collect fat from the intestine. Choose Lymph duct to see how it reaches a vein near the left collarbone. Full body shows the whole route.";
      if (k.endsWith("Protein") || k.startsWith("protein"))
        return "Amino acids from this meal cross the lining and enter blood. Select the peach portal vein to see how much has reached the liver. Used includes conversion to other fuels.";
      if (data.trial === null)
        return "Compare the same carbohydrate with added protein and fat. Choose a nutrient below the body, then follow it into the stomach.";
    }
    if (k === "insulin")
      return "Teal marks the pancreas releasing insulin. Open its islet, then inspect muscle to see how much of this meal it has stored.";
    if (k === "mealLiver")
      return "The liver stores sugar as glycogen. This reading counts only the part of this meal still stored there.";
    if (k === "mealUsed")
      return "This is fuel used from the meal so far. Muscles can also draw on stores they had before eating.";
    if (k === "mealStored")
      return "This counts reserves built from this meal across the body. Compare the liver’s share by selecting In liver.";
    if (k === "mealCirculating")
      return "This counts sugar from the meal in blood and tissues outside storage. Blood glucose also includes sugar from other sources.";
    if (k === "mealDigest")
      return "These grams are still in the stomach and intestine. Watch the bar shift as sugar enters the blood.";
    if (data.trial === "walk")
      return f.time <= 1200
        ? "Both runs have the same meal. The walk starts at 20 minutes and ends at 40. Watch where the curves split."
        : f.time <= 2400
          ? "Walking muscles use more fuel. The body has used " +
            pair("mealUsed") +
            " g from this meal so far. The walk ends at 40 min."
          : "The walk ended at 40 min. Sugar can still enter from the gut. Watch how the gap between the curves changes.";
    if (data.trial === "sensitivity")
      return "The model halves tissues’ response to insulin. Compare the signal with how much sugar gets stored.";
    return "Gold follows the meal through the gut and into the liver. Teal marks insulin release from the pancreas. Select a part to explore it.";
  }
  if (data.id === "drink") {
    if (k === "absorbed")
      return "Green shows water crossing into blood now. Absorbed counts everything that has crossed so far. It mixes with body water.";
    if (k === "water" || k === "intestinalWater")
      return "The drink moves from stomach to intestine before absorption. Select Absorbed to see how much has crossed into blood.";
    if (k === "bladder")
      return "The bladder collects all urine, including water already in the body. Its volume can keep rising as urine production slows.";
    if (typeof data.trial === "number" && (k === "adh" || k === "urine"))
      return (
        "ADH tells the kidneys to save water. The signal is " +
        pair("adh") +
        " times baseline. Compare how much leaves as urine."
      );
    if (k === "adh")
      return "ADH tells the kidneys to save water. With a weaker signal, less of the filtered water returns to the blood.";
    return "Green veins show water entering blood. As the signal to save water (ADH) falls, the kidneys release more urine along the gold tubes.";
  }
}
export function adrenalComparison(f: Frame, r: Frame) {
  if (!f.time) return "Same starting point. Only the adrenal response changes. Advance into the run.";
  if (f.time <= 40)
    return "The exercise and nerve signals reach the heart first. It takes time for extra adrenaline to reach the arteries.";
  if (f.time > 1200 && r.adrenaline - f.adrenaline > 0.1)
    return "Both glands are near resting release now. More adrenaline still circulates after the usual response.";
  if (f.time > 1200)
    return "The extra signal has mostly cleared. Compare the two runs just after 20 minutes.";
  return "Same effort. With release held at rest, nerves and exercise still speed the heart.";
}
export function insight(data: Series, i: number, k: Metric) {
  if (data.trial === "aldosterone")
    return "Here, the glands keep responding while the kidneys ignore changes in aldosterone. Look at the sodium in urine after an hour.";
  if (data.trial === "adrenaline") return adrenalComparison(data.frames[i], data.reference[i]);
  const f = data.frames[i],
    r = data.reference[i];
  if (data.trial === "ldl")
    return "The blood result alone does not change the opening. Actual supply is unknown.";
  if (data.trial === "scan")
    return (
      "The branch supplies " +
      Math.round(f.branchSupply) +
      "% of the model’s local need. " +
      (f.branchSupply < 99.5
        ? "Scrub back to rest to see how demand changes."
        : "Raise the effort or advance into the run.") +
      " Total pump output is held equal."
    );
  if (bloodInput(data.trial))
    return (
      display(f, "content") +
      " versus " +
      display(r, "content") +
      " mL of oxygen per litre. Muscles receive " +
      display(f, "delivery") +
      " versus " +
      display(r, "delivery") +
      " mL/min."
    );
  if (data.trial === "filtration")
    return (
      "The kidneys filter " +
      display(f, "gfr") +
      " versus " +
      display(r, "gfr") +
      " mL/min. The bladder has collected " +
      display(f, "bladder") +
      " mL."
    );
  if (data.id === "heat") {
    if (k === "otherVapor")
      return "This includes water vapor lost with each breath and other background losses.";
    if (k === "vapor")
      return (
        "Mist marks invisible vapor. " +
        display(f, "vapor") +
        " mL evaporated so far. Right now " +
        (f.sweat * f.efficiency).toFixed(1) +
        " mL/min removes " +
        display(f, "cooling") +
        " W of heat."
      );
    if (k === "runoff")
      return (
        "Blue trails show sweat running down the skin. " +
        display(f, "runoff") +
        " mL lost so far. The current " +
        (f.sweat * (1 - f.efficiency)).toFixed(1) +
        " mL/min adds no evaporative cooling."
      );
    if (k === "urineTotal")
      return "Urine adds to the water lost in sweat. Follow the signal to the kidney to see how much water returns to blood.";
    if (data.trial === "runoff")
      return (
        "Same air temperature. Reducing evaporation gives " +
        display(f, "cooling") +
        " W of cooling versus " +
        display(r, "cooling") +
        " W."
      );
    return "Mist shows invisible vapor. Blue trails show runoff. Try 25% evaporation to see how much cooling the body loses.";
  }
  if (data.id === "run") {
    if (f.time > 1200)
      return (
        "Since stopping, pulse went from " +
        display(data.frames[120], "heartRate") +
        " to " +
        display(f, "heartRate") +
        " bpm. Muscle oxygen use is now " +
        display(f, "muscleUse") +
        " mL/min."
      );
    if (f.time === 0) return "Both start at the same resting pulse. Press play to begin.";
    return (
      "The heart pumps " +
      display(f, "output") +
      " L/min. Of that, " +
      display(f, "muscleFlow") +
      " L/min reaches skeletal muscle."
    );
  }
  if (data.id === "meal") {
    if (k === "fatCirculating")
      return (
        "Of this meal’s fat, " +
        amount(f.fatInBlood) +
        " is in blood and " +
        amount(f.fatAtTissues) +
        " in tissue outside reserves. The windows show one example of the handoff."
      );
    if (k === "fatStored")
      return (
        "The reserve holds " +
        display(f, "fatReserve") +
        " mg from this meal. The orange band is magnified. It does not measure the size or location of a fat deposit."
      );
    const fuel = mealFuel(k);
    if (fuel === "aminoAcids")
      return "The original amino acids leave the protein count here. The model does not follow their label into the new sugar.";
    if (fuel) {
      const g = used(f, "muscle", fuel);
      return data.trial === "walk"
        ? "Muscles used " +
            amount(g) +
            " with a walk and " +
            amount(used(r, "muscle", fuel)) +
            " without one. White ticks show the amount without walking."
        : "Muscles have used " + amount(g) + " so far. Add a walk and compare the same meal at minute 45.";
    }
    if (k === "mealStored")
      return (
        "The liver holds " +
        mealStoreLabel(f.mealLiver) +
        " and skeletal muscle holds " +
        mealStoreLabel(f.mealMuscle) +
        " of this meal’s sugar as glycogen. Each sample shows tissue from a much larger store."
      );
    if (data.trial === "protease")
      return data.recipe === "mixed"
        ? display(f, "proteinProcessed") +
            " g has reached absorbable size so far versus " +
            display(r, "proteinProcessed") +
            " g at usual activity. Ready for uptake counts only what is still in the intestine."
        : "This meal contains no dietary protein.";
    if (data.trial === "retention" || data.trial === "free-emptying") {
      const marked = data.trial === "retention" ? f : r;
      const usual = marked === f ? r : f;
      return (
        "Carbs still in the stomach at this minute · " +
        display(marked, "stomach") +
        " g with the example scan and " +
        display(usual, "stomach") +
        " g with model emptying."
      );
    }
    if (data.trial === "lipase")
      return data.recipe === "mixed"
        ? display(f, "fatSplit") +
            " g split at half activity compared with " +
            display(r, "fatSplit") +
            " g at usual activity. Follow the other products into lymph."
        : "This meal contains no dietary fat. The enzyme has no meal fat to split.";
    if (data.recipe === "mixed" && (k.startsWith("fat") || k.endsWith("Fat")))
      return (
        display(f, "lymphFat") +
        " g of fat is in lymph now. " +
        display(f, "fatStored") +
        " g has reached storage. In transit counts blood and tissues outside storage."
      );
    if (data.recipe === "mixed" && (k.startsWith("protein") || k.endsWith("Protein")))
      return (
        display(f, "proteinDigest") +
        " g of protein remains in the stomach and intestine. " +
        display(f, "proteinStored") +
        " g is in reserves."
      );
    if (data.trial === "acidity")
      return (
        display(f, "cutProtein") +
        " g of protein partly split at pH 4 vs " +
        display(r, "cutProtein") +
        " g at pH 2. This model holds pH fixed."
      );
    if (data.trial === "sensitivity" || k === "insulin")
      return (
        "The body has stored " +
        display(f, "mealStored") +
        " g of carbohydrate versus " +
        display(r, "mealStored") +
        " g."
      );
    if (data.trial === "walk")
      return "Only the solid line includes a 20-minute walk. The shaded band marks it on the timeline.";
    return (
      display(f, "mealDigest") +
      " g of the original " +
      data.dose +
      " g is still in the stomach and intestine."
    );
  }
  if (data.id === "drink")
    return (
      display(f, "absorbed") +
      " mL absorbed. The bladder holds " +
      display(f, "bladder") +
      " mL from all sources."
    );
}
