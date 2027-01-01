import { ArrowRight, Check, X, ArrowUpRight, Droplet, HeartPulse, Dna, Waves, Activity } from "lucide-react";
import { MealMarker } from "./MealMarker";
import { emptyingPair } from "./model";
import { LungInputs, type LungInput } from "./LungSignals";
import { RefluxInputs, type ProbeControl } from "./RefluxInputs";
import { MealSamples, type RecordControl } from "./MealSamples";
import { useState } from "react";
import { describeInput, samples } from "../simulation/prepared";
import { readings, display, timeLabel, experiments, type Series, type Trial } from "./model";
import { usePreviews } from "./gallery";
import { LocalRecord } from "./DuplexTrace";
import type { SalivaSample } from "../simulation/parotid";
import { ParotidRecord } from "./ParotidRecord";
import type { ValveView } from "../simulation/duplex";
import { questions, condition, suggested, investigation, sceneFor, type Condition } from "./inputScenes";

export type ConditionsProps = {
  showMarker: () => void;
  record: RecordControl;
  breath: LungInput;
  probe: ProbeControl;
  duplex?: ValveView;
  collection?: SalivaSample;
  series: Series;
  index: number;
  pending: boolean;
  change: (value: Trial) => void;
  inspect: (key: Condition) => void;
  close: () => void;
};
const optionName: Record<Condition, string> = {
  ferritin: "Ferritin alone",
  hemoglobin: "With hemoglobin",
  ldl: "LDL alone",
  scan: "With a scan",
  sensitivity: "Half sensitivity",
  filtration: "Less filtration",
  runoff: "More runoff",
};
const marks = [Droplet, HeartPulse, Dna, Activity, Waves];

function currentRule({ id, trial }: Series) {
  if (emptyingPair(trial)) return "Model and scan use the same meal. The visible local wave is illustrative.";
  if (trial === "walk") return "A walk runs from minute 20 to minute 40.";
  if (trial === "protease")
    return "The model halves intestinal protease activity. The stomach still supplies its own enzyme.";
  if (trial === "lipase") return "Lipase acts at half strength in the intestine.";
  if (trial === "acidity") return "The stomach holds pH 4 in this run and pH 2 in the comparison.";
  if (trial === "aldosterone") return "The kidney response to aldosterone stays at baseline.";
  if (trial === "adrenaline") return "Adrenaline release stays at its resting rate.";
  if (typeof trial === "number") return "The dashed line uses " + trial + " " + experiments[id].unit + ".";
  return "";
}

