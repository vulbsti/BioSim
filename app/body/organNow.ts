import { display, type Case, type Frame, type Metric } from "./model";
import { intestinalBalance, type Portion } from "./balance";
import type { Region } from "./organs";

// A named stretch has a job and an adjoining structure. The model
// reports the stomach outlet and the whole intestinal balance. It
// cannot assign a measured share of that balance to one loop.
export function bowelNow(
  view: string,
  f: Frame,
  balance: ReturnType<typeof intestinalBalance>,
):
  | {
      next: Region;
      nextView?: "jejunum" | "ileum";
      metric: Metric;
      note: string;
      cue: string;
      scope: string;
    }
  | undefined {
  const { held, incoming, crossing, element } = balance;
  const drink = element === "water",
    fat = element === "fat";
  const substance = drink ? "Water" : fat ? "Fat" : element === "protein" ? "Amino acids" : "Sugar";
  const upstream = !f.time;
  if (view === "surface~duodenum~activity") {
    return {
      next: "gut",
      nextView: "jejunum",
      metric: incoming,
      scope: "Flow from the stomach",
      note:
        "This first bend receives " +
        (drink ? "water" : "food and digestive juices") +
        ". " +
        (upstream
          ? "Move time forward to see the first delivery."
          : f[incoming] > 0
            ? "Follow the " + (drink ? "blue current" : "smaller pieces") + " around the bend to the jejunum."
            : "Nothing is arriving from the stomach now."),
      cue: upstream ? "Before delivery" : f[incoming] > 0 ? "Around the bend" : "Past the bend",
    };
  }
  const site =
    view === "surface~jejunum~activity" ? "jejunum" : view === "surface~ileum~activity" ? "ileum" : undefined;
  if (site) {
    const job =
      site === "jejunum"
        ? "Folds in these middle loops bring the contents against the lining."
        : "These last loops absorb material and pass the remainder to the large intestine.";
    const transfer =
      substance + (fat ? " enters lymph in tiny packages." : " crosses into small blood vessels.");
    const waiting = upstream
      ? "Move time forward to see uptake."
      : "No uptake from this " + (drink ? "drink" : "meal") + " right now.";
    return {
      next: "vessels",
      nextView: site,
      metric: crossing,
      scope: "Uptake across the whole intestine",
      note: job + " " + (f[crossing] > 0 && !upstream ? transfer : waiting),
      cue: upstream || !f[crossing] ? "No uptake now" : substance + (fat ? " into lymph" : " into blood"),
    };
  }
  if (view === "surface~large~activity") {
    return {
      next: "gut",
      nextView: "ileum",
      metric: held,
      scope: "Amount in the small intestine",
      note:
        "The large intestine receives what the small intestine leaves behind. " +
        (drink
          ? "The graph tracks water upstream. Select Meal to see what happens inside the colon."
          : "Enter the colon to see water and fibre in a separate, slower example."),
      cue: "Upstream",
    };
  }
}

