import { useState, useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { mealStoreLabel, type Frame } from "./model";
import { extraPackets } from "./isletSites";
import { pairedView, resumePair, withLimbs } from "./signalEffect";
import { type Study, targetAddress, variant } from "./depth";
import { matchTissue, pairedRing } from "./pairedMeal";
import { recruitment, sampleAtSite, sampleStage, uptakeCue } from "./recruitment";
import { exampleInputRate } from "../simulation/peripheral";

const idle = () => () => {};
const still = () => 0;

export function signalSite(a: Frame, b: Frame, d: Study) {
  return sampleAtSite(d.effectSite ?? "") ?? pairedRing(a, b, matchTissue("uptake." + d.target, true));
}
export function SignalPair({
  clock,
  view,
  a,
  b,
  go,
  time,
}: {
  clock?: SceneClock;
  view: Study;
  a: Frame;
  b?: Frame;
  go: (view: string) => void;
  time: (index: number) => void;
}) {
  useSyncExternalStore(clock?.watch ?? idle, clock?.tick ?? still);
  const [limbs, showLimbs] = useState(false);
  if (!b)
    return (
      <div className="awaitSignal" role="status">
        Preparing the same meal with added insulin…
      </div>
    );
  const t = clock?.current ?? 0;
  const pair = view.effect!;
  const cell = pair.cell,
    uptake = cell === "uptake",
    islet = cell === "islet";
  const group = uptake ? "Muscle response" : islet ? "Pancreatic response" : "Muscle stores";
  const open = (kind: "reserve" | "islet") => {
    clock?.pause();
    go(pairedView(variant(view, view.effectSite ?? "", view.target), kind, t));
  };
  const site = uptake ? signalSite(a, b, view) : undefined,
    close = !!view.effectSite;
  const inspect = (id: string) => {
    clock?.pause();
    go(targetAddress(view, id));
  };
  const minute = a.time / 60;
  const when = String(Math.floor(minute)) + (minute % 1 ? ".5" : "") + " min";
  const added = exampleInputRate(minute);
  return (
    <section
      className="signalPair"
      aria-label={
        uptake
          ? "Muscle response to extra insulin"
          : islet
            ? "Pancreatic response to extra insulin"
            : "Muscle stores with and without added insulin"
      }
    >
      <div className="pairMinutes">
        <label>
          Meal <b>{when}</b>
        </label>
        {cell === "reserve" ? (
          <span>All muscles</span>
        ) : (
          <input
            type="range"
            min="0"
            max="240"
            value={Math.round(a.time / 30)}
            aria-label="Compare meal time"
            aria-valuetext={when}
            onChange={(e) => {
              clock?.pause();
              time(+e.currentTarget.value);
            }}
          />
        )}
        <button
          type="button"
          onClick={() => {
            clock?.pause();
            time(48);
          }}
        >
          At peak input
        </button>
      </div>
      <div className="effectCells">
        {[a, b].map((f, i) => {
          const title = i ? "Extra insulin" : "Meal alone";
          const available = recruitment(f, 1);
          const active = site && available.sugar;
          const cue = uptakeCue(f, t);
          const count = extraPackets(f.release, pair.detail ? (i ? a : b).release : 0, view.target);
          const label = islet
            ? count + (count === 1 ? " release" : " releases")
            : !uptake
              ? mealStoreLabel(f.mealMuscle) + " stored"
              : site && close && t >= 0.76
                ? sampleStage(f, t, site.id)
                : available.recruited + (t < 0.47 ? " on sac" : " carriers");
          return (
            <div className="effectCell" key={title}>
              <div className="effectHead">
                <b>{title}</b>
                <span>{f.insulin.toFixed(2)}× insulin</span>
                <em>{label}</em>
              </div>
              <div className="effectView">
                {withLimbs(pair) && (
                  <button
                    type="button"
                    className="pairedLimb"
                    data-added={!!i}
                    aria-label={"Inspect muscles · " + title}
                    title={limbs ? "Show the tissue again" : "Compare muscle activity"}
                    aria-pressed={limbs}
                    onClick={() => {
                      clock?.pause();
                      showLimbs(!limbs);
                    }}
                  />
                )}
                <div
                  className="effectImage"
                  role="group"
                  aria-label={group + " · " + title}
                  data-tissue-slot={cell}
                  data-half={!!i}
                  data-focused={!!view.target}
                >
                  {withLimbs(pair) && limbs && (
                    <button
                      type="button"
                      className="limbReading"
                      aria-label={"Return to tissue · " + title}
                      onClick={() => showLimbs(false)}
                    >
                      <strong style={{ color: uptake ? cue.colour : "#ffd279" }}>
                        {uptake ? cue.name : "Stored from this meal"}
                      </strong>
                      {uptake && available.sugar && t >= 0.83 ? (
                        <span>
                          {available.recruited === 1 ? "1 site" : available.recruited + " sites"} can take up
                          sugar
                        </span>
                      ) : (
                        <span>
                          Muscle action <b>{f.action.toFixed(2)}×</b> resting
                        </span>
                      )}
                      <span>
                        <b>{mealStoreLabel(f.mealMuscle)}</b> stored across muscle
                      </span>
                    </button>
                  )}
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
              </div>
              <div className="effectFoot">
                <span>
                  Glucose <b>{f.glucose.toFixed(1)} mg/dL</b>
                </span>
                {uptake ? (
                  <>
                    <button
                      type="button"
                      onClick={() => open("islet")}
                      aria-label={"Compare pancreatic release · " + title}
                    >
                      Pancreas <b>{f.release.toFixed(2)}×</b> ›
                    </button>
                    <button
                      type="button"
                      onClick={() => open("reserve")}
                      aria-label={"Compare muscle stores · " + title}
                    >
                      Stores <b>{mealStoreLabel(f.mealMuscle)}</b> ›
                    </button>
                  </>
                ) : islet ? (
                  <span>
                    Pancreas <b>{f.release.toFixed(2)}×</b>
                  </span>
                ) : (
                  <span className="moreStored">
                    {f.mealMuscle > Math.min(a.mealMuscle, b.mealMuscle) + 0.00005 ? (
                      <b>+{mealStoreLabel(f.mealMuscle - Math.min(a.mealMuscle, b.mealMuscle))}</b>
                    ) : null}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="signalFoot">
        <span>
          {cell === "reserve"
            ? "Gold in both · cyan only in one"
            : added > 0
              ? "Fictional input · " + Math.round(added * 100) + "% of resting release"
              : "Fictional input · off now"}
        </span>
        {!uptake ? (
          <button
            type="button"
            aria-pressed={pair.detail}
            onClick={() => {
              clock?.pause();
              go(
                variant(
                  view,
                  resumePair(pair, !pair.detail),
                  !islet && view.target !== "glycogen" && view.target !== "reserve" ? "" : view.target,
                ),
              );
            }}
          >
            {islet
              ? pair.detail
                ? "All releases"
                : "Differences"
              : pair.detail
                ? "Whole fibre"
                : "One granule"}
          </button>
        ) : (
          clock &&
          (site || close) && (
            <button
              type="button"
              onClick={() => {
                clock?.pause();
                if (!close && clock.current < 0.76) clock.seek(0.789);
                go(variant(view, close ? "" : site!.id, ""));
              }}
            >
              {close ? "Both cells" : "Inspect " + site?.name.toLowerCase()}
            </button>
          )
        )}
      </div>
    </section>
  );
}
