import { shareReading } from "./mealBlood";
import { amount, used } from "./mealUse";
import { ChevronRight, Play, Pause } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Region } from "./organs";
import { quantityLabel, alternateDose, type Frame, type Case, type Metric, type Series } from "./model";
import { usualEvaporation, reducedEvaporation } from "../simulation/thermal";
import { additions } from "./recipe";
import { gastricState, showsOutflow } from "./gastric";
import { bendLength, crossSection, pylorusAt } from "./inletGeometry";
import type { Portion } from "./balance";
import { usePreviews } from "./gallery";
import { crossingSpan, oxygenWindows, placePreviews, widePhone } from "./mealWindows";
import { passageEye } from "./insideBend";
import { absorptionEye } from "./absorptionStudy";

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
    // The capillary, fibre boundary and receiving folds must be
    // readable together in the small whole-body window.
    scale: 4.06,
    offset: [-0.32, 1.17, 0.63],
    key: "use",
    region: "muscle",
    name: "Muscle fibres",
    action: "O₂ used in muscle",
    metric: "muscleUse",
  },
] as const;
// Both openings fit inside the circular mask, including the lower
// volumes when the back wall folds close to the eye.
const floorAngle = 76;
const water = [
  {
    key: "filter",
    region: "kidneys",
    kind: "nephron",
    name: "Kidney tubule",
    action: "Urine made",
    metric: "urine",
    point: [-62, 1104, -24],
    scale: 61,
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
    scale: 2 * passageEye.radius * Math.tan((floorAngle * Math.PI) / 360),
    fov: floorAngle,
  },
] as const;
// A fixed field of view keeps the base still as the dome expands.
// The other view looks out from within this same volume at both inlets.
const storedWater = [
  water[0],
  { ...water[1], scale: 117, fov: 23, offset: [0, 5, 0], storage: true },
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
    scale: 30,
    offset: [-9, 26.6, 1.7],
    direction: [0.09, 0.68, 1],
  },
] as const;
const stomachOutlet = crossSection(pylorusAt / bendLength).p.toArray();
const meals = {
  Carbs: ["Carbs", "stomach", "absorption"],
  Protein: ["Protein", "stomachProtein", "proteinUptake"],
  Fat: ["Fat", "stomachFat", "fatUptake"],
} as const;
export function liveSections(
  id: Case,
  portion: Portion,
  follow = false,
  downstream = false,
  drinking = false,
  phase?: () => number,
  walkingMeal = false,
  jets = false,
) {
  if (id === "drink" && !drinking) return jets ? water : storedWater;
  if (id === "heat") return heat;
  if (id === "run") return exercise;
  const [food, stomach, uptake] =
    id === "drink" ? (["Water", "water", "waterUptake"] as const) : meals[portion];
  const gastric = {
    key: "mix",
    region: "stomach",
    kind: "cutaway",
    name: "Stomach",
    action: food + " remaining",
    metric: stomach,
    // Anchor the link to the pylorus on the atlas. This section has its
    // own wall coordinates. A fixed eye keeps the ring, the returning
    // piece and the flake crossing the ring in the same frame.
    point: stomachOutlet,
    scale: 47,
    offset: [-35, -38, 0],
    direction: [0, 0.035, 1],
  } as const;
  if (walkingMeal && id === "meal" && !downstream) return [gastric, exercise[1]] as const;
  const protein = portion === "Protein";
  const inlet = {
    key: "lobule",
    region: "liver",
    kind: "sinusoids",
    name: "Liver lobule",
    action: protein ? "Meal amino acids" : "Meal glucose",
    metric: protein ? "proteinPortal" : "taggedPortal",
    point: [-64, 1193, 43],
    scale: 30.4,
    offset: [44.5, -1.62, 0],
    direction: [0.074, -0.16, 1],
  } as const;
  const junction = {
    key: "junction",
    region: "vessels",
    kind: "lymph-valve",
    name: "Lymph into blood",
    action: "Fat entering vein",
    metric: "lymphOutflow",
    point: [24, 1421, 16],
    scale: 10.72,
    offset: [0, 1.12, 0],
    direction: [0.045, -0.187, 1],
  } as const;
  return [
    downstream ? (portion === "Fat" ? junction : inlet) : gastric,
    {
      key: "absorb",
      region: "gut",
      kind: "villus",
      name: "Intestinal villus",
      action: id === "drink" ? "Into blood" : food + " absorbed",
      metric: uptake,
      point: [63, 1031, 78],
      get scale() {
        return follow ? crossingSpan(phase?.() ?? 0, food === "Fat", food === "Carbs") : 103;
      },
      direction: follow ? (food === "Carbs" ? ([0.35, 0.055, 1] as const) : absorptionEye) : undefined,
      follow,
      offset: [0, 8, 0],
    },
  ] as const;
}
export type LiveSection = ReturnType<typeof liveSections>[number];

