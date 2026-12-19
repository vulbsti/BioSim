import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { HistoryLine } from "./ThyroidTrace";
import { ovarianAt } from "../simulation/ovarian";
const series = [
  ["lh", "LH", "#cdb8ff"],
  ["estrogen", "Estradiol", "#fc9687"],
  ["progesterone", "Progesterone", "#f4cb77"],
] as const;
const plots = [false, true].map((held) =>
  series.map(([key]) =>
    Array.from(
      { length: 225 },
      (_, i) => (i ? "L" : "M") + i + " " + (32 - 29 * ovarianAt(i / 224, held)[key]).toFixed(2),
    ).join(" "),
  ),
);
type Props = { clock: SceneClock; held: boolean };
export function CycleTrace({ clock, held }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const day = ovarianAt(clock.current, held);
  return (
    <section className="thyroidTrace" aria-label="Relative hormone signals">
      <div>
        <small>Relative signals · 0 to 1</small>
        <small>Day {Math.round(day.day)}</small>
      </div>
      {series.map(([key, label, color], i) => (
        <HistoryLine
          key={key}
          label={label}
          color={color}
          amount={day[key]}
          start={0}
          low={0}
          high={1}
          unit=""
          curve={plots[+held][i]}
          at={clock.current}
        />
      ))}
    </section>
  );
}
export function CycleNow({ clock, held }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const day = ovarianAt(clock.current, held);
  return (
    <div className="thyroidNow" role="group" aria-label="Relative hormone signals">
      {series.map(([key, label, color]) => (
        <span key={key} style={{ color }}>
          {label} <b>{day[key].toFixed(2)}</b>
        </span>
      ))}
    </div>
  );
}
