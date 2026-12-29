import { remainingAt, slowMeal } from "../simulation/retention";
import { emptyingPair, type Series, type Trial } from "./model";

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
