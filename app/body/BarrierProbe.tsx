import { useSyncExternalStore } from "react";
import { barrierAt, bufferReading } from "../simulation/gastricBarrier";
import type { SceneClock } from "./SceneReplay";
export function BarrierProbe({
  clock,
  depth,
  low,
  at,
  label = "Probe",
}: {
  clock: SceneClock;
  depth: number;
  low: boolean;
  label?: string;
  at?: number;
}) {
  const value = useSyncExternalStore(clock.watch, () =>
    bufferReading(barrierAt(at ?? clock.current, low), depth / 100),
  );
  return (
    <span
      className="bufferReadout"
      style={{ color: value === "Buffered" ? "#88e5ce" : value === "Acid present" ? "#ffc365" : "#f8ede2" }}
      data-reading={value}
    >
      {label} · {value}
    </span>
  );
}