// A link changes the selected organ on this body. Its reading and the
// receiving organ's reading both come from the current simulation frame.
// Leave local selections and other experiments to their own explanations.
export function organNow(
  id: Case,
  organ: Region,
  f: Frame,
  portion: Portion,
): { note: string; cue: string; next: Region } | undefined {
  const value = (key: Metric) => display(f, key);
  if ((id === "meal" || id === "drink") && (organ === "stomach" || organ === "gut")) {
    const water = id === "drink";
    const { element, held } = intestinalBalance(water, portion);
    const stomach = water
      ? "water"
      : portion === "Protein"
        ? "stomachProtein"
        : portion === "Fat"
          ? "stomachFat"
          : "stomach";
    const unit = water ? "mL" : "g";
    if (organ === "stomach")
      return {
        cue: value(stomach) + " " + unit + " left in stomach",
        note: `The stomach holds ${value(stomach)} ${unit} of ${element}. Follow the outlet to the intestine, which holds ${value(held)} ${unit}.`,
        next: "gut",
      };
    if (water)
      return {
        cue: value("absorbed") + " mL absorbed",
        note: f.time
          ? `Blue pockets show water from this drink. The gut holds ${value(held)} mL and the body has absorbed ${value("absorbed")} mL.`
          : "The drink is still in the stomach. Move the clock forward to see water enter the gut.",
        next: "kidneys",
      };
    if (portion === "Fat")
      return {
        cue: value("lymphFat") + " g of fat in lymph",
        note: `The gut holds ${value(held)} g of fat. ${value("lymphFat")} g from this meal is travelling through lymph.`,
        next: "vessels",
      };
    const protein = portion === "Protein";
    return {
      cue: value(held) + " g left in the gut",
      note: `The gut holds ${value(held)} g of ${element}. Blood going to the liver carries ${value(protein ? "proteinPortal" : "taggedPortal")} mg/dL of ${protein ? "amino acids" : "glucose"} from this meal.`,
      next: "liver",
    };
  }
  if (id === "meal") {
    if (organ === "liver" && portion === "Protein")
      return {
        cue: value("proteinLiver") + " mg in liver fluid",
        note: `The liver receives amino acids through the portal vein. The model tracks ${value("proteinLiver")} mg from this meal in liver tissue fluid.`,
        next: "gut",
      };
    if (organ === "liver" && portion === "Fat")
      return {
        cue: value("fatReturn") + " g reached blood",
        note: `Track fat from the gut through lymph into blood. The model shows ${value("lymphFat")} g in lymph and ${value("fatReturn")} g that has reached blood.`,
        next: "vessels",
      };
    if (organ === "liver")
      return {
        cue: value("mealLiver") + " g stored from meal",
        note: `The liver holds ${value("stored")} g of glycogen. Sugar from this meal accounts for ${value("mealLiver")} g.`,
        next: "pancreas",
      };
    if (organ === "pancreas")
      return {
        cue: "Insulin release " + value("release") + "×",
        note: `The pancreas releases insulin at ${value("release")}× its resting rate. The insulin level in blood is ${value("insulin")}× baseline.`,
        next: "liver",
      };
  }
  if (id === "drink" || id === "heat") {
    if (organ === "kidneys")
      return {
        cue: "Filtering " + value("gfr") + " mL/min",
        note: `Both kidneys filter ${value("gfr")} mL/min. They return most of this fluid to blood and pass ${value("urine")} mL/min to urine.`,
        next: id === "drink" ? "bladder" : "skin",
      };
    if (organ === "bladder")
      return {
        cue: value("bladder") + " mL held",
        note: `The bladder holds ${value("bladder")} mL of urine. The kidneys are producing ${value("urine")} mL/min.`,
        next: "kidneys",
      };
  }
  if (organ === "skin" && (id === "heat" || id === "run"))
    return {
      cue: value("cooling") + " W lost to evaporation",
      note: `Skin releases ${value("sweat")} mL of sweat per minute. Evaporation carries away ${value("cooling")} W of heat.`,
      next: id === "heat" ? "kidneys" : "heart",
    };
  if (organ === "heart") {
    const flow =
      id === "meal"
        ? "The gut receives " + value("gutFlow") + " L/min."
        : id === "drink"
          ? "The kidneys receive " + value("kidneyFlow") + " L/min."
          : "";
    return {
      cue: value("strokeVolume") + " mL per beat",
      note: flow
        ? `At ${value("heartRate")} beats a minute the heart pumps ${value("output")} L/min. ${flow}`
        : `Each beat moves about ${value("strokeVolume")} mL. At ${value("heartRate")} beats a minute, the heart pumps ${value("output")} L/min.`,
      next: id === "run" ? "muscle" : id === "heat" ? "skin" : id === "drink" ? "kidneys" : "gut",
    };
  }
  if (organ === "lungs")
    return {
      cue: value("tidal") + " mL per breath",
      note: `Together the lungs draw in ${value("tidal")} mL per breath. Blood picks up ${value("uptake")} mL of oxygen per minute on its way to the heart.`,
      next: "heart",
    };
  if (id === "run" && organ === "muscle")
    return {
      cue: value("muscleUse") + " mL O₂ used/min",
      note: `All skeletal muscles together receive ${value("muscleFlow")} L of blood and use ${value("muscleUse")} mL of oxygen per minute.`,
      next: "lungs",
    };
  if (organ === "brain")
    return {
      cue: value("brainFlow") + " L/min to the brain",
      note: `Blood supplies the whole brain at ${value("brainFlow")} L/min out of the heart’s ${value("output")} L/min.`,
      next: "heart",
    };
}