// A magnified section and the reading beside it have different scales.
// Keep the part a visitor picked even when two sections share an organ.
export function sectionInfo(s: LiveSection, metric: Metric = s.metric) {
  const text = {
    air: [
      "This air sac expands with a breath. Oxygen crosses the thin wall into passing blood. Carbon dioxide travels back into the air sac.",
      "Total uptake by both lungs",
    ],
    use: [
      "Red cells carry oxygen past muscle fibres. Red shading on the body shows how much blood reaches all the muscles together. Gold folds in the close-up brighten as the muscles use more oxygen. A flash marks where a pair arrives.",
      "Total oxygen use by muscle",
    ],
    junction: [
      "The pale duct empties near the left collarbone. Its valve opens into a vein. The gold package shows one possible crossing by fat absorbed earlier.",
      "Meal fat entering the circulation",
    ],
    lobule: [
      "This is a tiny unit of liver tissue. Blood from the intestine arrives at its edges and joins arterial blood. Follow the red cells inward. Bile travels in the opposite direction.",
      "From this meal in portal blood",
    ],
    mix: [
      s.metric === "water"
        ? "This ring of muscle is the pylorus, the stomach’s outlet. When it opens, water can pass to the left into the first bend of the small intestine."
        : "This ring of muscle is the pylorus. During emptying, a small flake passes through to the left into the intestine. A larger piece rolls back into the stomach for more mixing.",
      "Amount left in the whole stomach",
    ],
    absorb: [
      s.metric === "waterUptake"
        ? "A blue cluster crosses this finger of the intestinal lining into blood. Absorbed water mixes with the rest of the body’s water. The kidneys filter blood from that shared supply."
        : s.metric === "fatUptake"
          ? "This projection of the intestinal lining takes up digested fat. Follow a package of fat into the central lymph vessel."
          : s.metric === "absorption"
            ? "The big glucose ring follows one crossing through a cell of this villus. More small rings cross beside it as the whole intestine absorbs more per minute. They illustrate the rate. Each cell’s share is unknown."
            : "This projection of the intestinal lining is a villus. Nutrients cross the cells on its surface and enter small blood vessels.",
      "Total uptake in the small intestine",
    ],
    filter: [
      "A filter passes water and small solutes into this tubule. Much of the water returns to blood. In the collecting duct, a wider gold band shows more urine leaving the kidneys. Select a blue ring there to inspect a water channel.",
      metric === "gfr"
        ? "Water filtered by both kidneys"
        : metric === "reclaimed"
          ? "Water returned to blood by both kidneys"
          : "Urine production by both kidneys",
    ],
    filling: [
      "As the bladder fills, folds in its lining flatten and the top rises. Watch jets to see where the two ureters bring urine from the kidneys. Hold either jet and drag forward. The opening closes while the jet mixes with the stored liquid. This replay keeps the volume fixed.",
      "Total volume in the bladder",
    ],
    gland: [
      "The coil makes sweat. Follow the blue highlight up the duct. As it reaches the pore, a fresh bead spreads on the skin. The replay slows and enlarges this example.",
      "Sweat production across the body",
    ],
    evaporation: [
      "Sweat spreads from the pore into a film. Evaporation draws heat from the skin. Water that runs off leaves less available to evaporate.",
      "Cooling across the body",
    ],
  } as const;
  const [note, scope] = text[s.key];
  return { title: s.name, note, scope };
}

export function useStageLayout(live = false) {
  const wide = "(min-width:1120px) and (min-height:600px)";
  const compact =
    "(min-width:320px) and (max-width:1119px) and (min-height:560px)" + (live ? ", " + widePhone : "");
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
  }, [compact]);
  return layout;
}

