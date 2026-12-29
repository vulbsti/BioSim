import { useSyncExternalStore, useState, useId } from "react";
import { timeLabel, type Frame, type Series } from "./model";
import { conditionFor } from "./WatchTogether";
import type { SceneClock } from "./SceneReplay";
import { stopName } from "./circuitStops";
import { carbonBalance, carbonForm, returnTime } from "./carbonStudy";
import { runSample } from "./circuitStudy";
import { mealInLung, mealGas } from "./mealLung";

export function CarbonRates({ f }: { f: Frame }) {
  const scale = Math.max(1250, f.carbonMade, f.clearance);
  if (!f.time) return <>CO₂ rates after 10 s</>;
  return (
    <span className="carbonRate" aria-label="Carbon dioxide per minute">
      <span>
        CO₂ made {Math.round(f.carbonMade)}
        <i>
          <b style={{ width: (100 * f.carbonMade) / scale + "%" }} />
        </i>
      </span>
      <span>
        To air {Math.round(f.clearance)} mL/min
        <i>
          <b style={{ width: (100 * f.clearance) / scale + "%" }} />
        </i>
      </span>
    </span>
  );
}
export function CircuitPanel({
  clock,
  f,
  carbon,
  compare,
}: {
  clock: SceneClock;
  f: Frame;
  carbon?: boolean;
  compare?: boolean;
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  if (carbon) {
    const number = (v: number) => (f.time ? Math.round(v) : "—");
    return (
      <div className="circuitPanel">
        <div className="circuitBar" aria-label="Carbon dioxide rates">
          <strong>
            CO₂ <small>mL/min</small>
          </strong>
          <span>
            Muscle<b>{number(f.muscleCarbon)}</b>
          </span>
          <span>
            All made<b>{number(f.carbonMade)}</b>
          </span>
          <span>
            To air<b>{number(f.clearance)}</b>
          </span>
        </div>
        <p>{carbonBalance(f)}</p>
      </div>
    );
  }
  const { content, id } = runSample(f, clock.current);
  const mixing = id === "right" || id === "pulmonary";
  return (
    <div className="circuitPanel">
      {compare ? (
        <div className="circuitLevels" aria-label="Oxygen in a litre of blood">
          <strong>O₂ in one litre of blood</strong>
          {(
            [
              ["To muscle", f.content],
              [mixing ? "Mixed return" : "Here", content],
              ["Leaving muscle", f.muscleOutlet],
            ] as const
          ).map(([name, value]) => (
            <div key={name}>
              <span>{name}</span>
              <b>{Math.round(value)} mL</b>
              <i aria-hidden>
                <i style={{ width: 100 * Math.min(1, value / Math.max(f.content, 1)) + "%" }} />
              </i>
            </div>
          ))}
        </div>
      ) : (
        <div className="circuitBar" aria-label="Oxygen in a litre of blood">
          <strong>
            O₂ <small>mL/L</small>
          </strong>
          <span>
            To thigh <b>{Math.round(f.content)}</b>
          </span>
          <span>
            {mixing ? "Mixed" : "Here"} <b>{Math.round(content)}</b>
          </span>
          <span>
            Leaving <b>{Math.round(f.muscleOutlet)}</b>
          </span>
        </div>
      )}
      <p>
        {mixing ? (
          <>
            {Math.round(f.muscleOutlet)} mL/L leaves the thigh. The mixed return includes blood from other
            organs, so the reading changes.
          </>
        ) : (
          dropText(f)
        )}
      </p>
    </div>
  );
}

// The trip reports the current arterial reading and the latest muscle
// outflow sample. Round before subtracting so the text matches the bars.
function dropText(f: Frame) {
  const gap = Math.round(f.content) - Math.round(f.muscleOutlet);
  if (!gap) return "The two readings match to the nearest mL per litre.";
  return (
    "About " +
    Math.abs(gap) +
    " mL " +
    (gap > 0 ? "less" : "more") +
    " oxygen per litre on leaving muscle. The total used also depends on blood flow."
  );
}

type Passage = NonNullable<Frame["passage"]>;

// No multiplication of a single instantaneous rate by the sample duration.
// These are the accumulated transfers between two stored body frames.
function Interval({
  f,
  other,
  effort,
  baseline,
}: {
  f: Frame;
  other?: Frame;
  effort: string;
  baseline?: string;
}) {
  const now = f.passage;
  if (!now) return <p>At the start there is no earlier sample. Choose the first 10 seconds.</p>;
  const pair =
    other?.passage && other.time === f.time && other.passage.seconds === now.seconds
      ? other.passage
      : undefined;
  const samples = pair ? [pair, now] : [now];
  const stored = samples.some((p) => Math.abs(p.held) >= 0.05);
  const oxygen = Math.max(0.001, ...samples.flatMap((p) => [p.entering, p.used + p.leaving]));
  const blood = Math.max(0.001, ...samples.map((p) => p.blood));
  const refill = samples.every((p) => p.held >= -0.05);
  const draw = samples.every((p) => p.held <= 0.05);
  const amounts = (field: keyof Passage, cap?: number, decimals = 1) =>
    samples.map((p, i) => {
      const v = field === "held" && Math.abs(p.held) < 0.05 ? 0 : p[field];
      const digits = Math.abs(v).toFixed(decimals);
      return (
        <span key={i}>
          {field === "held" && v !== 0 ? (v > 0 ? "+" : "−") : ""}
          {digits}
          {cap !== undefined && (
            <i aria-hidden="true">
              <i style={{ width: (100 * v) / cap + "%" }} />
            </i>
          )}
        </span>
      );
    });
  return (
    <>
      <div className="amountTable" data-columns={samples.length}>
        <div className="effortHead">
          <span>Effort</span>
          {pair && <span>{baseline}</span>}
          <span>{effort}</span>
        </div>
        <div className="perLitre">
          <span>
            O₂ in → out <small>mL/L</small>
          </span>
          {samples.map((p, i) => (
            <span key={i}>
              {p.blood > 0
                ? Math.round((1000 * p.entering) / p.blood) + " → " + Math.round((1000 * p.leaving) / p.blood)
                : "—"}
            </span>
          ))}
        </div>
        <strong>
          {timeLabel(f.time - now.seconds)} – {timeLabel(f.time)} · mL
        </strong>
        <div className="blood">
          <span>Blood</span>
          {amounts("blood", blood, 0)}
        </div>
        <div className="in">
          <span>O₂ in</span>
          {amounts("entering", oxygen)}
        </div>
        <div className="used">
          <span>O₂ used</span>
          {amounts("used", oxygen)}
        </div>
        <div className="out">
          <span>O₂ out</span>
          {amounts("leaving", oxygen)}
        </div>
        {stored && (
          <div className="held">
            <span title="Change in oxygen held in muscle blood">
              O₂ reserve <small>change</small>
            </span>
            {amounts("held")}
          </div>
        )}
      </div>
      <p>
        {stored
          ? draw
            ? "Muscle also uses oxygen already in its blood."
            : refill
              ? "Oxygen builds up again in the blood inside muscle."
              : "A minus draws on oxygen in muscle blood. A plus refills it."
          : pair
            ? "Compare the blood volume and oxygen used over the same ten seconds."
            : "The incoming oxygen is used or carried out. Little changes in the blood held here."}
      </p>
    </>
  );
}

export function CircuitReading({
  clock,
  f,
  carbon,
  series,
  reference,
  sample,
  pending,
  change,
}: {
  clock: SceneClock;
  f: Frame;
  carbon?: boolean;
  series: Series;
  reference: Frame;
  sample?: (index: number) => void;
  pending: boolean;
  change?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const show = !!sample && !carbon;
  const choice = show && change ? conditionFor(series) : undefined;
  const pair = typeof series.trial === "number";
  return (
    <div className={"circuitReading" + (show ? " withAmount" : "") + (show && open ? " showingAmount" : "")}>
      {show && (
        <button
          type="button"
          className="amountToggle"
          aria-expanded={open}
          aria-controls={open ? panel : undefined}
          onClick={() => {
            if (!open) clock.pause();
            setOpen(!open);
          }}
        >
          {open ? "Close muscle totals" : "Muscle · Last 10 s"}{" "}
          <span aria-hidden="true">{open ? "×" : "›"}</span>
        </button>
      )}
      {show && open ? (
        <div
          id={panel}
          className="tripAmount"
          aria-label="Oxygen across all skeletal muscle"
          role="group"
          aria-busy={pending}
        >
          <strong>All skeletal muscles</strong>
          <Interval
            f={f}
            other={pair ? reference : undefined}
            effort={series.dose + "%"}
            baseline={pair ? series.trial + "%" : undefined}
          />
          <div className="moments" role="group" aria-label="Sample ending at">
            {(
              [
                ["Start", 1],
                ["Work", 48],
                ["Recovery", 121],
              ] as const
            ).map(([label, index]) => (
              <button
                type="button"
                key={index}
                aria-label={label + " " + timeLabel(series.frames[index].time)}
                disabled={pending}
                aria-pressed={f.time === series.frames[index].time}
                onClick={() => {
                  clock.pause();
                  sample(index);
                }}
              >
                {label}
                <small>{timeLabel(series.frames[index].time)}</small>
              </button>
            ))}
          </div>
          {choice && change && (
            <button
              type="button"
              className="changeEffort"
              disabled={pending}
              onClick={() => {
                clock.pause();
                change();
              }}
            >
              {choice.changed ? "Return to " + choice.left : "Compare with " + choice.right}
            </button>
          )}
        </div>
      ) : (
        <CircuitPanel clock={clock} f={f} carbon={carbon} compare />
      )}
    </div>
  );
}

export function LungMealReading({ clock, f, amino }: { clock: SceneClock; f: Frame; amino: boolean }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const amount = mealInLung(f, amino);
  return (
    <div className="mealLungLevels" data-amino={amino}>
      <span>
        {amino ? "Amino acids" : "Glucose"} {amount > 0 && amount < 0.05 ? "<0.1" : amount.toFixed(1)} mg/dL
      </span>
      <b>O₂ {mealGas(f, clock.current)} mL/L</b>
    </div>
  );
}
export function RideProgress({
  clock,
  f,
  enter,
  carbon,
}: {
  clock: SceneClock;
  f: Frame;
  enter: () => void;
  carbon?: boolean;
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  const { id, part, content, mixed } = runSample(f, carbon ? returnTime(clock.current) : clock.current);
  return (
    <div className="rideOxygen" data-gas={carbon ? "carbon" : "oxygen"}>
      {carbon ? (
        <span aria-label="Carbon in this sample">{carbonForm(clock.current)}</span>
      ) : (
        <span aria-label="Oxygen in this sample">
          {mixed && id !== "lung" ? "Mixed · " : ""}O₂ {Math.round(content)} mL/L
        </span>
      )}
      <button type="button" className="depthBack primaryVisit" onClick={enter} aria-label="Enter at red cell">
        {stopName(id, part)} ↗
      </button>
    </div>
  );
}

export function CircuitGlass({
  clock,
  f,
  enter,
  ride,
  carbon,
}: {
  clock: SceneClock;
  f: Frame;
  enter: () => void;
  ride: () => void;
  carbon?: boolean;
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  const { content, id, part } = runSample(f, carbon ? returnTime(clock.current) : clock.current);
  return (
    <div className="liveTissue sampleGlass circuitGlass" data-loupe="carrier">
      <i />
      <button className="glass" aria-label="Enter at red cell" onClick={enter}>
        <span>
          {carbon ? <em>{carbonForm(clock.current)}</em> : "O₂ · " + Math.round(content) + " mL/L"}{" "}
          <strong>{stopName(id, part)} ↗</strong>
        </span>
      </button>
      <button type="button" className="rideCellStart" onClick={ride}>
        Ride cell
      </button>
    </div>
  );
}
