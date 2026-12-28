import { ChevronLeft, ArrowRight } from "lucide-react";
import { display, type Frame, type Metric } from "./model";
import { waterState } from "./water";

// Three positions in the same replay. The first opens beside the cup,
// the second is on a descending limb, and the last is at the exit.
export const waterSteps = [
  { metric: "gfr", label: "Filtered", at: 0 },
  { metric: "reclaimed", label: "Back to blood", at: 0.38, color: "#67dcff" },
  { metric: "urine", label: "Urine", at: 0.99, color: "#ffd07b" },
] as const;
export type WaterRate = (typeof waterSteps)[number]["metric"];
export function waterRate(metric?: Metric | null): metric is WaterRate {
  return waterSteps.some((s) => s.metric === metric);
}
export const capacityChoice = {
  what: "Filtration capacity",
  left: "Usual",
  right: "70%",
  changed: true,
  hint: "The same drink with a lower filtration capacity.",
};

export function WaterSplit({
  f,
  reference,
  lower,
  busy,
  metric,
  observe,
  change,
  intake,
}: {
  f: Frame;
  reference: Frame;
  lower: boolean;
  busy: boolean;
  metric: Metric | null;
  observe: (rate: WaterRate, phase: number) => void;
  change: (low: boolean) => void;
  intake: () => void;
}) {
  const state = waterState(f);
  // Both kidneys together, on one scale. Empty track is the difference
  // from the larger filtered flow at this instant.
  const full = Math.max(f.gfr, reference.gfr);
  const ratio = (value: number) => (full > 0 ? (100 * value) / full : 0);
  return (
    <div className="balance waterSplit">
      <div className="sum">
        <button type="button" className="seeIntake" onClick={intake} aria-label="Back to this drink">
          <ChevronLeft size={14} />
          Drink
        </button>
        <b>Both kidneys · mL/min</b>
        <div role="group" aria-label="Filter capacity">
          {[false, true].map((low) => (
            <button
              key={String(low)}
              type="button"
              disabled={busy}
              aria-pressed={lower === low}
              onClick={() => {
                if (low !== lower) change(low);
              }}
              aria-label={low ? "70% filtration" : "Usual filtration"}
            >
              {low ? "70%" : "Usual"}
            </button>
          ))}
        </div>
      </div>
      <div
        className="stack"
        role="img"
        aria-label={Math.round(100 * state.fraction) + "% of filtered water returns to blood"}
      >
        {waterSteps.slice(1).map((s) => (
          <i
            key={s.metric}
            style={{ width: ratio(f[s.metric]) + "%", backgroundColor: "color" in s ? s.color : undefined }}
          />
        ))}
      </div>
      <div className="shares" role="group" aria-label="Water through both kidneys per minute">
        {waterSteps.map((s) => (
          <button
            key={s.metric}
            type="button"
            aria-pressed={metric === s.metric}
            aria-label={"Follow · " + s.label}
            onClick={() => observe(s.metric, s.at)}
          >
            <span>
              {"color" in s && <i style={{ backgroundColor: s.color }} />}
              {s.label}
            </span>
            <b>{f[s.metric].toFixed(s.metric === "gfr" ? 1 : 2)}</b>
            {s.metric === "gfr" && <ArrowRight size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}
// These two sites keep updating while the visitor swaps the measurement on
// the plot. Compare rounded readings to avoid claiming an invisible gap.
export function UrineCharts({
  frame,
  reference,
  metric,
  choose,
}: {
  frame: Frame;
  reference: Frame;
  metric: "urine" | "bladder";
  choose: (k: "urine" | "bladder") => void;
}) {
  return (
    <div className="urineCharts" role="group" aria-label="Chart 70% capacity against usual">
      {(["urine", "bladder"] as const).map((k) => {
        const rate = k === "urine";
        const value = display(frame, k),
          usual = display(reference, k);
        const diff = Number(value) - Number(usual);
        const noun = rate ? "made" : "held";
        const amount = (diff > 0 ? "More " : diff < 0 ? "Less " : "Same ") + noun;
        const unit = rate ? " mL/min" : " mL";
        return (
          <button
            key={k}
            type="button"
            aria-pressed={k === metric}
            aria-label={rate ? "Chart urine per minute" : "Chart urine in the bladder"}
            title={"Urine " + noun + " · At 70% capacity " + value + unit + " · Usual " + usual + unit}
            onClick={() => choose(k)}
          >
            {amount}
            <strong>
              {value}
              {unit}
            </strong>
          </button>
        );
      })}
    </div>
  );
}
