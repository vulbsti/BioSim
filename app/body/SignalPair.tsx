import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import type { Frame } from "./model";
import { type Study, targetAddress, variant } from "./depth";
import { matchTissue, pairedRing, type TissuePicker } from "./pairedMeal";
import { recruitment, sampleAtSite, sampleStage } from "./recruitment";
import { exampleInputRate } from "../simulation/peripheral";

export function signalSite(a: Frame, b: Frame, d: Study) {
  return sampleAtSite(d.effectSite ?? "") ?? pairedRing(a, b, matchTissue("uptake." + d.target, true));
}
export function SignalPair({
  clock,
  view,
  a,
  b,
  pick,
  go,
  time,
}: {
  clock: SceneClock;
  view: Study;
  a: Frame;
  b?: Frame;
  pick: TissuePicker;
  go: (view: string) => void;
  time: (index: number) => void;
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  if (!b)
    return (
      <div className="awaitSignal" role="status">
        Preparing the same meal with added insulin…
      </div>
    );
  const t = clock.current;
  const site = signalSite(a, b, view),
    close = !!view.effectSite;
  const inspect = (id: string) => {
    clock.pause();
    go(targetAddress(view, id));
  };
  const minute = a.time / 60;
  const when = String(Math.floor(minute)) + (minute % 1 ? ".5" : "") + " min";
  const added = exampleInputRate(minute);
  return (
    <section className="signalPair" aria-label="Muscle response to extra insulin">
      <div className="pairMinutes">
        <label>
          Meal <b>{when}</b>
        </label>
        <input
          type="range"
          min="0"
          max="240"
          value={Math.round(a.time / 30)}
          aria-label="Compare meal time"
          aria-valuetext={when}
          onChange={(e) => {
            clock.pause();
            time(+e.currentTarget.value);
          }}
        />
        <button
          type="button"
          onClick={() => {
            clock.pause();
            time(48);
          }}
        >
          At peak input
        </button>
      </div>
      <div className="effectCells">
        {[a, b].map((f, i) => {
          const title = i ? "Meal + signal" : "Meal alone";
          const available = recruitment(f, 1);
          const active = site && available.sugar;
          const label =
            site && close && t >= 0.76
              ? sampleStage(f, t, site.id)
              : available.recruited + (t < 0.47 ? " on sac" : " carriers");
          return (
            <div className="effectCell" key={title}>
              <div className="effectHead">
                <b>{title}</b>
                <span>{f.insulin.toFixed(2)}× insulin</span>
                <em>{label}</em>
              </div>
              <div
                className="effectImage"
                data-tissue-slot="uptake"
                data-half={!!i}
                data-focused={!!view.target}
              >
                <button
                  type="button"
                  className="inspectCell"
                  aria-label={"Inspect muscle · " + title}
                  onClick={(e) => {
                    const at = e.currentTarget.parentElement!;
                    const id = e.detail ? pick(at, e.clientX, e.clientY).split(".")[1] : "receptor";
                    if (id || view.target) inspect(id ?? "");
                  }}
                />
                {active && (
                  <button
                    className="effectRing"
                    type="button"
                    data-pair-probe={site.id}
                    aria-label={"Select " + site.name.toLowerCase() + " · " + title}
                    aria-pressed={view.target === site.id}
                    onClick={() => inspect(site.id)}
                  >
                    <span />
                  </button>
                )}
              </div>
              <div className="effectFoot">
                <span>
                  Glucose <b>{f.glucose.toFixed(1)} mg/dL</b>
                </span>
                <span>
                  Pancreas <b>{f.release.toFixed(2)}×</b>
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="signalFoot">
        <span>
          {added > 0
            ? "Fictional input · " + Math.round(added * 100) + "% of resting release"
            : "Fictional input · off now"}
        </span>
        {(site || close) && (
          <button
            type="button"
            onClick={() => {
              clock.pause();
              if (!close && clock.current < 0.76) clock.seek(0.789);
              go(variant(view, close ? "" : site!.id, ""));
            }}
          >
            {close ? "Both cells" : "Inspect " + site?.name.toLowerCase()}
          </button>
        )}
      </div>
    </section>
  );
}
