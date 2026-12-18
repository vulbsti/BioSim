import { ArrowUpRight } from "lucide-react";
import { windows, waterWindows } from "./mealWindows";
import type { Region } from "./organs";
import { display, type Frame, type Metric } from "./model";
export type WatchResponse = {
  active: boolean;
  signal: "insulin" | "adh";
  switch: (show: boolean) => void;
  open: (organ: "pancreas" | "muscle" | "pituitary" | "kidneys" | "bladder") => void;
};
export function changeAgainstUsual(value: number, base: number) {
  if (Math.abs(value - base) < 0.005) return "Same as usual";
  if (base < 0.005) return value > base ? "Above usual" : "Below usual";
  const delta = Math.abs(100 * (value / base - 1));
  return (value > base ? "↑ " : "↓ ") + (delta < 1 ? "<1" : Math.round(delta)) + "% vs usual";
}
export function ResponseWindows({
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
  watch: WatchResponse;
}) {
  const water = watch.signal === "adh";
  const items = water ? waterWindows : windows;
  return (
    <>
      {items.map(({ key, name }, i) => (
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
            aria-label={
              water
                ? i
                  ? "Enter collecting duct"
                  : "Enter pituitary"
                : i
                  ? "Enter muscle storage"
                  : "Enter pancreatic islet"
            }
            onClick={() => watch.open(key)}
          >
            <span>
              {name}
              <ArrowUpRight size={13} />
            </span>
            <b>
              {water
                ? i
                  ? display(frame, "urine") + " mL/min"
                  : display(frame, "adhRelease") + "× release"
                : i
                  ? display(frame, "mealMuscle") + " g stored"
                  : display(frame, "release") + "× release"}
            </b>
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
export const waterTrace = [
  ["adhRelease", "Release", "×", "ADH released into blood relative to baseline"],
  ["adh", "In arteries", "×", "ADH in arterial blood relative to baseline"],
  ["urine", "Urine", " mL/min", "From both kidneys"],
  ["bladder", "Bladder", " mL", "From all sources"],
] as const;

export function WaterControls({
  frame,
  metric,
  trace,
  open,
}: {
  frame: Frame;
  metric: Metric;
  trace: (m: Metric) => void;
  open: () => void;
}) {
  return (
    <div className="liveReadings">
      <button className="inspectBladder" onClick={open}>
        Open bladder <ArrowUpRight size={13} />
      </button>
      <div className="comparisonChain" role="group" aria-label="Follow water regulation">
        {waterTrace.map(([key, label, unit, title]) => (
          <button
            key={key}
            aria-label={"Trace " + label.toLowerCase()}
            aria-pressed={metric === key}
            onClick={() => trace(key)}
            title={title}
          >
            <span>{label}</span>
            <b>
              {display(frame, key)}
              {unit}
            </b>
          </button>
        ))}
      </div>
    </div>
  );
}
export function regulationNote(f: Frame, metric: Metric) {
  if (metric === "bladder")
    return "Gold shows urine reaching the bladder from both kidneys. The amount held depends on earlier flow and any emptying. Absorbed water mixes with water already in the body.";
  if (f.adhRelease < f.adh - 0.12 && f.adhRelease < 1)
    return "Release has slowed in the pituitary. ADH already in blood still tells the kidney to save water. Scrub forward to see the gold urine stream widen as ADH clears.";
  if (f.adhRelease > f.adh + 0.12 && f.adhRelease > 1)
    return "ADH release is further above baseline than the level in blood. Watch the blue channels move to the surface of the duct as the signal reaches the kidneys.";
  if (f.adh < 0.62)
    return "Less ADH circulates in the arteries. Fewer channels return water through the duct wall, so more flows on as urine. Follow the gold ureters to the bladder.";
  if (f.adh > 1.18)
    return "More ADH in blood helps the kidneys hold on to water. Look for blue channels across the duct wall, then check how slowly the bladder fills.";
  return "The pituitary releases ADH into blood. The kidneys respond by saving water. Compare the green endings on the left with the blue water channels on the right as time passes.";
}
