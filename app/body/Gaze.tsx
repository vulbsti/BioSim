import { useMemo, useSyncExternalStore } from "react";
import { nerveMarks, angleLabel, turnAt, type Turn } from "../simulation/headTurn";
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

export function NervePair({
  clock,
  turn,
  earLeft,
  select,
}: {
  clock: SceneClock;
  turn: Turn;
  earLeft: boolean;
  select: (left: boolean) => void;
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  const left = useMemo(() => nerveMarks(turn, true), [turn]);
  const right = useMemo(() => nerveMarks(turn, false), [turn]);
  const v = turnAt(clock.current, turn);
  function trace(name: string, marks: number[], on: boolean, level: number) {
    return (
      <button
        type="button"
        className={on ? "attending" : ""}
        aria-label={name + " ear signal"}
        aria-pressed={on}
        onClick={() => {
          clock.pause();
          select(name === "Left");
        }}
      >
        {name}
        <svg aria-hidden="true" viewBox="0 0 138 20" preserveAspectRatio="none">
          <path
            stroke="currentColor"
            strokeWidth="1.2"
            fill="none"
            d={
              "M0 14" +
              marks.map((t) => " H" + (138 * t - 1.04) + " l.86 -11 .76 14 .5 -3").join("") +
              " H138"
            }
          />
          <path stroke="#ffae82" strokeWidth="1.5" d={"M" + 138 * clock.current + " 0v20"} />
        </svg>
        <b>{level > 0.505 ? "More" : level < 0.495 ? "Less" : "Rest"}</b>
      </button>
    );
  }
  return (
    <div className="opening gazeStrip nerveTrace" aria-label="Illustrated nerve signals" role="group">
      {trace("Left", left, earLeft, v.left)}
      {trace("Right", right, !earLeft, v.right)}
    </div>
  );
}
