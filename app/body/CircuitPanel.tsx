import { useSyncExternalStore } from "react";
import type { Frame } from "./model";
import type { SceneClock } from "./SceneReplay";
import { stopName } from "./circuitStops";
import { carbonBalance, carbonForm, returnTime } from "./carbonStudy";
import { runSample } from "./circuitStudy";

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
          <>
            About {Math.round(f.content - f.muscleOutlet)} mL of oxygen leaves each litre crossing muscle at
            this point in the exercise.
          </>
        )}
      </p>
    </div>
  );
}

export function CircuitGlass({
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
    </div>
  );
}
