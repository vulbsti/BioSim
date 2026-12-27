import { useSyncExternalStore } from "react";
import type { Frame } from "./model";
import type { SceneClock } from "./SceneReplay";
import { runSample } from "./circuitStudy";

export function CircuitPanel({ clock, f }: { clock: SceneClock; f: Frame }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const { content } = runSample(f, clock.current);
  return (
    <div className="circuitPanel">
      <div className="circuitBar" aria-label="Oxygen in a litre of blood">
        <strong>
          O₂ <small>mL/L</small>
        </strong>
        <span>
          To thigh <b>{Math.round(f.muscleInlet)}</b>
        </span>
        <span>
          Here <b>{Math.round(content)}</b>
        </span>
        <span>
          Leaving <b>{Math.round(f.muscleOutlet)}</b>
        </span>
      </div>
      <p>
        About {Math.round(f.muscleInlet - f.muscleOutlet)} mL of oxygen leaves each litre crossing muscle at
        this point in the exercise.
      </p>
    </div>
  );
}

export function CircuitGlass({ clock, f }: { clock: SceneClock; f: Frame }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const { content } = runSample(f, clock.current);
  return (
    <div className="liveTissue sampleGlass circuitGlass" data-loupe="carrier">
      <i />
      <span>O₂ · {Math.round(content)} mL/L</span>
    </div>
  );
}
