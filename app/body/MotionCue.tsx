import { useSyncExternalStore } from "react";
import { motionAt, type MotionCue } from "../simulation/inertia";
import type { SceneClock } from "./SceneReplay";
import { HistoryLine } from "./ThyroidTrace";

const signals = [
  ["first", "Group A", "#76e4ce"],
  ["second", "Group B", "#f1a374"],
] as const;
const plots = new Map(
  (["tilt", "slide", "lift"] as MotionCue[]).map((mode) => [
    mode,
    signals.map(([key]) =>
      Array.from(
        { length: 225 },
        (_, i) => (i ? "L" : "M") + i + " " + (32 - (29 * motionAt(i / 224, mode)[key]) / 2).toFixed(2),
      ).join(" "),
    ),
  ]),
);
type Props = { clock: SceneClock; mode: MotionCue };
export function MotionTrace({ clock, mode }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const s = motionAt(clock.current, mode);
  const tilt = mode === "tilt",
    vertical = mode === "lift",
    degrees = (s.roll * 180) / Math.PI;
  const x = tilt || vertical ? 58 : 12 + 36 * s.distance;
  const y = vertical ? 34 - 9.2 * s.distance : 23;
  return (
    <section className="thyroidTrace" aria-label="Motion and relative nerve activity">
      <div>
        <small>{tilt ? "Head tilt" : vertical ? "Upward ride" : "Ride to the right"}</small>
        <small>{tilt ? degrees.toFixed(1) + "°" : s.speed.toFixed(2) + " m/s"}</small>
      </div>
      <div>
        <svg viewBox="0 0 118 49" style={{ height: 46 }} aria-hidden="true">
          <path d={vertical ? "M48 1v45 M68 1v45" : "M3 36h112"} stroke="#5b758d" strokeDasharray="2 3" />
          <g transform={"translate(" + x + " " + y + ") rotate(" + -degrees + ")"}>
            <path
              d="M-8 -3Q-9 -12 0 -12 Q9 -12 8 -3L7 4Q1 13 -6 6Z"
              fill="#122533"
              stroke="#93e7da"
              strokeWidth="1.5"
            />
            <path d="M-5 -3h3M2 -3h3M-3 3q3 2 6 0" fill="none" stroke="#f6c090" strokeWidth="1.6" />
            <path d="M-10 9h20" stroke="#6b8da1" />
          </g>
        </svg>
        <span style={{ minWidth: 96 }}>
          {tilt ? "Along patch" : "Acceleration"}
          <br />
          {(tilt ? s.apparent : s.acceleration).toFixed(2)} m/s²
        </span>
      </div>
      {signals.map(([key, label, color], i) => (
        <HistoryLine
          key={key}
          label={label}
          color={color}
          amount={s[key]}
          curve={plots.get(mode)![i]}
          unit="×"
          low={0}
          high={2}
          at={clock.current}
          start={1}
        />
      ))}
    </section>
  );
}
export function MotionNow({ clock, mode }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const s = motionAt(clock.current, mode);
  return (
    <div className="thyroidNow" role="group" aria-label="Motion and relative nerve activity">
      <span>
        {mode === "tilt" ? "Tilt " + Math.round((s.roll * 180) / Math.PI) + "°" : s.speed.toFixed(2) + " m/s"}
      </span>
      {signals.map(([key, label, color]) => (
        <span key={key} style={{ color }}>
          {label} <b>{s[key].toFixed(2)}×</b>
        </span>
      ))}
    </div>
  );
}
