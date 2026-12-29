import { useState } from "react";
import { exampleBelt, type BeltSample, type beltAt } from "../simulation/regionalBreath";

type Side = keyof BeltSample;

export function signalView(view: string) {
  switch (view) {
    case "activity~breath-total":
      return { sample: undefined, side: undefined };
    case "activity~belt":
      return { sample: exampleBelt, side: undefined };
    case "activity~belt-right":
      return { sample: exampleBelt, side: "right" as const };
    case "activity~belt-left":
      return { sample: exampleBelt, side: "left" as const };
  }
}
export function sideView(side: Side, selected?: Side) {
  return "activity~belt" + (side === selected ? "" : "-" + side);
}

export function signalNote(view: string) {
  const reading = signalView(view);
  if (!reading) return;
  if (!reading.sample)
    return "The volume in mL covers both lungs. It can’t tell you which side fills first. Add the two readings to see the difference.";
  const lead =
    reading.side === "left"
      ? "The left trace peaks later in this breath. "
      : reading.side === "right"
        ? "The right trace peaks earlier in this breath. "
        : "Tap either lung. Brightness follows each side’s signal relative to its own peak. ";
  return (
    lead +
    "A fictional chest belt (EIT) samples one level. It can show a timing difference, but can’t identify its cause or measure a branch’s width."
  );
}

function tracePoints(trace: readonly number[]) {
  return trace.map((height, i) => [(i * 100) / (trace.length - 1), 27 - 24 * height].join(",")).join(" ");
}

type SignalView = NonNullable<ReturnType<typeof signalView>>;
export function LungSignals({
  reading,
  choose,
  hold,
}: {
  reading: SignalView;
  choose: (view: string) => void;
  hold: (phase: number) => void;
}) {
  const { sample, side } = reading;
  function traceAt(e: React.PointerEvent<SVGSVGElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    const phase = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
    hold(Math.round(phase * 100) / 100);
  }
  const label = (key: Side, title: string) => (
    <button
      type="button"
      className={key}
      aria-label={title + " lung signal"}
      aria-pressed={side === key}
      onClick={() => choose(sideView(key, side))}
    >
      {title}
      <span data-signal={key} />
    </button>
  );
  return (
    <div className="lungSignals" role="group" aria-label="Compare lung timing">
      {sample ? (
        <div className="traces">
          {label("right", "Right")}
          <div>
            <span>Chest belt · % of own peak</span>
            <svg
              viewBox="0 0 100 30"
              preserveAspectRatio="none"
              aria-label="Right peaks first, then left"
              role="img"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                traceAt(e);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) traceAt(e);
              }}
            >
              <polyline className="right" points={tracePoints(sample.right)} />
              <polyline className="left" points={tracePoints(sample.left)} />
              <line y1="0" y2="30" />
            </svg>
          </div>
          {label("left", "Left")}
        </div>
      ) : (
        <p>Both lungs combined · No side readings</p>
      )}
      <div className="beltActions">
        <button type="button" onClick={() => choose("activity")}>
          ‹ Airways
        </button>
        {sample && (
          <button type="button" onClick={() => hold(0.42)}>
            Catch the lag
          </button>
        )}
        <button type="button" onClick={() => choose(sample ? "activity~breath-total" : "activity~belt")}>
          {sample ? "Whole only" : "Add belt"}
        </button>
      </div>
    </div>
  );
}

export function showSignals(
  control: HTMLDivElement | null,
  values: ReturnType<typeof beltAt>,
  phase: number,
) {
  if (!control || !values) return;
  const cursor = control.querySelector("line");
  if (!cursor) return;
  cursor.setAttribute("transform", "translate(" + phase * 100 + " 0)");
  for (const key of ["right", "left"] as const) {
    const entry = control.querySelector('[data-signal="' + key + '"]')!;
    const { trend, height } = values[key];
    const label = (trend > 0 ? "↗ " : trend < 0 ? "↘ " : "– ") + Math.round(height * 100) + "%";
    if (entry.textContent !== label) entry.textContent = label;
  }
}

export type LungInput = {
  reading: ReturnType<typeof signalView>;
  inOrgan: boolean;
  show: (target: string) => void;
};

function peakAt(samples: readonly number[]) {
  const index = samples.indexOf(Math.max(...samples));
  return Math.round((100 * index) / (samples.length - 1)) + "%";
}

export function LungInputs({
  control,
  tidal,
  close,
  pending,
}: {
  control: LungInput;
  tidal: number;
  close: () => void;
  pending: boolean;
}) {
  const [showBelt, include] = useState(control.reading ? !!control.reading.sample : true);
  return (
    <div className="inputFocus beltInput">
      <div className="inputOptions" role="group" aria-label="Available breath readings">
        <button type="button" aria-pressed={!showBelt} onClick={() => include(false)}>
          Whole breath
        </button>
        <button type="button" aria-pressed={showBelt} onClick={() => include(true)}>
          With belt
        </button>
      </div>
      <div className="inputMoment">This experiment · {Math.round(tidal)} mL per breath · model</div>
      <h3>Do both sides fill together?</h3>
      {showBelt ? (
        <>
          <div className="beltKeys">
            <span className="right">Right peak · {peakAt(exampleBelt.right)}</span>
            <span className="left">Left peak · {peakAt(exampleBelt.left)}</span>
          </div>
          <svg
            className="beltPreview"
            viewBox="0 0 100 30"
            preserveAspectRatio="none"
            role="img"
            aria-label="Two chest belt signals over one breath"
          >
            <polyline className="right" points={tracePoints(exampleBelt.right)} />
            <polyline className="left" points={tracePoints(exampleBelt.left)} />
          </svg>
          <small>Peak times as a percentage of the breath</small>
          <p>
            The right side peaks first. The two fictional belt signals are each scaled to their own peak. They
            cover one chest level and can’t identify a narrow airway.
          </p>
          <a
            className="inputSource"
            href="https://thorax.bmj.com/content/early/2016/09/05/thoraxjnl-2016-208357"
            target="_blank"
            rel="noreferrer"
          >
            How the belt works (EIT) ↗
          </a>
        </>
      ) : (
        <p>
          One volume covers both lungs. It gives no timing for either side alone. With just this value, the
          chest will have no colored bands.
        </p>
      )}
      <div className="inputApply">
        <button
          type="button"
          className="inputGo"
          disabled={pending}
          onClick={() => {
            const next = showBelt
              ? control.reading?.side
                ? sideView(control.reading.side)
                : "activity~belt"
              : "activity~breath-total";
            control.show(next);
            close();
          }}
        >
          {control.inOrgan ? "Show on lungs" : "Show in body"} →
        </button>
      </div>
      <small className="inputHint">
        Switch readings without changing the experiment. The belt is local to this view.
      </small>
    </div>
  );
}
