import { remainingAt, slowMeal } from "../simulation/retention";
import {
  display,
  emptyingPair,
  experiments,
  steps,
  timeLabel,
  type Series,
  type Frame,
  type Trial,
} from "./model";

const dots = slowMeal.map(({ minute, percent }) => [minute, 100 - percent]);
const path = Array.from(
  { length: 121 },
  (_, minute) => minute + "," + (100 - remainingAt(slowMeal, minute)!),
).join(" ");

export function MealMarker({
  series,
  index,
  pending,
  change,
  show,
  close,
}: {
  series: Series;
  index: number;
  pending: boolean;
  change: (trial: Trial) => void;
  show: () => void;
  close: () => void;
}) {
  const attached = emptyingPair(series.trial);
  const here = series.id === "meal";
  const t = series.frames[index].time / 60;
  const sample = here ? remainingAt(slowMeal, t) : undefined;
  const exact = slowMeal.some((p) => p.minute === t);
  return (
    <div className="inputFocus markerInput">
      <div className="inputMoment">Fictional scan · Solid meal</div>
      <h3>What if food stays longer?</h3>
      <div className="markerChart">
        <svg viewBox="-5 -6 130 112" preserveAspectRatio="none" aria-hidden>
          <polygon points={"0,100 " + path + " 120,100"} />
          <polyline points={path} />
          {sample !== undefined && <line x1={t} x2={t} y1={0} y2={100} />}
        </svg>
        <div>
          {dots.map(([x, y]) => (
            <i key={x} style={{ left: x / 1.2 + "%", top: y + "%" }} />
          ))}
        </div>
      </div>
      <div className="markerSamples" role="group" aria-label="Solid marker remaining">
        {slowMeal.map((p) => (
          <div key={p.minute} style={{ left: p.minute / 1.2 + "%" }}>
            <b>{p.percent}%</b>
            <small>{p.minute} min</small>
          </div>
        ))}
      </div>
      {sample !== undefined && (
        <p className="markerNow">
          {t} min · {+sample.toFixed(1)}% left · {exact ? "Reading" : "Between readings"}
        </p>
      )}
      <p>
        Dots show the solid marker left in the stomach. The model fills the gaps and assumes each solid
        nutrient leaves at the same pace. This test can’t tell us why.
      </p>
      <a
        className="inputSource"
        href="https://aci.health.nsw.gov.au/__data/assets/pdf_file/0010/824590/ACI-gastric-emptying-scintigraphy-clinical-practice-guide.pdf#page=19"
        target="_blank"
        rel="noreferrer"
      >
        How the scan works ↗
      </a>
      <div className="inputApply">
        {here ? (
          <>
            <button
              type="button"
              className="inputHere"
              disabled={pending}
              onClick={() => {
                change(attached ? null : "retention");
                close();
              }}
            >
              {attached ? "Remove scan" : "Apply here"}
            </button>
            <button
              type="button"
              className="inputGo"
              disabled={pending}
              onClick={() => {
                show();
                close();
              }}
            >
              See at 60 min →
            </button>
          </>
        ) : (
          <a
            className="inputGo"
            href="?case=meal&dose=75&food=mixed&t=120&live=1&still=1&compare=retention&trace=stomach"
          >
            Start mixed meal at 60 min →
          </a>
        )}
      </div>
      <small className="inputHint">
        {here
          ? "Replaces your comparison. The local wave still runs at replay speed."
          : "Starts a separate experiment. Use Back to return."}
      </small>
    </div>
  );
}

