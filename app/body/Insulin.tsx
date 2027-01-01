import { useSyncExternalStore } from "react";
import { referenceHemoglobin } from "../simulation/transport";
import { samples } from "../simulation/prepared";
import { ArrowUpRight, ChevronRight, X, Play, Pause } from "lucide-react";
import { insulinWindows, waterWindows, oxygenWindows } from "./mealWindows";
import type { Region } from "./organs";
import { display, mealStoreLabel, type Frame, type Metric } from "./model";
type BloodExample = "hemoglobin" | "ferritin" | null;
type BloodChoice = {
  example: BloodExample;
  pending: boolean;
  change: (example: BloodExample) => void;
  inspect: () => void;
};

type VeinSample = {
  study: import("./depth").Study;
  clock: import("./SceneReplay").SceneClock;
  select: (id: string) => void;
  enter: () => void;
};
export type WatchResponse = {
  match?: import("./MuscleCompare").MuscleMatch;
  vein?: VeinSample;
  blood?: BloodChoice;
  active: boolean;
  liver?: "in" | "out";
  effect?: boolean;
  glucose?: {
    sample: import("./recruitment").GlucoseSample;
    picked: boolean;
    pick: () => void;
    follow?: () => void;
  };
  replay?: import("./InsulinJourney").SignalReplay;
  signal: "insulin" | "adh" | "oxygen";
  switch: (show: boolean) => void;
  addSugar?: () => void;
  releasePacket?: () => void;
  fromIslet?: () => void;
  open: (
    organ:
      "pancreas" | "liver" | "heart" | "muscle" | "pituitary" | "kidneys" | "bladder" | "lungs" | "vessels",
    half?: boolean,
    uptake?: boolean,
  ) => void;
};
export function changeAgainstUsual(value: number, base: number, store = false) {
  const precision = store && Math.min(value, base) < 0.1 ? 0.00005 : 0.005;
  if (Math.abs(value - base) < precision) return "Same as usual";
  if (base < precision) return value > base ? "Above usual" : "Below usual";
  const delta = Math.abs(100 * (value / base - 1));
  return (value > base ? "↑ " : "↓ ") + (delta < 1 ? "<1" : Math.round(delta)) + "% vs usual";
}
type PickVein = (x: number, y: number) => string | undefined;
function PortalGlass({ sample, pick, frame }: { sample: VeinSample; pick: PickVein; frame: Frame }) {
  const { study, clock } = sample;
  const playing = useSyncExternalStore(clock.watch, () => clock.playing);
  const part = study.sites.find((s) => s.id === study.target);
  return (
    <div data-loupe="portal-cut" data-insulin-window="left" data-picked={study.target} className="liveTissue">
      <i />
      <button
        className="glass"
        aria-label="Inspect blood in portal vein"
        title="Pick a red cell, the insulin or the lining"
        onClick={(e) => {
          clock.pause();
          const r = e.currentTarget.getBoundingClientRect();
          const hit =
            e.detail === 0
              ? pick(0, 0)
              : pick((2 * (e.clientX - r.x)) / r.width - 1, 1 - (2 * (e.clientY - r.y)) / r.height);
          sample.select(hit && hit !== study.target ? hit : "");
        }}
      />
      <button className="insideGlass" aria-label="Enter portal vein" onClick={sample.enter}>
        <span>
          {part?.name ?? "Portal vein"}
          <ArrowUpRight size={13} />
        </span>
        <b>{display(frame, "portalInsulin")}× incoming</b>
      </button>
      <button
        className="portalPlay"
        aria-label={playing ? "Pause portal blood" : "Play portal blood"}
        title={playing ? "Pause portal blood" : "Play portal blood"}
        onClick={clock.toggle}
      >
        {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
      </button>
    </div>
  );
}
export function ResponseWindows({
  seeJunction,
  pickVein,
  crossing,
  frame,
  reference,
  preview,
  inspect,
  capture,
  atMuscle,
  watch,
}: {
  frame: Frame;
  reference?: Frame;
  preview: Region | null;
  inspect: (r: Region) => void;
  capture: (follow: boolean) => void;
  atMuscle: (binding: boolean) => void;
  watch: WatchResponse;
  seeJunction: () => void;
  pickVein: PickVein;
  crossing?: import("react").ReactNode;
}) {
  const water = watch.signal === "adh";
  const oxygen = watch.signal === "oxygen";
  const items = oxygen
    ? oxygenWindows
    : water
      ? waterWindows
      : insulinWindows(
          watch.liver,
          watch.replay?.chest,
          watch.effect ? "response" : watch.replay?.stage.metric,
          frame,
          watch.replay?.source,
          undefined,
          0,
          watch.vein?.study.wallSample ? { point: watch.vein.study.wallSample.center.toArray() } : undefined,
          !!watch.replay?.paths,
        );
  return (
    <>
      {items.map(({ key: id, name, kind }, i) => {
        if (id === "portal-cut")
          return watch.vein ? (
            <PortalGlass key={id} sample={watch.vein} frame={frame} pick={pickVein} />
          ) : null;
        const binding = id === "muscle-receptor";
        const joined = kind === "caval-return" && !!watch.replay?.paths;
        const onMembrane = kind === "uptake" && watch.replay?.stage.metric === "action";
        const site = binding ? "receptor" : "carrier";
        const selected = joined
          ? watch.replay?.wall?.id === "FJ3441"
          : onMembrane
            ? watch.replay?.site === site || (!binding && !!watch.glucose?.picked)
            : undefined;
        const backToSac =
          id === "pancreas" && watch.replay?.stage.metric === "portalInsulin" && watch.replay.release;
        const key =
          id === "muscle-receptor"
            ? "muscle"
            : id === "packet"
              ? "pancreas"
              : id === "addition"
                ? "muscle"
                : id === "receptor"
                  ? "liver"
                  : id;
        return (
          <div
            key={id}
            data-loupe={id}
            data-insulin-window={watch.signal === "insulin" ? (i ? "right" : "left") : undefined}
            data-response={kind === "uptake" ? "action" : undefined}
            className={
              "liveTissue " +
              (selected || preview === key
                ? "focused"
                : preview || (onMembrane && watch.replay?.site)
                  ? "muted"
                  : "")
            }
          >
            <i />
            {kind === "uptake" && crossing}
            {kind === "uptake" && !binding && watch.glucose && (
              <button
                type="button"
                className="windowRing"
                hidden
                data-window-ring={watch.glucose.sample.id}
                aria-pressed={watch.glucose.picked}
                aria-label={"Select " + watch.glucose.sample.name.toLowerCase() + " at muscle"}
                onClick={watch.glucose.pick}
              >
                <span aria-hidden="true" />
              </button>
            )}
            <button
              className="glass"
              aria-label={
                onMembrane && !binding
                  ? "Select glucose carriers"
                  : kind === "insulin-arrival"
                    ? "Select muscle"
                    : kind === "pancreas-cut"
                      ? "Select pancreas"
                      : "Select " + name.toLowerCase()
              }
              aria-pressed={selected ?? preview === key}
              onClick={() => {
                if (joined && watch.replay) {
                  const wall = watch.replay.nearest.current?.("FJ3441");
                  if (wall) watch.replay.chooseWall(wall);
                  else seeJunction();
                } else if (onMembrane) watch.replay?.chooseSite(site);
                else inspect(key);
              }}
            />
            <button
              className="insideGlass"
              aria-label={
                backToSac
                  ? "Back to release"
                  : oxygen
                    ? i
                      ? "Enter muscle fibre"
                      : "Enter air sac"
                    : water
                      ? i
                        ? "Enter collecting duct"
                        : "Enter pituitary"
                      : kind === "insulin-arrival"
                        ? "Enter muscle capillary"
                        : kind === "caval-return" || kind === "chambers" || kind === "lung-loop"
                          ? "Enter " + name.toLowerCase()
                          : binding
                            ? "Inspect insulin binding"
                            : id === "receptor"
                              ? "Follow liver receptor"
                              : kind === "pancreas-cut"
                                ? "Return to " + name.toLowerCase()
                                : kind === "beta-release"
                                  ? "Enter one insulin release"
                                  : kind === "branch-tip"
                                    ? "Enter one glycogen branch"
                                    : watch.replay?.active && watch.replay.stage.organ === key
                                      ? "Enter " + watch.replay.stage.inside.label.toLowerCase()
                                      : kind === "uptake"
                                        ? "Enter glucose uptake"
                                        : key === "muscle"
                                          ? "Enter muscle storage"
                                          : key === "liver"
                                            ? "Enter liver lobule"
                                            : "Enter pancreatic islet"
              }
              onClick={
                joined
                  ? seeJunction
                  : onMembrane
                    ? () => atMuscle(binding)
                    : kind === "insulin-capture"
                      ? () => capture(id === "receptor")
                      : kind === "beta-release"
                        ? watch.releasePacket
                        : kind === "branch-tip"
                          ? watch.addSugar
                          : () => watch.open(key, undefined, kind === "uptake")
              }
            >
              <span>
                {backToSac ? "Back to release" : binding ? name : kind === "uptake" ? "Glucose entry" : name}
                <ArrowUpRight size={13} />
              </span>
              <b
                data-arrival-step={kind === "insulin-arrival" ? "" : undefined}
                data-entry={kind === "uptake" && !binding ? "" : undefined}
                data-muscle-step={onMembrane ? (binding ? "receptor" : "entry") : undefined}
                data-capture-step={id === "receptor" ? "" : undefined}
                data-packet-step={kind === "beta-release" ? "" : undefined}
                data-sugar-join={kind === "branch-tip" ? "" : undefined}
              >
                {onMembrane ? (
                  binding ? (
                    "Receptor"
                  ) : (
                    "Carriers"
                  )
                ) : kind === "insulin-arrival" ? (
                  "In blood"
                ) : kind === "pancreas-cut" ? (
                  watch.replay?.source?.vein
                ) : id === "receptor" ? (
                  "Binding"
                ) : kind === "beta-release" ? (
                  "One sac"
                ) : kind === "islet" && watch.replay?.stage.metric === "release" ? (
                  "By the vessel"
                ) : kind === "branch-tip" ? (
                  "Gold sugar"
                ) : oxygen ? (
                  i ? (
                    display(frame, "muscleOutlet") + " mL/L out"
                  ) : (
                    display(frame, "content") + " mL/L in arteries"
                  )
                ) : water ? (
                  i ? (
                    display(frame, "urine") + " mL/min"
                  ) : (
                    display(frame, "adhRelease") + "× release"
                  )
                ) : kind === "caval-return" ? (
                  joined ? (
                    "Both origins"
                  ) : (
                    display(frame, "liverInsulin") + "× leaving liver"
                  )
                ) : kind === "chambers" ? (
                  <>
                    {watch.replay?.chest === "tricuspid" || watch.replay?.chest === "mitral"
                      ? "Filling"
                      : "Ejecting"}
                    <span
                      data-ventricle=""
                      style={{ display: "inline", fontSize: "inherit", color: "inherit" }}
                    />
                  </>
                ) : kind === "lung-loop" ? (
                  display(frame, "lungInsulin") + "× in lungs"
                ) : kind === "uptake" ? (
                  display(frame, "action") + "× response"
                ) : key === "muscle" ? (
                  mealStoreLabel(frame.mealMuscle) + " stored"
                ) : key === "liver" ? (
                  watch.liver === "in" ? (
                    display(frame, "liverIn") + "× mixed"
                  ) : frame.insulinBalance ? (
                    display(frame, "removedInsulin") + "% removed"
                  ) : (
                    "See inside"
                  )
                ) : (
                  display(frame, "release") + "× release"
                )}
              </b>
              {oxygen && (
                <span className="loadBar" aria-hidden="true">
                  <em
                    style={{ width: Math.min(100, (i ? frame.muscleOutlet : frame.content) / 2.2) + "%" }}
                  />
                  {reference && (
                    <i
                      style={{
                        left: Math.min(100, (i ? reference.muscleOutlet : reference.content) / 2.2) + "%",
                      }}
                    />
                  )}
                </span>
              )}
              {reference &&
                kind !== "insulin-arrival" &&
                !binding &&
                kind !== "beta-release" &&
                !(kind === "islet" && watch.replay?.stage.metric === "release") &&
                kind !== "branch-tip" &&
                key !== "liver" &&
                kind !== "chambers" &&
                kind !== "lung-loop" && (
                  <small>
                    {onMembrane && (
                      <>
                        {display(frame, "action")}× response
                        <br />
                      </>
                    )}
                    {oxygen
                      ? i
                        ? changeAgainstUsual(frame.muscleOutlet, reference.muscleOutlet)
                        : changeAgainstUsual(frame.content, reference.content)
                      : kind === "uptake"
                        ? changeAgainstUsual(frame.action, reference.action)
                        : key === "muscle"
                          ? changeAgainstUsual(frame.mealMuscle, reference.mealMuscle, true)
                          : changeAgainstUsual(frame.release, reference.release)}
                  </small>
                )}
            </button>
          </div>
        );
      })}
    </>
  );
}
export type SensitivityChoice = {
  half: boolean;
  change: (half: boolean) => void;
  pending: boolean;
  both: boolean;
  match?: import("./pairedMeal").TissueMatch;
  site?: string;
  magnify?: (site: string) => void;
  compareRing?: (site: string, fixed?: boolean) => void;
  inspectTissue?: (site: string) => void;
  pair: () => void;
};
export function SensitivityControls({ s, onRoute = false }: { s: SensitivityChoice; onRoute?: boolean }) {
  return (
    <div
      className={onRoute ? "mealSwitch responseChoice" : "responseChoice"}
      role="group"
      aria-label="Insulin sensitivity"
      aria-busy={s.pending}
    >
      {[false, true].map((half) => (
        <button
          key={String(half)}
          disabled={s.pending}
          aria-pressed={!s.both && s.half === half}
          onClick={() => (s.both || half !== s.half) && s.change(half)}
        >
          {half ? "Half sensitivity" : "Usual"}
        </button>
      ))}
      <button aria-pressed={s.both} disabled={s.pending} onClick={() => !s.both && s.pair()}>
        Compare both
      </button>
    </div>
  );
}
export function InsulinControls({
  replay,
  reference,
  s,
  frame,
  trace,
  metric,
}: {
  replay?: import("./InsulinJourney").SignalReplay;
  s?: SensitivityChoice;
  reference?: Frame;
  frame: Frame;
  metric: Metric;
  trace: (m: Metric) => void;
}) {
  if (replay?.wall?.station !== undefined)
    return (
      <div className="liveReadings heldInsulin">
        <div role="status" className="signalWall">
          <div>
            <strong>{replay.wall.name}</strong>
            <span>{replay.wall.note}</span>
          </div>
          <button className="openFork" onClick={replay.followWall}>
            Follow here <ChevronRight size={14} />
          </button>
          <button aria-label="Clear vessel selection" onClick={() => replay.chooseWall()}>
            <X size={16} />
          </button>
        </div>
      </div>
    );
  return (
    <div className="liveReadings">
      {s && <SensitivityControls s={s} />}
      {!s?.both && (
        <div className="comparisonChain" role="group" aria-label="Follow insulin">
          {(
            [
              ["portalInsulin", "Portal vein"],
              ["liverInsulin", "Liver out"],
              ["insulin", "In arteries"],
              ["action", "Response"],
              ["mealMuscle", "Stored"],
            ] as const
          ).map(([key, label], j) => {
            const amount = (f: Frame) =>
              key === "mealMuscle" ? mealStoreLabel(f.mealMuscle) : display(f, key) + "×";
            const value = amount(frame);
            const delta = reference
              ? changeAgainstUsual(frame[key], reference[key], key === "mealMuscle")
              : undefined;
            const diff =
              reference && delta !== "Same as usual" && amount(reference) !== value ? delta : undefined;
            const note =
              j < 3
                ? "Insulin relative to resting arterial blood"
                : j === 3
                  ? "Purple muscle response relative to rest"
                  : "Gold glucose from this meal stored in all skeletal muscles";
            const reading = value + " · " + note + (diff ? " · " + diff : "");
            return (
              <button
                key={key}
                aria-description={reading}
                data-stage={key}
                aria-label={
                  [
                    "Trace portal insulin",
                    "Trace insulin leaving the liver",
                    "Trace arterial insulin",
                    "Trace insulin action",
                    "Trace muscle storage",
                  ][j]
                }
                onClick={() => trace(key)}
                aria-pressed={metric === key}
                title={reading}
              >
                <span>{label}</span>
                <b
                  data-change={diff && reference ? (frame[key] > reference[key] ? "up" : "down") : undefined}
                >
                  {value}
                </b>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
export const waterTrace = [
  ["adhRelease", "Release", "×", "ADH released into blood relative to baseline"],
  ["adh", "In arteries", "×", "ADH in arterial blood relative to baseline"],
  ["urine", "Urine", " mL/min", "From both kidneys"],
  ["bladder", "Bladder", " mL", "From all sources"],
] as const;

export function WaterControls({
  frame,
  metric,
  trace,
  open,
}: {
  frame: Frame;
  metric: Metric;
  trace: (m: Metric) => void;
  open: () => void;
}) {
  return (
    <div className="liveReadings">
      <button className="inspectBladder" onClick={open}>
        Open bladder <ArrowUpRight size={13} />
      </button>
      <div className="comparisonChain" role="group" aria-label="Follow water regulation">
        {waterTrace.map(([key, label, unit, title]) => (
          <button
            key={key}
            aria-label={"Trace " + label.toLowerCase()}
            aria-pressed={metric === key}
            onClick={() => trace(key)}
            title={title}
          >
            <span>{label}</span>
            <b>
              {display(frame, key)}
              {unit}
            </b>
          </button>
        ))}
      </div>
    </div>
  );
}
export function regulationNote(f: Frame, metric: Metric) {
  if (metric === "bladder")
    return "Gold shows urine reaching the bladder from both kidneys. The amount held depends on earlier flow and any emptying. Absorbed water mixes with water already in the body.";
  if (f.adhRelease < f.adh - 0.12 && f.adhRelease < 1)
    return "Release has slowed in the pituitary. ADH already in blood still tells the kidney to save water. Scrub forward to see the gold urine stream widen as ADH clears.";
  if (f.adhRelease > f.adh + 0.12 && f.adhRelease > 1)
    return "ADH release is further above baseline than the level in blood. Watch the blue channels move to the surface of the duct as the signal reaches the kidneys.";
  if (f.adh < 0.62)
    return "Less ADH circulates in the arteries. Fewer channels return water through the duct wall, so more flows on as urine. Follow the gold ureters to the bladder.";
  if (f.adh > 1.18)
    return "More ADH in blood helps the kidneys hold on to water. Look for blue channels across the duct wall, then check how slowly the bladder fills.";
  return "The pituitary releases ADH into blood. The kidneys respond by saving water. Compare the green endings on the left with the blue water channels on the right as time passes.";
}
export const oxygenTrace = [
  ["content", "Arteries", " mL/L", "Oxygen per litre of arterial blood now"],
  ["muscleFlow", "Blood flow", " L/min", "Blood going to all skeletal muscle"],
  ["delivery", "O₂ arriving", " mL/min", "Arterial oxygen per litre times blood flow"],
  ["muscleUse", "O₂ used", " mL/min", "Oxygen used by all skeletal muscle"],
] as const;
export function oxygenNote(f: Frame) {
  const time = f.passage ? " over the last " + f.passage.seconds + " s" : " at the start";
  return (
    "Blue pairs enter blood in the air sac and leave it at muscle. Blood leaving skeletal muscle carried " +
    display(f, "muscleOutlet") +
    " mL of oxygen per litre" +
    time +
    "."
  );
}
export function oxygenExplanation(f: Frame, ref?: Frame) {
  if (ref)
    return (
      "Muscles use " +
      display(f, "extraction") +
      "% of the oxygen delivered, against " +
      display(ref, "extraction") +
      "% at the usual hemoglobin level. The white marks show the usual oxygen per litre."
    );
  if (f.time > 1200 && f.time < 1320)
    return "Demand has fallen. Blood flow stays high for a while, so more oxygen travels back in the veins.";
  return (
    display(f, "content") +
    " mL/L of oxygen × " +
    display(f, "muscleFlow") +
    " L/min of blood delivers about " +
    display(f, "delivery") +
    " mL/min to skeletal muscle."
  );
}
const lowerHemoglobin = samples.hemoglobin.rows.find((r) => r.key === "hemoglobin")!.value;
export function HemoglobinTag({ choice }: { choice: BloodChoice }) {
  if (choice.example === "ferritin") return <small>Assume Hb {referenceHemoglobin}</small>;
  return <small>Hb {choice.example === "hemoglobin" ? lowerHemoglobin : referenceHemoglobin} g/dL ▾</small>;
}
export function TissueOxygen({
  choice,
  frame,
  muscle,
}: {
  choice: BloodChoice;
  frame: Frame;
  muscle: boolean;
}) {
  const incoming = display(frame, muscle ? "content" : "venousContent");
  const outgoing = display(frame, muscle ? "muscleOutlet" : "content");
  return (
    <div className="tissueOxygen">
      <HemoglobinChoice choice={choice} />
      <div className="bloodPass" aria-live="polite">
        <span>O₂ in blood · mL/L</span>
        <div>
          In <b>{incoming}</b> → Out <b>{outgoing}</b>
        </div>
      </div>
    </div>
  );
}
export function HemoglobinChoice({ choice }: { choice: BloodChoice }) {
  const { example, pending } = choice;
  const change = (button: HTMLButtonElement, example: BloodExample) => {
    choice.change(example);
    const panel = button.closest("details");
    if (panel && window.matchMedia("(max-width:1119px), (max-height:599px)").matches) {
      panel.open = false;
      panel.querySelector("summary")?.focus({ preventScroll: true });
    }
  };
  return (
    <div className="bloodChoice" role="group" aria-label="Hemoglobin in g/dL" aria-busy={pending}>
      <span aria-live="polite">
        {example === "ferritin" ? (
          <>
            Hb missing, <span>assuming {referenceHemoglobin} g/dL</span>
          </>
        ) : (
          <>
            Hemoglobin <span>in g/dL</span>
          </>
        )}
      </span>
      <div>
        <button
          aria-pressed={example === null}
          onClick={(e) => change(e.currentTarget, null)}
          disabled={pending}
        >
          {referenceHemoglobin}
        </button>
        <button
          aria-pressed={example === "hemoglobin"}
          onClick={(e) => change(e.currentTarget, "hemoglobin")}
          disabled={pending}
        >
          {lowerHemoglobin}
        </button>
        <button
          aria-pressed={example === "ferritin"}
          onClick={(e) => change(e.currentTarget, "ferritin")}
          disabled={pending}
        >
          Ferritin only
        </button>
      </div>
    </div>
  );
}
export function OxygenControls({
  match,
  blood,
  frame,
  trace,
  metric,
  open,
  loop,
}: {
  frame: Frame;
  metric: Metric;
  trace: (m: Metric) => void;
  blood?: BloodChoice;
  match?: WatchResponse["match"];
  loop: () => void;
  open: () => void;
}) {
  return (
    <div className="liveReadings">
      <div className="oxygenTrips">
        {match && (
          <button className="inspectBladder" disabled={match.pending} onClick={() => match.toggle(true)}>
            Compare O₂
          </button>
        )}
        {blood?.example && (
          <button
            className="inspectBladder"
            aria-label="Inspect equal blood volumes"
            disabled={blood.pending}
            onClick={blood.inspect}
          >
            Equal samples <ArrowUpRight size={13} />
          </button>
        )}
        <button className="inspectBladder" onClick={loop}>
          Follow O₂ <ArrowUpRight size={13} />
        </button>
        <button className="inspectBladder" onClick={open}>
          See blood route <ArrowUpRight size={13} />
        </button>
      </div>
      <div className="comparisonChain" role="group" aria-label="Oxygen delivery">
        {oxygenTrace.map(([key, label, unit, title]) => (
          <button
            key={key}
            aria-label={"Graph " + label.toLowerCase()}
            title={title}
            aria-pressed={metric === key}
            onClick={() => trace(key)}
          >
            <span>{label}</span>
            <b>
              {display(frame, key)}
              {unit}
            </b>
          </button>
        ))}
      </div>
    </div>
  );
}
