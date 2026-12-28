import { ArrowUpRight, ListFilter, X } from "lucide-react";
import { pairedRing, pairedStudy, type TissueMatch } from "./pairedMeal";
import { glucoseSamples, sampleAtSite, recruitment } from "./recruitment";
import { muscleLayers } from "./uptakeStudy";
import { betaNames } from "./isletSites";
import { display, type Frame, type Metric } from "./model";
import type { WatchResponse, SensitivityChoice } from "./Insulin";

export function TissueComparison({
  site,
  reference,
  frame,
  watch,
  metric,
  trace,
  match,
  inspect,
  select,
  clear,
  children,
}: {
  site?: string;
  reference: Frame;
  frame: Frame;
  watch: WatchResponse;
  metric: Metric;
  trace: (m: Metric) => void;
  children?: React.ReactNode;
  match?: TissueMatch;
  inspect: (slot: HTMLElement, x: number, y: number) => void;
  select: (key: string) => void;
  clear: () => void;
}) {
  const probe =
    metric === "action" && !site && (!match || (match.kind === "uptake" && sampleAtSite(match.id)))
      ? pairedRing(reference, frame, match)
      : undefined;
  return (
    <div
      className={"tissueComparison" + (site ? " oneCrossing" : "")}
      role="group"
      aria-label="Same meal at two insulin sensitivities"
    >
      <div className="trialGrid">
        {[reference, frame].map((f, i) => {
          const half = i === 1;
          const ring = match?.kind === "uptake" ? sampleAtSite(match.id) : undefined;
          const response = recruitment(f, 1);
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
                  if (site && islet) return null;
                  return (
                    <div
                      key={kind}
                      data-half={half}
                      data-tissue-slot={kind}
                      data-site={kind === "uptake" && site ? site : undefined}
                      data-focused={match?.kind === kind}
                      onClick={(e) => {
                        if (e.target === e.currentTarget) inspect(e.currentTarget, e.clientX, e.clientY);
                      }}
                    >
                      {kind === "uptake" && probe && (
                        <button
                          type="button"
                          data-pair-probe={probe.id}
                          className="pairProbe"
                          hidden
                          aria-label={
                            "Select " + probe.name.toLowerCase() + " in " + name.toLowerCase() + " muscle"
                          }
                          aria-pressed={probe.id === match?.id}
                          onClick={() => select("uptake." + probe.id)}
                        >
                          <span />
                        </button>
                      )}
                      {match?.kind === kind && (
                        <button
                          className="matchName"
                          onClick={clear}
                          aria-label={"Clear " + match.title.toLowerCase() + " in both samples"}
                        >
                          <span>{match.title.replace(/^Beta cell /, "Cell ")}</span>
                          <X size={12} />
                        </button>
                      )}
                      <button
                        className="enterTissue"
                        aria-label={
                          "Enter " +
                          name.toLowerCase() +
                          (islet
                            ? " pancreatic islet"
                            : kind === "uptake"
                              ? " muscle uptake"
                              : " muscle storage")
                        }
                        onClick={() => watch.open(islet ? "pancreas" : "muscle", half, kind === "uptake")}
                      >
                        <span>
                          {islet ? "Pancreas" : kind === "uptake" ? "Membrane" : "Muscle"}{" "}
                          <ArrowUpRight size={12} />
                        </span>
                      </button>
                      <strong
                        key={kind === "uptake" ? site : kind}
                        title={
                          kind === "uptake" && !site && !ring
                            ? "The extra purple carriers in this example. The count illustrates the response above rest."
                            : undefined
                        }
                      >
                        {islet
                          ? display(f, "release") + "× release"
                          : kind === "uptake"
                            ? site
                              ? ""
                              : ring
                                ? !response.sugar
                                  ? "No sample"
                                  : ring.index < response.recruited
                                    ? "Carrier arrives"
                                    : "Stays outside"
                                : response.active
                                  ? response.recruited +
                                    (response.recruited === 1 ? " extra carrier" : " extra carriers")
                                  : "At rest"
                            : display(f, "mealMuscle") + " g stored"}
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {children}
    </div>
  );
}
export function CompareParts({
  metric,
  trace,
  choice,
}: {
  metric: Metric;
  trace: (m: Metric) => void;
  choice: SensitivityChoice;
}) {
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
      <label className="matchMenu" title="Match a structure in both samples">
        <ListFilter size={16} />
        <select
          aria-label="Match a structure in both samples"
          value={choice.match?.key ?? ""}
          onChange={(e) => {
            const key = e.currentTarget.value;
            // An explicit address in a magnified comparison changes
            // both viewports together. Ordinary picks still stay in place.
            if (choice.site && key.startsWith("uptake.ring-")) choice.magnify?.(key.slice("uptake.".length));
            else choice.inspectTissue?.(key);
          }}
        >
          <option value="">All structures</option>
          {(["islet", metric === "action" ? "uptake" : "reserve"] as const).map((kind) => (
            <optgroup
              key={kind}
              label={kind === "islet" ? "Pancreas" : kind === "reserve" ? "Muscle" : "Membrane"}
            >
              {pairedStudy(kind).sites.map((site) => (
                <option key={site.id} value={kind + "." + site.id}>
                  {site.name}
                </option>
              ))}
            </optgroup>
          ))}
          {metric === "action" && (
            <>
              <optgroup label="Muscle cell environment">
                {muscleLayers.map((s) => (
                  <option value={"uptake." + s.id} key={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Follow one ring">
                {glucoseSamples.map((s) => (
                  <option value={"uptake." + s.id} key={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
            </>
          )}
          <optgroup label="Individual beta cells">
            {betaNames.map((id, i) => (
              <option key={id} value={"islet." + id}>
                Beta cell {i + 1}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
    </div>
  );
}
