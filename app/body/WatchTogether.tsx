import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { Region } from "./organs";
import { display, readings, alternateDose, type Frame, type Case, type Metric, type Series } from "./model";
import { usualEvaporation, reducedEvaporation } from "../simulation/thermal";
import { additions } from "./recipe";
import type { Portion } from "./balance";
import { oxygenWindows } from "./mealWindows";

// Each inset is a section of the live experiment. Frame readings name
// the whole compartment, never the single patch shown under magnification.
const exercise = [
  {
    ...oxygenWindows[0],
    key: "air",
    region: "lungs",
    name: "Air sac",
    action: "O₂ into blood",
    metric: "uptake",
  },
  {
    ...oxygenWindows[1],
    key: "use",
    region: "muscle",
    name: "Muscle fibres",
    action: "O₂ used in muscle",
    metric: "muscleUse",
  },
] as const;
const water = [
  {
    key: "filter",
    region: "kidneys",
    kind: "nephron",
    name: "Kidney tubule",
    action: "Urine made",
    metric: "urine",
    point: [-62, 1104, -24],
    scale: 69,
    follow: true,
    offset: [0, 6, 0],
  },
  {
    key: "filling",
    region: "bladder",
    kind: "reservoir",
    name: "Bladder",
    action: "Urine held",
    metric: "bladder",
    point: [0, 881, 35],
    scale: 61,
    offset: [0, -16, -10],
    direction: [0.084, 0.128, 1],
  },
] as const;
// Two views of one model. Only the first projection advances it.
const heat = [
  {
    key: "gland",
    region: "skin",
    kind: "sweat",
    name: "Sweat gland",
    action: "Sweat made",
    metric: "sweat",
    point: [112, 719, 51],
    scale: 122,
  },
  {
    key: "evaporation",
    region: "skin",
    kind: "sweat",
    name: "Skin surface",
    action: "Sweat cooling",
    metric: "cooling",
    point: [112, 719, 51],
    scale: 46,
    offset: [-7, 27, 3],
    direction: [0.12, 1.03, 1],
  },
] as const;
const meals = {
  Carbs: ["Carbs", "stomach", "absorption"],
  Protein: ["Protein", "stomachProtein", "proteinUptake"],
  Fat: ["Fat", "stomachFat", "fatUptake"],
} as const;
export function liveSections(id: Case, portion: Portion, follow = false) {
  if (id === "drink") return water;
  if (id === "heat") return heat;
  if (id === "run") return exercise;
  const [food, stomach, uptake] = meals[portion];
  return [
    {
      key: "mix",
      region: "stomach",
      kind: "cutaway",
      name: "Stomach",
      action: food + " remaining",
      metric: stomach,
      point: [81, 1180, 54],
      scale: 163,
      offset: [12, -13, 0],
    },
    {
      key: "absorb",
      region: "gut",
      kind: "villus",
      name: "Intestinal villus",
      action: food + " absorbed",
      metric: uptake,
      point: [63, 1031, 78],
      scale: follow ? 30 : 103,
      follow,
      offset: [0, 8, 0],
    },
  ] as const;
}
export type LiveSection = ReturnType<typeof liveSections>[number];

export function useStageLayout() {
  const wide = "(min-width:1120px) and (min-height:600px)";
  const compact = "(min-width:320px) and (max-width:1119px) and (min-height:560px)";
  const [layout, update] = useState(() =>
    matchMedia(wide).matches ? "wide" : matchMedia(compact).matches ? "compact" : "small",
  );
  useEffect(() => {
    const large = matchMedia(wide),
      small = matchMedia(compact);
    const check = () => update(large.matches ? "wide" : small.matches ? "compact" : "small");
    check();
    large.addEventListener("change", check);
    small.addEventListener("change", check);
    return () => {
      large.removeEventListener("change", check);
      small.removeEventListener("change", check);
    };
  }, []);
  return layout;
}

type Condition = {
  what: string;
  left: string;
  right: string;
  changed: boolean;
  hint: string;
};
export function conditionFor({
  id,
  dose,
  trial,
  recipe,
}: Pick<Series, "id" | "dose" | "trial" | "recipe">): Condition | undefined {
  // A lab example, local recording or existing comparison owns its inputs.
  if (trial !== null && trial !== "runoff" && typeof trial !== "number") return;
  if (id === "heat")
    return {
      what: "Evaporates",
      left: Math.round(usualEvaporation * 100) + "%",
      right: Math.round(reducedEvaporation * 100) + "%",
      changed: trial === "runoff",
      hint: "Keep the air at " + dose + " °C. Change how much of the sweat can evaporate.",
    };
  if (id === "meal")
    return {
      what: dose + " g carbs",
      left: "Alone",
      right: "Mixed",
      changed: recipe === "mixed",
      hint:
        "Keep " +
        dose +
        " g carbohydrate. Mixed adds " +
        additions.protein +
        " g protein and " +
        additions.fat +
        " g fat.",
    };
  const drink = id === "drink",
    unit = drink ? "" : "%";
  const changed = typeof trial === "number";
  return {
    what: drink ? "Water (mL)" : "Effort",
    left: (changed ? trial : dose) + unit,
    right: (changed ? dose : alternateDose(id, dose)) + unit,
    changed,
    hint: drink
      ? "Compare two drinks at the same minute."
      : "Change exertion at the same minute. The walking pose is an illustration at a fixed speed.",
  };
}

export function CompareSections({
  choice,
  pending,
  change,
}: {
  choice: Condition;
  pending: boolean;
  change: () => void;
}) {
  return (
    <div
      className="pairCondition"
      role="group"
      aria-label={"Compare · " + choice.what}
      aria-busy={pending}
      title={choice.hint}
    >
      <span>{choice.what}</span>
      <div>
        {[choice.left, choice.right].map((text, index) => {
          const here = Boolean(index) === choice.changed;
          return (
            <button
              type="button"
              key={index}
              aria-pressed={here}
              aria-label={choice.what + " · " + text}
              disabled={pending}
              onClick={() => {
                if (!here) change();
              }}
            >
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
export function LiveSections({
  pair,
  frame,
  inspect,
  enter,
  selected,
  before,
  motion,
}: {
  motion?: (section: LiveSection) => React.ReactNode;
  before?: Frame;
  pair: readonly LiveSection[];
  frame: Frame;
  inspect: (region: Region) => void;
  enter: (section: LiveSection) => void;
  selected: Region | null;
}) {
  return (
    <>
      {pair.map((section) => {
        const { key, region, name, action } = section;
        const metric: Metric = section.metric;
        const active = selected === region;
        return (
          <div
            key={key}
            className={"liveTissue fieldGlass" + (active ? " focused" : selected ? " muted" : "")}
            data-loupe={key}
          >
            <i aria-hidden="true" />
            <button
              className="glass"
              type="button"
              title={"Select " + name + " in the body"}
              aria-pressed={active}
              aria-label={"Select in place · " + name}
              onClick={() => inspect(region)}
            />
            <div className="fieldCaption">
              <button type="button" onClick={() => enter(section)} aria-label={"Enter · " + name}>
                <strong>{name}</strong>{" "}
                <span>
                  Enter <ChevronRight size={15} />
                </span>
              </button>
              <div>
                {action}{" "}
                <b>
                  {before && <em>{display(before, metric) + " → "}</em>}
                  {display(frame, metric)} {readings[metric][1]}
                </b>
              </div>
              {motion?.(section)}
            </div>
          </div>
        );
      })}
    </>
  );
}
