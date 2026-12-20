import { ArrowUpRight } from "lucide-react";
import { display, type Frame, type Metric } from "./model";
import type { WatchResponse } from "./Insulin";

export function TissueComparison({
  reference,
  frame,
  watch,
  metric,
  trace,
  children,
}: {
  reference: Frame;
  frame: Frame;
  watch: WatchResponse;
  metric: Metric;
  trace: (m: Metric) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="tissueComparison" role="group" aria-label="Same meal at two insulin sensitivities">
      {[reference, frame].map((f, i) => {
        const half = i === 1;
        const name = half ? "Half sensitivity" : "Usual";
        return (
          <div className="tissueTrial" key={name}>
            <div className="trialLabel">
              <b>{name}</b>
              <button
                onClick={() => trace("insulin")}
                aria-pressed={metric === "insulin"}
                aria-label={name + " insulin in blood"}
              >
                Insulin <strong>{display(f, "insulin")}×</strong>
              </button>
              <span aria-hidden="true">→</span>
              <button
                onClick={() => trace("action")}
                aria-pressed={metric === "action"}
                aria-label={name + " insulin action"}
              >
                Effect <strong>{display(f, "action")}×</strong>
              </button>
            </div>
            <div className="tissuePair">
              {(["islet", metric === "action" ? "uptake" : "reserve"] as const).map((kind) => {
                const islet = kind === "islet";
                return (
                  <button
                    key={kind}
                    data-half={half}
                    data-tissue-slot={kind}
                    aria-label={
                      "Enter " +
                      name.toLowerCase() +
                      (islet ? " pancreatic islet" : kind === "uptake" ? " muscle uptake" : " muscle storage")
                    }
                    onClick={() => watch.open(islet ? "pancreas" : "muscle", half, kind === "uptake")}
                  >
                    <span>
                      {islet ? "Pancreas" : kind === "uptake" ? "Membrane" : "Muscle"}{" "}
                      <ArrowUpRight size={12} />
                    </span>
                    <strong>
                      {islet
                        ? display(f, "release") + "× release"
                        : kind === "uptake"
                          ? display(f, "action") + "× response"
                          : display(f, "mealMuscle") + " g stored"}
                    </strong>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {children}
    </div>
  );
}
export function CompareParts({ metric, trace }: { metric: Metric; trace: (m: Metric) => void }) {
  return (
    <div className="trialParts" role="group" aria-label="Highlight in both samples">
      {(
        [
          ["release", "Release"],
          ["action", "Carriers"],
          ["mealMuscle", "New stores"],
        ] as const
      ).map(([key, title]) => (
        <button
          key={key}
          aria-pressed={metric === key}
          onClick={() => trace(metric === key ? "glucose" : key)}
        >
          {title}
        </button>
      ))}
    </div>
  );
}
