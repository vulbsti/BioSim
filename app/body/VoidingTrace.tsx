import { boreAt } from "./urethra";
import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { voidAt, type OutletMode } from "../simulation/voiding";
import { HistoryLine } from "./ThyroidTrace";

type Props = { clock: SceneClock; mode: OutletMode; volume: number };
const readings = [
  ["flow", "Flow", "#70dcc9", "mL/s"],
  ["remaining", "Inside", "#f7c269", "mL"],
  ["passed", "Out", "#f9a582", "mL"],
] as const;
export function OutTrace({ clock, mode, volume }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const now = voidAt(volume, clock.current, mode);
  return (
    <section className="thyroidTrace outletReadings" aria-label="Emptying balance">
      <div>
        <small>Start {volume.toFixed(1)} mL</small>
        <small>{now.seconds.toFixed(1)} s</small>
      </div>
      {readings.map(([key, label, color, unit]) => {
        const top = key === "flow" ? 25 : Math.max(volume, 1);
        const curve = Array.from(
          { length: 65 },
          (_, j) =>
            (j ? "L" : "M") +
            3.5 * j +
            " " +
            (32 - (29 * voidAt(volume, j / 64, mode)[key]) / top).toFixed(2),
        ).join(" ");
        return (
          <HistoryLine
            key={key}
            label={label}
            color={color}
            amount={now[key]}
            start={0}
            low={0}
            high={top}
            unit={" " + unit}
            curve={curve}
            at={clock.current}
          />
        );
      })}
      <div>
        <small>Squeeze {Math.round(100 * now.squeeze)}%</small>
        <small>Peak area {Math.round(100 * now.area)}%</small>
      </div>
    </section>
  );
}
export function OutNow({ clock, mode, volume }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const now = voidAt(volume, clock.current, mode);
  return (
    <div className="thyroidNow" role="group" aria-label="Emptying balance">
      {readings.map(([key, label, color, unit]) => (
        <span key={key} style={{ color }}>
          {label}{" "}
          <b>
            {now[key].toFixed(1)} {unit}
          </b>
        </span>
      ))}
    </div>
  );
}
// The same relative radii as the large sagittal section. These small
// cross-sections retain a common scale during a comparison.
export function OutletKey({ clock, mode, volume, site }: Props & { site: string }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const point = voidAt(volume, clock.current, mode);
  if (site === "wall")
    return (
      <svg width="21" height="20" viewBox="-11 -10 22 20" aria-hidden="true">
        {[-1, 0, 1].map((i) => (
          <path
            key={i}
            stroke="#f5977c"
            strokeWidth={1.35 + point.squeeze * 1.47}
            strokeLinecap="round"
            d={
              "M" +
              (-8 + point.squeeze * 2) +
              " " +
              (i * 5 + 1) +
              "q" +
              (8 - point.squeeze * 2) +
              " " +
              -4 * point.squeeze +
              " " +
              (16 - point.squeeze * 4) +
              " 0"
            }
          />
        ))}
      </svg>
    );
  const u = site === "prostate" ? 0.247 : 0.563;
  const radius = boreAt(point, u) * 3.31;
  return (
    <svg width="21" height="20" viewBox="-10.5 -10 21 20" aria-hidden="true">
      <circle r="9.45" fill={site === "prostate" ? "#dc936a" : "#c45245"} />
      <circle r="7.24" fill="none" stroke="#824238" strokeDasharray="1.5 1.3" />
      <circle r={radius} fill={point.flow ? "#ffca61" : "#392833"} stroke="#792d28" strokeWidth=".77" />
    </svg>
  );
}
