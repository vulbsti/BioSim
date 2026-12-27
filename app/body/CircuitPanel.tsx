import { useSyncExternalStore } from "react";
import type { Frame } from "./model";
import type { SceneClock } from "./SceneReplay";
import { stopName } from "./circuitStops";
import { runSample } from "./circuitStudy";

export function CircuitPanel({ clock, f }: { clock: SceneClock; f: Frame }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const { content, id } = runSample(f, clock.current);
  const mixing = id === "right" || id === "pulmonary";
  return (
    <div className="circuitPanel">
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

export function CircuitGlass({ clock, f, enter }: { clock: SceneClock; f: Frame; enter: () => void }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const { content, id, part } = runSample(f, clock.current);
  return (
    <div className="liveTissue sampleGlass circuitGlass" data-loupe="carrier">
      <i />
      <button className="glass" aria-label="Enter at red cell" onClick={enter}>
        <span>
          O₂ · {Math.round(content)} mL/L <strong>{stopName(id, part)} ↗</strong>
        </span>
      </button>
    </div>
  );
}