type Condition = {
  what: string;
  left: string;
  right: string;
  changed: boolean;
  hint: string;
  compareBoth?: boolean;
};
export function conditionFor({
  id,
  dose,
  trial,
  recipe,
}: Pick<Series, "id" | "dose" | "trial" | "recipe">): Condition | undefined {
  if (id === "meal" && (trial === "retention" || trial === "free-emptying"))
    return {
      what: "Emptying",
      left: "Model",
      right: "Scan",
      changed: trial === "retention",
      compareBoth: true,
      hint: "Hold the meal and minute still. Scan uses a fictional series of solid marker readings. Volume and nutrient delivery are modeled.",
    };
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
  within = false,
}: {
  within?: boolean;
  choice: Condition;
  pending: boolean;
  change: () => void;
}) {
  return (
    <div
      className={within ? "sampleCondition" : "pairCondition"}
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
// Both values refer to the very same experiment instant. Name the
// conditions beside the readings so they cannot be read as a time series.
// The visible thigh is a landmark for all muscle, not a local reading.
// The amounts are cumulative. Share a scale across the two rows at this instant.
export function WalkFuel({ frame, reference }: { frame: Frame; reference: Frame }) {
  const now = used(frame, "muscle", "glucose");
  const rest = used(reference, "muscle", "glucose");
  const scale = Math.max(now, rest, 1e-6);
  const row = (label: string, grams: number) => (
    <span>
      <span>{label}</span>
      <span className="walkBar" aria-hidden="true">
        <span style={{ width: (100 * grams) / scale + "%" }} />
      </span>
      <b>{amount(grams)}</b>
    </span>
  );
  return (
    <span className="walkFuel" role="group" aria-label="Meal sugar used by all muscles">
      <strong>
        <span className="mealLabel">Meal </span>sugar used
      </strong>
      {row("Walk", now)}
      {row("No walk", rest)}
    </span>
  );
}

function MuscleFlow({ frame, reference, choice }: { frame: Frame; reference?: Frame; choice?: Condition }) {
  const other = choice?.changed ? reference : undefined;
  const scale = Math.max(14, frame.muscleFlow, other?.muscleFlow ?? 0);
  const row = (f: Frame, label?: string) => (
    <span className={f === frame ? "now" : "then"}>
      {label && <span>{label}</span>}
      <span className="flowTrack" aria-hidden="true">
        <span style={{ width: (100 * f.muscleFlow) / scale + "%" }} />
      </span>
      <span>{f.muscleFlow.toFixed(2)} L/min</span>
    </span>
  );
  return (
    <span className="muscleFlow" role="group" aria-label="Muscle blood flow">
      <span>Blood to muscle</span>
      {other && row(other, choice?.left)}
      {row(frame, other ? choice?.right : undefined)}
    </span>
  );
}

export function LiveReading({
  frame,
  metric,
  reference,
  choice,
}: {
  frame: Frame;
  metric: Metric;
  reference?: Frame;
  choice?: Condition;
}) {
  const current = quantityLabel(frame, metric);
  if ((!choice?.changed && !choice?.compareBoth) || !reference) return <b>{current}</b>;
  const other = quantityLabel(reference, metric);
  const name = (input: string) => (choice.what === "Water (mL)" ? input + " mL" : input);
  return (
    <span className="sameTime" role="group" aria-label={choice.what + " at the same instant"}>
      {[choice.left, choice.right].map((label, i) => {
        const active = choice.changed === Boolean(i);
        return (
          <span key={label} className={active ? "chosen" : "alternative"}>
            <span>{name(label)}</span>
            {active ? <b>{current}</b> : <em>{other}</em>}
          </span>
        );
      })}
    </span>
  );
}
// A short answer at the selected site. About expands on the process
// and gives the scope of the reading and the comparison controls.
export function sectionCue(s: LiveSection, f: Frame, metric: Metric = s.metric) {
  switch (s.key) {
    case "air":
      return f.uptake > 0 ? "O₂ enters blood. CO₂ leaves it." : "Oxygen can cross the thin wall into blood.";
    case "use":
      if (f.exercise === 0 && f.muscleFlow > 2 && f.muscleUse < 90)
        return "O₂ use is near rest. Blood flow is still high.";
      return f.exercise > 0 && f.time > 0
        ? "Gold folds show oxygen use."
        : "Resting fibres still use oxygen.";
    case "filter":
      return metric === "gfr"
        ? "Water enters the tubule from blood."
        : metric === "reclaimed"
          ? "The tubule returns water to blood."
          : "Water left in the tubule becomes urine. Gold shows its flow.";
    case "filling":
      if ("storage" in s)
        return f.bladder <= 0 ? "The bladder is empty." : "The wall expands around the stored urine.";
      return f.urine > 0 ? "The kidneys send urine in pulses." : "The bladder holds urine between pulses.";
    case "junction":
      return f.lymphOutflow > 0
        ? "Fat joins blood near the left collarbone."
        : "None of this meal is entering the vein.";
    case "lobule":
      return f[s.metric] <= 0
        ? "None from this meal yet."
        : s.metric === "proteinPortal"
          ? "Amino acids arrive in the larger opening."
          : f.portal > 0
            ? shareReading(f.fromMeal.glucose.portal) + " of portal glucose comes from this meal."
            : "Glucose enters with blood from the gut.";
    case "mix":
      if (s.metric === "water")
        return f.water <= 0
          ? "The drink has left the stomach."
          : showsOutflow(gastricState(f))
            ? "Water passes through the ring."
            : "Water is still in the stomach.";
      return f[s.metric] <= 0
        ? "None of this nutrient remains here."
        : !showsOutflow(gastricState(f))
          ? "No food is passing now."
          : "Watch the larger piece turn back.";
    case "absorb":
      return f[s.metric] <= 0
        ? "No uptake at this instant."
        : s.metric === "waterUptake"
          ? "Absorbed water mixes with body water."
          : s.metric === "fatUptake"
            ? "Packaged fat enters lymph."
            : s.metric === "proteinUptake"
              ? "Amino acids enter blood here."
              : "Glucose enters the blood here.";
    case "gland":
      return f.sweat > 0 ? "Sweat moves from coil to pore." : "The gland is quiet at this instant.";
    case "evaporation":
      return f.cooling > 0
        ? "Sweat evaporates and cools the skin."
        : "Only evaporating sweat cools this way.";
  }
}
// These are square studies from the same lenses, not cropped Explore cards.
// A drink, an empty stomach and a meal must not borrow one another's contents.
export function livePicture(section: LiveSection, frame: Frame) {
  if (section.key === "mix") {
    if (!gastricState(frame).amountVisible) return "live-mix-empty";
    return section.metric === "water" ? "live-mix-water" : "live-mix";
  }
  if (section.key === "absorb") return "live-absorb-" + (section.follow ? section.metric : "idle");
  return "live-" + section.key;
}

export function PortionWindow({
  bar,
  playing,
  done,
  seek,
  toggle,
}: {
  bar: React.RefObject<HTMLInputElement | null>;
  playing: boolean;
  done: boolean;
  seek: (u?: number) => void;
  toggle: () => void;
}) {
  const action = playing ? "Pause" : done ? "Replay" : "Watch";
  const Icon = playing ? Pause : Play;
  return (
    <div className="liveTissue fieldGlass focused" data-loupe="leaving">
      <i aria-hidden="true" />
      <button className="glass" type="button" aria-label="Hold flake in place" onClick={() => seek()} />
      <div className="fieldCaption">
        <button type="button" aria-label={action + " one flake"} onClick={toggle}>
          <strong>{action}</strong>{" "}
          <span>
            <Icon size={13} fill="currentColor" />
          </span>
        </button>
        <div>Small flake</div>
        <label className="fieldScrub">
          <span />
          <input
            type="range"
            min="0"
            max="100"
            ref={bar}
            defaultValue={0}
            aria-label="Scrub a flake on the body"
            onInput={(e) => seek(+e.currentTarget.value / 100)}
          />
        </label>
        <p className="sampleCue" role="status" />
      </div>
    </div>
  );
}

export function LiveSections({
  opening,
  firstView,
  shown = 2,
  pair,
  frame,
  inspect,
  enter,
  selected,
  pinned,
  reference,
  choice,
  renalRate,
  showStorage,
  motion,
  crossingCue,
  outlet,
}: {
  outlet?: React.ReactNode;
  crossingCue?: React.ReactNode;
  opening?: React.RefObject<HTMLCanvasElement | null>;
  firstView?: Case;
  shown?: number;
  showStorage?: () => void;
  motion?: (section: LiveSection) => React.ReactNode;
  reference: Frame;
  choice?: Condition;
  pair: readonly LiveSection[];
  frame: Frame;
  inspect: (s: LiveSection) => void;
  pinned?: LiveSection;
  renalRate?: "gfr" | "urine" | "reclaimed";
  enter: (section: LiveSection) => void;
  selected: Region | null;
}) {
  const pics = usePreviews(!!opening, false);
  const pictureOfBody = firstView && pics["first-" + firstView];
  const still = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const canvas = opening?.current;
    if (!canvas) return;
    const layout = () => {
      placePreviews(canvas);
      // The live view keeps different margins in a phone, landscape
      // and a wide screen. Match its own box, even during rotation.
      if (still.current) {
        // Same height and minimum width as the two starting cameras.
        const abdomen = firstView === "meal" || firstView === "drink";
        const scale = abdomen ? 555 / 490 : 1890 / 1040;
        const height = Math.min(canvas.clientHeight, canvas.clientWidth * scale);
        Object.assign(still.current.style, {
          top: canvas.offsetTop + (canvas.clientHeight - height) / 2 + "px",
          left: canvas.offsetLeft + "px",
          height: height + "px",
          width: canvas.clientWidth + "px",
        });
      }
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [opening, pair, firstView, pictureOfBody]);
  return (
    <>
      {pictureOfBody && (
        <div key={pictureOfBody} ref={still} className="firstAnatomy" data-example={firstView}>
          <img
            alt=""
            src={pictureOfBody}
            onLoad={(e) => {
              e.currentTarget.parentElement!.dataset.visible = "true";
            }}
          />
        </div>
      )}
      {pair.map((section, i) => {
        if (i === 1 && outlet) return outlet;
        const { key, region, name } = section;
        const picture = livePicture(section, frame);
        const metric: Metric = key === "filter" && renalRate ? renalRate : section.metric;
        const action =
          metric === "reclaimed" ? "Back to blood" : metric === "gfr" ? "Filtered" : section.action;
        const active = pinned ? pinned.key === key : selected === region;
        const crossing = key === "absorb" && section.follow ? crossingCue : undefined;
        const showStep = !selected && !pinned && !!crossing && i < shown;
        return (
          <div
            key={key}
            className={"liveTissue fieldGlass" + (active ? " focused" : selected ? " muted" : "")}
            data-loupe={key}
            data-preview={picture}
          >
            <i aria-hidden="true" />
            <button
              className="glass"
              type="button"
              title={"Select " + name + " in the body"}
              aria-pressed={active}
              aria-label={"Select in place · " + name}
              onClick={() => inspect(section)}
            >
              {opening && i >= shown && (
                <span className="sampleStill">
                  {pics[picture] && <img alt="" src={pics[picture]} />}
                  <span>{pics[picture] ? "Preview" : name}</span>
                </span>
              )}
            </button>
            <div className="fieldCaption">
              <button type="button" onClick={() => enter(section)} aria-label={"Enter · " + name}>
                <strong>{name}</strong>{" "}
                <span>
                  Open <ChevronRight size={15} />
                </span>
              </button>
              {key === "use" &&
                (pair[0].key === "mix" ? (
                  <WalkFuel frame={frame} reference={reference} />
                ) : (
                  <MuscleFlow frame={frame} reference={reference} choice={choice} />
                ))}
              <div>
                {key === "filling" && showStorage ? (
                  <button
                    type="button"
                    className="storeReturn"
                    aria-label="Show bladder filling"
                    onClick={showStorage}
                  >
                    ← Filling
                  </button>
                ) : (
                  action
                )}{" "}
                <LiveReading frame={frame} reference={reference} choice={choice} metric={metric} />
              </div>
              {(!opening || i < shown) && motion?.(section)}
              {(active || showStep) && (
                <p className="sampleCue" role={active ? "status" : undefined}>
                  {crossing || sectionCue(section, frame, metric)}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

// A single observation on small screens. It always refers to the selected
// experiment minute. The modelled amounts remain available in Readings.
export function overviewResult(id: Case, dose: number, f: Frame) {
  switch (id) {
    case "meal": {
      const crossed = f.mealCirculating + f.mealStored + f.mealUsed + f.mealLost;
      return { amount: crossed.toFixed(1) + " g", action: "of carbs absorbed", part: crossed / dose };
    }
    case "drink":
      return { amount: Math.round(f.absorbed) + " mL", action: "of water absorbed", part: f.absorbed / dose };
    case "heat": {
      const total = f.vapor + f.runoff;
      return {
        amount: f.vapor.toFixed(1) + " mL",
        action: "of sweat evaporated",
        part: total > 0 ? f.vapor / total : 0,
      };
    }
  }
}
export function OverviewReading({
  frame,
  id,
  dose,
  open,
}: {
  frame: Frame;
  id: Case;
  dose: number;
  open: () => void;
}) {
  const now = overviewResult(id, dose, frame);
  if (!now) return null;
  return (
    <button type="button" className="overviewReading" onClick={open}>
      <span>
        <b>{now.amount}</b> {now.action}
      </span>
      <span>
        Details <ChevronRight size={13} aria-hidden />
      </span>
      <i aria-hidden>
        <i style={{ width: Math.min(100, Math.max(0, 100 * now.part)) + "%" }} />
      </i>
    </button>
  );
}