function Evidence({ value }: { value: Condition }) {
  if (value === "runoff")
    return (
      <>
        <dl>
          <div>
            <dt>
              Sweat that evaporates<small>Skin · what-if</small>
            </dt>
            <dd>25%</dd>
          </div>
          <div>
            <dt>
              Air humidity<small>Environment · observation</small>
            </dt>
            <dd data-missing>Unknown</dd>
          </div>
        </dl>
        <p>
          Compare 25% evaporation with an assumed 75%. Look for drops leaving the surface and mist above the
          skin. Humidity was never supplied.
        </p>
      </>
    );
  const sample = samples[value];
  return (
    <>
      <dl>
        {sample.rows.map((row) => {
          const item = describeInput(row);
          return (
            <div key={item.key}>
              <dt>
                {item.label}
                <small>
                  {item.scope} · {item.role}
                </small>
              </dt>
              <dd data-missing={item.value === null || undefined}>
                {item.value === null ? "Unknown" : item.value + " " + item.unit}
              </dd>
            </div>
          );
        })}
      </dl>
      <p>{sample.detail}</p>
      <a className="inputSource" href={sample.url} target="_blank" rel="noreferrer">
        {sample.link} <ArrowUpRight size={14} />
      </a>
    </>
  );
}
export function Conditions({
  showMarker,
  record,
  probe,
  breath,
  duplex,
  collection,
  series,
  index,
  inspect,
  change,
  close,
  pending,
}: ConditionsProps) {
  const active = condition(series.trial);
  const [local, showLocal] = useState<"marker" | "lungs" | "reflux" | null>(
    breath.reading ? "lungs" : probe.current ? "reflux" : emptyingPair(series.trial) ? "marker" : null,
  );
  const [testing, showTests] = useState(record.shown);
  const [key, show] = useState<Condition>(record.shown ? "sensitivity" : (active ?? suggested(series.id)));
  const pics = usePreviews(true, false),
    q = investigation(key);
  const { same, exp, seconds, recipe, dose, href, pulse } = sceneFor(series, index, key);
  const now = key === active && !pending,
    reference = series.reference[index],
    frame = series.frames[index];
  const result = q.result,
    unit = readings[result][1],
    current = experiments[series.id];
  const at = timeLabel(seconds);
  return (
    <article>
      <div className="heading">
        <div>
          <small>
            Fictional body · {current.name} · {timeLabel(frame.time)}
          </small>
          <h2>Body inputs</h2>
        </div>
        <button type="button" aria-label="Close inputs" onClick={close}>
          <X size={18} />
        </button>
      </div>
      {duplex && <LocalRecord mode={duplex} />}
      {collection && <ParotidRecord mode={collection} />}
      <div className="inputLayout">
        <div className="inputChoices" role="group" aria-label="Investigate an input">
          {questions.map((entry, i) => {
            const Mark = marks[i];
            const use = active && entry.options.includes(active) ? active : entry.options[0];
            return (
              <button
                type="button"
                key={entry.name}
                aria-label={entry.name + " inputs"}
                aria-pressed={!local && q === entry}
                onClick={() => {
                  showLocal(null);
                  if (q !== entry) show(use);
                }}
              >
                <span>
                  {pics[entry.picture] ? (
                    <img src={pics[entry.picture]} alt="" data-source={entry.name} />
                  ) : (
                    <Mark size={22} />
                  )}
                </span>
                <b>
                  {entry.name}
                  <small>{experiments[entry.id].name}</small>
                </b>
                {((active && entry.options.includes(active)) || (record.shown && entry.id === "meal")) && (
                  <Check className="inUse" aria-label="In use" size={14} />
                )}
              </button>
            );
          })}
          <button
            type="button"
            aria-label="Reflux inputs"
            aria-pressed={local === "reflux"}
            onClick={() => showLocal("reflux")}
          >
            <span>
              {pics["stomach-reflux"] ? (
                <img data-source="Reflux" src={pics["stomach-reflux"]} alt="" />
              ) : (
                <Waves size={22} />
              )}
            </span>
            <b>
              Reflux<small>Esophagus</small>
            </b>
            {probe.current && <Check className="inUse" aria-label="In use" size={14} />}
          </button>
          <button
            type="button"
            aria-label="Lung inputs"
            aria-pressed={local === "lungs"}
            onClick={() => showLocal("lungs")}
          >
            <span>
              {pics["path-run-lungs-activity"] ? (
                <img data-source="Lungs" src={pics["path-run-lungs-activity"]} alt="" />
              ) : (
                <Activity size={22} />
              )}
            </span>
            <b>
              Lungs<small>One breath</small>
            </b>
            {breath.reading?.sample && <Check className="inUse" aria-label="In use" size={14} />}
          </button>
          <button
            type="button"
            aria-label="Stomach inputs"
            aria-pressed={local === "marker"}
            onClick={() => showLocal("marker")}
          >
            <span>
              {pics["cutaway"] ? (
                <img src={pics["cutaway"]} alt="" data-source="Stomach" />
              ) : (
                <Waves size={22} />
              )}
            </span>
            <b>
              Stomach<small>Emptying</small>
            </b>
            {emptyingPair(series.trial) && <Check className="inUse" aria-label="In use" size={14} />}
          </button>
        </div>
        {local === "marker" ? (
          <MealMarker
            series={series}
            index={index}
            pending={pending}
            change={change}
            show={showMarker}
            close={close}
          />
        ) : local === "lungs" ? (
          <LungInputs control={breath} tidal={frame.tidal} close={close} pending={pending} />
        ) : local === "reflux" ? (
          <RefluxInputs control={probe} close={close} pending={pending} />
        ) : (
          <div className="inputFocus">
            {q.id === "meal" && (
              <div role="group" className="inputOptions" aria-label="Meal evidence">
                <button aria-pressed={!testing} onClick={() => showTests(false)}>
                  Tissue response
                </button>
                <button aria-pressed={testing} onClick={() => showTests(true)}>
                  Meal samples
                </button>
              </div>
            )}
            {q.id === "meal" && testing ? (
              <MealSamples {...{ series, index, record, close, pending }} />
            ) : (
              <>
                <div className="inputMoment">
                  {same ? "Here" : "New run"} · {exp.name} · {dose} {exp.unit}
                  {recipe ? " carbs + 24 g protein + 18 g fat" : ""} · {at}
                </div>
                <h3>{q.title}</h3>
                {q.options.length > 1 && (
                  <div className="inputOptions" role="group" aria-label="Available findings">
                    {q.options.map((o) => (
                      <button key={o} aria-pressed={o === key} onClick={() => show(o)}>
                        {optionName[o]}
                      </button>
                    ))}
                  </div>
                )}
                <div aria-live="polite" className="caseEvidence">
                  <Evidence value={key} />
                  {now && (
                    <div className="inputResult">
                      <span>
                        {q.outcome} · {at} <b>Model result</b>
                      </span>
                      <strong>
                        {display(frame, result)} {unit}
                      </strong>
                      <span>
                        Reference {display(reference, result)} {unit}
                      </span>
                    </div>
                  )}
                </div>
                <div className="inputApply">
                  {same && (
                    <button
                      type="button"
                      className="inputHere"
                      disabled={pending}
                      onClick={() => {
                        change(now ? null : key);
                        close();
                      }}
                    >
                      {now ? "Remove example" : "Apply here"}
                    </button>
                  )}
                  {href ? (
                    <a className="inputGo" href={href}>
                      {same ? q.action : "Start " + exp.name}
                      <ArrowRight size={15} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="inputGo"
                      disabled={pending}
                      onClick={() => {
                        inspect(key);
                        close();
                      }}
                    >
                      {q.action}
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
                <small className="inputHint">
                  {pulse && same
                    ? now
                      ? "See the artery and heart muscle together, or remove this example."
                      : "Apply here keeps your view. See on body shows the artery and heart muscle together."
                    : same
                      ? now
                        ? "This example is active. Remove it to restore the reference."
                        : "Apply here keeps this view and replaces the comparison."
                      : "This starts a separate experiment. Use Back to return to your current view."}
                </small>
                {pulse && (
                  <a className="inputSource" href={pulse}>
                    Vary narrowing in Pulse <ArrowUpRight size={13} aria-hidden />
                  </a>
                )}
              </>
            )}
          </div>
        )}
      </div>
      <p className="inputLimit">
        {currentRule(series)} Inputs are fictional. Baseline values apply at the start. No uncertainty range
        is supplied. Motion and curves are modeled. No personal records are loaded.
      </p>
    </article>
  );
}
