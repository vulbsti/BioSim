import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { boneAt, type Refill } from "../simulation/remodel";
import { HistoryLine } from "./ThyroidTrace";
const series = [
  ["removed", "Removed", "#f48d79"],
  ["formed", "Replaced", "#eacf97"],
  ["hardened", "Hardened", "#78e4d7"],
] as const;
function curves(mode: Refill) {
  return series.map(([key]) =>
    Array.from(
      { length: 225 },
      (_, i) => (i ? "L" : "M") + i + " " + (32 - 29 * boneAt(i / 224, mode)[key]).toFixed(2),
    ).join(" "),
  );
}
const paths = { full: curves("full"), limited: curves("limited") };
type Props = { clock: SceneClock; mode: Refill };
export function RemodelTrace({ clock, mode }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const s = boneAt(clock.current, mode);
  return (
    <section className="thyroidTrace" aria-label="Bone replacement">
      <div>
        <small>Share of one hollow</small>
        <small>Day {Math.floor(s.day)} / 150</small>
      </div>
      {series.map(([key, label, color], i) => (
        <HistoryLine
          key={key}
          low={0}
          high={100}
          amount={100 * s[key]}
          curve={paths[mode][i]}
          color={color}
          label={label}
          start={0}
          unit="%"
          at={clock.current}
        />
      ))}
    </section>
  );
}
export function RemodelNow({ clock, mode }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const s = boneAt(clock.current, mode);
  return (
    <div className="thyroidNow" role="group" aria-label="Share of one hollow">
      {series.map(([key, label, color]) => (
        <span key={key} style={{ color }}>
          {label} <b>{Math.round(100 * s[key])}%</b>
        </span>
      ))}
    </div>
  );
}
