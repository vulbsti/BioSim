import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { calciumAt, type CalciumMode } from "../simulation/mineral";
import { HistoryLine } from "./ThyroidTrace";
const lines = [
  ["calcium", "Ionized Ca", "Ca", "#a3dffc", 1.105, 1.265, " mmol/L"],
  ["release", "Release", "Release", "#f9b96d", 0.79, 3, "×"],
  ["pth", "Blood PTH", "PTH", "#d19cee", 0.79, 3, "×"],
  ["escape", "Kidney loss", "Loss", "#7be4cf", 0.76, 2.14, "%"],
] as const;
function paths(mode: CalciumMode) {
  return lines.map(([key, , , , lo, hi]) =>
    Array.from({ length: 225 }, (_, i) => {
      const v = calciumAt(i / 224, mode)[key];
      return (i ? "L" : "M") + i + " " + (32 - ((v - lo) * 29) / (hi - lo)).toFixed(2);
    }).join(" "),
  );
}
const curves = { fixed: paths("fixed"), responsive: paths("responsive") };
export function CalciumTrace({ clock, mode }: { clock: SceneClock; mode: CalciumMode }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const frame = calciumAt(clock.current, mode);
  return (
    <section className="thyroidTrace calciumTrace" aria-label="Calcium and PTH">
      <div>
        <small>Hormones relative to start</small>
        <small>{Math.floor(frame.minute)} / 60 min</small>
      </div>
      {lines.map(([key, label, , color, lo, hi, unit], i) => (
        <HistoryLine
          key={key}
          label={label}
          color={color}
          curve={curves[mode][i]}
          low={lo}
          high={hi}
          start={calciumAt(0, mode)[key]}
          amount={frame[key]}
          unit={unit}
          at={clock.current}
        />
      ))}
    </section>
  );
}
export function CalciumNow({ time, mode }: { time: number; mode: CalciumMode }) {
  const frame = calciumAt(time, mode);
  return (
    <div className="thyroidNow calciumNow" role="group" aria-label="Calcium and PTH">
      {lines.map(([key, , short, color, , , unit]) => (
        <span key={key} style={{ color }}>
          {short}{" "}
          <b>
            {frame[key].toFixed(2)}
            {unit}
          </b>
        </span>
      ))}
    </div>
  );
}
