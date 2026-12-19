import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { flavorAt } from "./flavorReplay";

export function FlavorDial({
  clock,
  blocked,
  toggle,
}: {
  clock: SceneClock;
  blocked: boolean;
  toggle: () => void;
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  const { taste, smell } = flavorAt(clock.current, blocked);
  return (
    <>
      <button
        type="button"
        className="depthBack pinchNose"
        aria-pressed={blocked}
        onClick={() => {
          clock.pause();
          toggle();
        }}
      >
        {blocked ? "Open nose" : "Pinch nose"}
      </button>
      <div className="flavorDial" role="group" aria-label="Illustrated signals">
        {(
          [
            ["Sweet", taste],
            ["Smell", smell],
          ] as const
        ).map(([label, v]) => (
          <div key={label} data-sensing={v > 0.03} aria-label={label + (v > 0.03 ? " responding" : " quiet")}>
            {label}
            <i>
              <b style={{ transform: "scaleX(" + v + ")" }} />
            </i>
          </div>
        ))}
      </div>
    </>
  );
}
