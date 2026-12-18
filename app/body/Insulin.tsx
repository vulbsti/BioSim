import { ArrowUpRight } from "lucide-react";
import { windows } from "./mealWindows";
import type { Region } from "./organs";
import { display, type Frame, type Metric } from "./model";
export type WatchInsulin = {
  active: boolean;
  switch: (show: boolean) => void;
  open: (organ: "pancreas" | "muscle") => void;
};
export function changeAgainstUsual(value: number, base: number) {
  if (Math.abs(value - base) < 0.005) return "Same as usual";
  if (base < 0.005) return value > base ? "Above usual" : "Below usual";
  const delta = Math.abs(100 * (value / base - 1));
  return (value > base ? "↑ " : "↓ ") + (delta < 1 ? "<1" : Math.round(delta)) + "% vs usual";
}
export function InsulinWindows({
  frame,
  reference,
  preview,
  inspect,
  watch,
}: {
  frame: Frame;
  reference?: Frame;
  preview: Region | null;
  inspect: (r: Region) => void;
  watch: WatchInsulin;
}) {
  return (
    <>
      {windows.map(({ key, name }, i) => (
        <div
          key={key}
          data-loupe={key}
          className={"liveTissue " + (preview === key ? "focused" : preview ? "muted" : "")}
        >
          <i />
          <button
            className="glass"
            aria-label={"Select " + name.toLowerCase()}
            aria-pressed={preview === key}
            onClick={() => inspect(key)}
          />
          <button
            className="insideGlass"
            aria-label={i ? "Enter muscle storage" : "Enter pancreatic islet"}
            onClick={() => watch.open(key)}
          >
            <span>
              {name}
              <ArrowUpRight size={13} />
            </span>
            <b>{i ? display(frame, "mealMuscle") + " g stored" : display(frame, "release") + "× release"}</b>
            {reference && (
              <small>
                {i
                  ? changeAgainstUsual(frame.mealMuscle, reference.mealMuscle)
                  : changeAgainstUsual(frame.release, reference.release)}
              </small>
            )}
          </button>
        </div>
      ))}
    </>
  );
}
export function InsulinControls({
  s,
  frame,
  trace,
  metric,
}: {
  s?: { half: boolean; change: (half: boolean) => void; pending: boolean };
  frame: Frame;
  metric: Metric;
  trace: (m: Metric) => void;
}) {
  return (
    <div className="liveReadings">
      {s && (
        <div className="responseChoice" role="group" aria-label="Insulin sensitivity" aria-busy={s.pending}>
          {[false, true].map((half) => (
            <button
              key={String(half)}
              disabled={s.pending}
              aria-pressed={s.half === half}
              onClick={() => half !== s.half && s.change(half)}
            >
              {half ? "Half sensitivity" : "Usual"}
            </button>
          ))}
        </div>
      )}
      <div className="comparisonChain" role="group" aria-label="Follow insulin">
        {(
          [
            ["portalInsulin", "Portal vein"],
            ["insulin", "In arteries"],
            ["action", "Effect"],
            ["mealMuscle", "In muscle"],
          ] as const
        ).map(([key, label], j) => (
          <button
            key={key}
            aria-label={
              [
                "Trace portal insulin",
                "Trace arterial insulin",
                "Trace insulin action",
                "Trace muscle storage",
              ][j]
            }
            onClick={() => trace(key)}
            aria-pressed={metric === key}
            title={
              j < 2
                ? "Relative to resting arterial insulin"
                : j === 2
                  ? "Relative to baseline action"
                  : "This meal stored in all skeletal muscles"
            }
          >
            <span>{label}</span>
            <b>
              {display(frame, key)}
              {j < 3 ? "×" : " g"}
            </b>
          </button>
        ))}
      </div>
    </div>
  );
}
