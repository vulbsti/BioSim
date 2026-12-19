import { LocalRecord } from "./DuplexTrace";
import type { ValveView } from "../simulation/duplex";
import { bloodSaturation, type BloodSample } from "./bloodStudy";
import { useRef } from "react";
import { ArrowRight, SlidersHorizontal, X } from "lucide-react";
import { samples, sampleId, choices, describeInput, type SampleId } from "../simulation/prepared";
import { experiments, type Series, type Trial, type Frame } from "./model";

// Keep the example value, role and limitation together, including when
// an input supplies context only and has no effect on the simulation.
export function Inputs({
  duplex,
  series,
  change,
  pause,
}: {
  duplex?: ValveView;
  series: Series;
  change: (next: Trial) => void;
  pause: () => void;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const { id, dose, trial, recipe } = series,
    options = choices(id);
  const selected = sampleId(trial),
    exp = experiments[id];
  function apply(value: Trial) {
    change(value);
    panel.current?.close();
  }
  const baseline =
    id === "run"
      ? "The reference uses 15 g/dL hemoglobin. Exercise lasts 20 minutes."
      : id === "drink"
        ? "The reference filter starts at 120 mL/min across both kidneys."
        : id === "meal"
          ? "The reference uses usual insulin sensitivity and a fixed pH of 2."
          : "The reference assumes 75% of sweat evaporates.";
  const detail =
    trial === "walk"
      ? "A walk begins 20 minutes after eating and ends at 40 minutes."
      : trial === "protease"
        ? "Intestinal proteases are set to half their usual effective activity. The stomach still supplies its own enzyme."
        : trial === "lipase"
          ? "This example halves the activity of lipase in the intestine. The reference uses full activity."
          : trial === "acidity"
            ? "Stomach pH is held at 4 for this run and 2 in the comparison."
            : trial === "runoff"
              ? "Only 25% evaporates in this run."
              : typeof trial === "number"
                ? "The comparison uses " + trial + " " + exp.unit + " instead."
                : null;
  return (
    <>
      <button
        type="button"
        aria-label="Body inputs"
        className="inputButton"
        data-sample={!!selected}
        onClick={() => {
          pause();
          panel.current?.showModal();
          panel.current?.scrollTo(0, 0);
        }}
      >
        <SlidersHorizontal size={17} />
        <span>Inputs</span>
        {selected && <i />}
      </button>
      <dialog className="inputsPanel" aria-label="Body inputs" ref={panel}>
        <article>
          <div className="heading">
            <small>Fictional body · {exp.name}</small>
            <button type="button" aria-label="Close inputs" onClick={() => panel.current?.close()}>
              <X size={18} />
            </button>
          </div>
          <h2>What shapes this run?</h2>
          {duplex && <LocalRecord mode={duplex} />}
          <p>
            <b>
              {exp.control} · {dose} {exp.unit}
              {recipe === "mixed" ? " + 24 g protein and 18 g fat" : ""}
            </b>
            . {baseline} {detail}
          </p>
          {options.length > 0 ? (
            <p>
              {id === "run" ? "Try a blood result alone or add a scan. " : "Choose a baseline example. "}
              This replaces the comparison at the same dose and time.
            </p>
          ) : (
            <p>
              The fraction of sweat evaporated changes how much heat leaves the skin. Air humidity is unknown.
            </p>
          )}
          {options.map((key: SampleId) => {
            const sample = samples[key];
            return (
              <section key={key} data-active={selected === key}>
                <div className="heading">
                  <h3>{sample.title}</h3>
                  {selected === key && <small>In use</small>}
                </div>
                <dl>
                  {sample.rows.map((row) => {
                    const item = describeInput(row);
                    return (
                      <div key={row.key}>
                        <dt>
                          {item.label}
                          <small>
                            {item.scope} · {item.role}
                          </small>
                        </dt>
                        <dd>{item.value === null ? "Unknown" : item.value + " " + item.unit}</dd>
                      </div>
                    );
                  })}
                </dl>
                <p>{sample.detail}</p>
                <div className="inputActions">
                  <a href={sample.url} target="_blank" rel="noreferrer">
                    {sample.link} ↗
                  </a>
                  <button onClick={() => apply(key === selected ? null : key)}>
                    {key === selected ? "Remove example" : sample.label} <ArrowRight size={14} />
                  </button>
                </div>
              </section>
            );
          })}
          {id === "heat" && (
            <button className="inputAction" onClick={() => apply(trial === "runoff" ? null : "runoff")}>
              {trial === "runoff" ? "Use 75% evaporation" : "Try 25% evaporation"}
            </button>
          )}
          <p className="inputLimit">
            All inputs are synthetic. Baseline values apply at time zero, with no uncertainty range supplied.
            The curves and motion are model outputs or illustrations. No personal records are loaded.
          </p>
        </article>
      </dialog>
    </>
  );
}
export function BloodScale({
  current,
  other,
  sample,
}: {
  current: Frame;
  other: Frame;
  sample?: BloodSample;
}) {
  const maximum = Math.max(current.capacity, other.capacity);
  return (
    <div className="bindingKey">
      <small>Binding capacity · filled %</small>
      {[current, other].map((f, j) => (
        <div key={j}>
          <span>{f.hemoglobin.toFixed(1)} g/dL</span>
          <i
            style={{ width: (100 * f.capacity) / maximum + "%" }}
            title={f.capacity.toFixed(0) + " mL/L capacity"}
          >
            <i style={{ width: bloodSaturation(f, sample) + "%" }} />
          </i>
          <b>{bloodSaturation(f, sample).toFixed(1)}%</b>
        </div>
      ))}
    </div>
  );
}
