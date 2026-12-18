import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { thyroidAt, type ThyroidCase } from "../simulation/thyroid";
const lines = [
  ["tsh", "TSH signal", "#c1b1ff", 0.72, 3.05],
  ["output", "T4 release", "#ffbd72", 0.47, 1.58],
  ["hormone", "Free T4", "#70e1d5", 0.68, 1.12],
] as const;
function paths(mode: ThyroidCase) {
  return lines.map(([key, , , lo, hi]) =>
    Array.from({ length: 225 }, (_, i) => {
      const v = thyroidAt(i / 224, mode)[key];
      return (i ? "L" : "M") + i + " " + (32 - ((v - lo) / (hi - lo)) * 29).toFixed(2);
    }).join(" "),
  );
}
const plots = { steady: paths("steady"), reduced: paths("reduced") };
export function ThyroidTrace({ clock, mode }: { clock: SceneClock; mode: ThyroidCase }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const cur = thyroidAt(clock.current, mode);
  return (
    <section className="thyroidTrace" aria-label="Thyroid hormone feedback">
      <div>
        <small>Relative to start</small>
        <small>Day {Math.floor(cur.day)} / 56</small>
      </div>
      {lines.map(([key, label, color, lo, hi], i) => (
        <HistoryLine
          key={key}
          label={label}
          color={color}
          curve={plots[mode][i]}
          low={lo}
          high={hi}
          start={1}
          amount={cur[key]}
          unit="×"
          at={clock.current}
        />
      ))}
    </section>
  );
}

export function HistoryLine({
  label,
  color,
  curve,
  low,
  high,
  start,
  amount,
  unit,
  at,
}: {
  label: string;
  color: string;
  curve: string;
  low: number;
  high: number;
  start: number;
  amount: number;
  unit: string;
  at: number;
}) {
  const y = (n: number) => 32 - ((n - low) * 29) / (high - low);
  return (
    <div style={{ color }}>
      <span>{label}</span>
      <svg viewBox="0 0 224 36" preserveAspectRatio="none" aria-hidden="true">
        <path stroke="#67778b" strokeDasharray="5 6" d={"M0 " + y(start) + "h224"} />
        <path stroke={color} strokeWidth={2.3} fill="none" d={curve} />
        <line x1={224 * at} x2={224 * at} y1={1} y2={34} stroke="white" />
        <ellipse cx={224 * at} cy={y(amount)} fill={color} rx={6} ry={4.5} />
      </svg>
      <b>
        {amount.toFixed(2)}
        {unit}
      </b>
    </div>
  );
}
export function ThyroidNow({ time, mode }: { time: number; mode: ThyroidCase }) {
  const now = thyroidAt(time, mode);
  return (
    <div className="thyroidNow" role="group" aria-label="Relative to start">
      {lines.map(([id, label, color]) => (
        <span key={id} style={{ color }}>
          {id === "tsh" ? "TSH" : label} <b>{now[id].toFixed(2)}×</b>
        </span>
      ))}
    </div>
  );
}