// The meal has a single solid compartment. Show its fill rather than
// implying the selected microscopic structure has a scan of its own.
export function MarkerTimes({
  data,
  index,
  choose,
  peaks,
  seek,
}: {
  data: Series;
  index: number;
  choose: (withScan: boolean) => void;
  seek: (index: number) => void;
  peaks: { metric: "portal" | "taggedPortal"; label: string; at: number }[];
}) {
  const on = data.trial === "retention";
  const current = data.frames[index],
    other = data.reference[index];
  const t = current.time / 60;
  const exact = slowMeal.some((s) => s.minute === t);
  const percent = (f: Frame) =>
    Math.round((100 * (f.stomach + f.stomachProtein + f.stomachFat)) / (data.dose + f.proteinIn + f.fatIn)) +
    "%";
  const option = (scan: boolean, label: string) => {
    const use = on === scan;
    const value = percent(use ? current : other);
    const source = scan
      ? exact
        ? "Fictional scan sample"
        : "Estimated between fictional samples"
      : "Modeled emptying";
    return (
      <button
        type="button"
        aria-label={scan ? "Use the meal scan" : "Use model emptying"}
        aria-pressed={use}
        title={source + " · " + value + " of solids left in the stomach"}
        onClick={() => {
          if (!use) choose(scan);
        }}
      >
        {label} {scan && !exact ? "≈" : ""}
        {value}
      </button>
    );
  };
  return (
    <div className="ends retentionTimes" role="group" aria-label="Solids left in stomach">
      <span>In stomach</span>
      {option(false, "Model")}
      {option(true, "Scan")}
      <select
        aria-label={peaks.length ? "Jump to a meal sample or portal high" : "Jump to a meal sample"}
        className={peaks.length ? "withPeaks" : undefined}
        value=""
        onChange={(e) => seek(Number(e.target.value))}
      >
        <option value="" disabled>
          Go to
        </option>
        <optgroup label="Stomach scan">
          {slowMeal.slice(1).map(({ minute }) => (
            <option value={Math.round((minute * steps) / experiments.meal.minutes)} key={minute}>
              {minute} min
            </option>
          ))}
        </optgroup>
        {peaks.length > 0 && (
          <optgroup label="Highest in portal blood during this meal">
            {peaks.map(({ metric, at, label }) => (
              <option key={metric} value={at} disabled={data.frames[at][metric] === data.frames[0][metric]}>
                {at === steps ? (metric === "portal" ? "Total at end" : "Meal at end") : label} ·{" "}
                {timeLabel(data.frames[at].time)}
              </option>
            ))}
          </optgroup>
        )}
      </select>
      <div>
        {slowMeal.slice(1).map((p) => (
          <button
            type="button"
            key={p.minute}
            aria-label={"Visit meal scan at " + p.minute + " minutes"}
            aria-current={t === p.minute ? "time" : undefined}
            onClick={() => seek(Math.round((p.minute * steps) / experiments.meal.minutes))}
          >
            {p.minute} min
          </button>
        ))}
      </div>
    </div>
  );
}

// The meal label tracks a subset of the glucose in portal blood.
// Keep both conditions on one scale throughout the experiment.
export function PortalSample({
  data,
  frame,
  reference,
  change,
  pending,
}: {
  data: Series;
  frame: Frame;
  reference: Frame;
  change?: (scan: boolean | null) => void;
  pending: boolean;
}) {
  const paired = emptyingPair(data.trial);
  const scan = data.trial === "retention";
  const scale = Math.max(
    1,
    ...data.frames.map((f) => f.portal),
    ...(paired ? data.reference.map((f) => f.portal) : []),
  );
  const sample = (f: Frame) => (
    <>
      <span className="portalGauge" aria-hidden="true">
        <i style={{ width: (100 * f.portal) / scale + "%" }}>
          <i style={{ width: (f.portal > 0 ? (100 * f.taggedPortal) / f.portal : 0) + "%" }} />
        </i>
      </span>
      <span>
        <b>{display(f, "taggedPortal")}</b> of {display(f, "portal")}
      </span>
    </>
  );
  return (
    <div className="portalSample" role="group" aria-label="Glucose in portal blood" aria-busy={pending}>
      <div>
        <b>Meal glucose</b> / total · mg/dL
      </div>
      {paired ? (
        [false, true].map((useScan) => (
          <button
            key={String(useScan)}
            type="button"
            aria-pressed={useScan === scan}
            disabled={pending || !change}
            onClick={() => {
              if (useScan !== scan) change?.(useScan);
            }}
          >
            <span>{useScan ? "Scan" : "Model"}</span>
            {sample(useScan === scan ? frame : reference)}
          </button>
        ))
      ) : (
        <div className="onlySample">
          <span>Now</span>
          {sample(frame)}
        </div>
      )}
      {change && (
        <button
          className="tryMarker"
          type="button"
          disabled={pending}
          onClick={() => change(paired ? null : true)}
        >
          {paired ? "Remove fictional stomach scan" : "Try slower emptying · fictional scan"}
        </button>
      )}
    </div>
  );
}
