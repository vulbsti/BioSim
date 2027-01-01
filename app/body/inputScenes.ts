import { sampleId, type SampleId } from "../simulation/prepared";
import { experiments, steps, type Case, type Metric, type Series, type Trial } from "./model";

export type Condition = SampleId | "runoff";
export function condition(trial: Trial): Condition | undefined {
  return trial === "runoff" ? trial : sampleId(trial);
}

// One example per question. Channels are explicit because a serum
// result, a local scan and a model setting play different roles.
type Question = {
  id: Case;
  name: string;
  picture: string;
  title: string;
  options: readonly Condition[];
  result: Metric;
  outcome: string;
  action: string;
  at: number;
};
export const questions: Question[] = [
  {
    id: "run",
    name: "Blood",
    picture: "vessels-delivery",
    title: "How much oxygen can blood carry?",
    options: ["ferritin", "hemoglobin"],
    result: "content",
    outcome: "O₂ per litre of arterial blood",
    action: "See oxygen delivery",
    at: 48,
  },
  {
    id: "run",
    name: "Artery",
    picture: "heart-activity",
    title: "Can LDL tell us where an artery narrows?",
    options: ["ldl", "scan"],
    result: "branchSupply",
    outcome: "Supply to one branch",
    action: "See on body",
    at: 48,
  },
  {
    id: "meal",
    name: "Insulin",
    picture: "islet",
    title: "More insulin, less sugar stored?",
    options: ["sensitivity"],
    result: "mealMuscle",
    outcome: "Meal sugar stored in muscle",
    action: "Compare tissues",
    at: 120,
  },
  {
    id: "drink",
    name: "Kidneys",
    picture: "kidneys-nephron",
    title: "What if the kidneys filter less?",
    options: ["filtration"],
    result: "gfr",
    outcome: "Both kidneys filter",
    action: "Inspect the filter",
    at: 120,
  },
  {
    id: "heat",
    name: "Sweat",
    picture: "sweat",
    title: "What if more sweat runs off?",
    options: ["runoff"],
    result: "cooling",
    outcome: "Cooling by evaporation",
    action: "Inspect sweat",
    at: 144,
  },
];

export function investigation(key: Condition) {
  return questions.find((q) => q.options.includes(key))!;
}
export function suggested(id: Case): Condition {
  return id === "meal"
    ? "sensitivity"
    : id === "heat"
      ? "runoff"
      : id === "drink"
        ? "filtration"
        : "hemoglobin";
}

// Preview another experiment without switching to it. Explicitly starting
// a different run uses its own dose and time. Staying here preserves both.
export function sceneFor(series: Series, index: number, key: Condition) {
  const q = investigation(key),
    same = series.id === q.id,
    exp = experiments[q.id];
  const t = same ? index : q.at,
    dose = same ? series.dose : exp.start;
  const seconds = Math.round((t * exp.minutes * 60) / steps);
  const recipe = q.id === "meal" && (same ? series.recipe === "mixed" : true);
  const query = new URLSearchParams({
    case: q.id,
    dose: String(dose),
    t: String(t),
    compare: key,
    trace: q.result,
  });
  if (recipe) query.set("food", "mixed");
  if (key === "scan" || key === "ldl") {
    const pulse = "/pulse/?" + query + "#artery";
    query.set("live", "1");
    query.set("wide", "1");
    query.set("still", "1");
    return { same, exp, dose, seconds, recipe, pulse, href: same ? undefined : "/body/?" + query };
  }
  if (key === "sensitivity") {
    query.set("watch", "insulin");
    query.set("pair", "1");
  } else if (key === "filtration") {
    query.set("organ", "kidneys");
    query.set("view", "nephron");
  } else if (key === "runoff") {
    query.set("organ", "skin");
    query.set("view", "sweat");
  } else query.set("watch", "oxygen");
  return { same, exp, dose, seconds, recipe, href: same ? undefined : "/body/?" + query };
}
