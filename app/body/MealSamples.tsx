import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { display, type Series } from "./model";
import { mealSamples, mealRecordLink, sampledTimes } from "./mealSamples";

export type RecordControl = { shown: boolean; localClock: boolean; show: (index: number | null) => void };

export function MealSamples({
  series,
  index,
  record,
  close,
  pending,
}: {
  series: Series;
  index: number;
  record: RecordControl;
  close: () => void;
  pending: boolean;
}) {
  const same = sampledTimes(series);
  const [at, select] = useState(
    same.slice().sort((a, b) => Math.abs(index - a.index) - Math.abs(index - b.index))[0]?.second ?? 3600,
  );
  const row = mealSamples.find((s) => s.second === at)!;
  const frame = same.find((s) => s.second === at);
  const active = frame && series.frames[frame.index];
  return (
    <div role="group" className="mealObservations" aria-label="Fictional meal samples">
      <div className="inputMoment">Fictional tests · 75 g mixed meal · 2 hours</div>
      <h3>What did the tests capture?</h3>
      <p>Choose a sample time. A dash means that test is missing.</p>
      <div className="sampleStrip" role="group" aria-label="Sample times">
        <div>
          <span>Minutes</span>
          <b>
            Glucose<small>mg/dL</small>
          </b>
          <b>
            Insulin<small>µIU/mL</small>
          </b>
        </div>
        {mealSamples.map((s) => (
          <button
            key={s.second}
            aria-label={"Read " + s.second / 60 + " minute sample"}
            aria-pressed={at === s.second}
            onClick={() => select(s.second)}
          >
            <span>{s.second / 60}</span>
            <b data-gap={s.glucose === null || undefined}>{s.glucose ?? "—"}</b>
            <b data-gap={s.insulin === null || undefined}>{s.insulin ?? "—"}</b>
          </button>
        ))}
      </div>
      <div className="sampleCompare" aria-live="polite">
        <div>
          <small>Sample · {at / 60} min</small>
          <b>{row.glucose === null ? "Glucose missing" : row.glucose + " mg/dL"}</b>
        </div>
        {active && !pending && (
          <div>
            <small>Modeled glucose</small>
            <b>{display(active, "glucose")} mg/dL</b>
          </div>
        )}
      </div>
      <p>
        {row.insulin === null
          ? "No insulin result at this time. "
          : "Insulin was " + row.insulin + " µIU/mL. "}
        The simulated signal is relative to baseline. Sensitivity needs a separate estimate.
      </p>
      <div className="inputApply">
        {record.shown && (
          <button
            className="inputHere"
            onClick={() => {
              record.show(null);
              close();
            }}
          >
            Hide samples
          </button>
        )}
        {frame && !record.localClock ? (
          <button
            disabled={pending}
            className="inputGo"
            onClick={() => {
              record.show(frame.index);
              close();
            }}
          >
            Visit {at / 60} min <ArrowRight size={15} />
          </button>
        ) : (
          <a className="inputGo" href={mealRecordLink(at)}>
            Open 75 g meal <ArrowRight size={15} />
          </a>
        )}
      </div>
      <small className="inputHint">
        {frame && !record.localClock
          ? "Show sample points on the glucose chart. Your current comparison stays in place."
          : "Open the matching meal on the body clock. Use Back to return."}
      </small>
    </div>
  );
}
