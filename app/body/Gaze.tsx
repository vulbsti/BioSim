import { useSyncExternalStore } from "react";
import { angleLabel, turnAt, type Turn } from "../simulation/headTurn";
import type { SceneClock } from "./SceneReplay";

export function Gaze({ clock, turn }: { clock: SceneClock; turn: Turn }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const { head, eye, aim } = turnAt(clock.current, turn);
  return (
    <div className="gazeStrip opening" role="group" aria-label="Gaze relative to a fixed target">
      <span>
        Head<b>{angleLabel(head)}</b>
      </span>
      <div className="sightMark">
        <div>
          <i style={{ left: 50 + aim * 4 + "%" }} />
        </div>
        <b>{Math.abs(aim) < 0.05 ? "On target" : Math.abs(aim).toFixed(1) + "° off"}</b>
      </div>
      <span>
        Eyes<b>{angleLabel(eye)}</b>
      </span>
    </div>
  );
}
