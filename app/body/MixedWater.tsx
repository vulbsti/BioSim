import { useRef } from "react";
import { ArrowLeft, ArrowRight, ChevronRight, Info, X, Play, Pause } from "lucide-react";
import { waterDirection } from "./water";
import type { Frame, Metric, Series } from "./model";
import type { Study } from "./depth";

function change(n: number) {
  const m = Math.round(Math.abs(n));
  return (m ? (n > 0 ? "+" : "−") : "") + m + " mL";
}

function Shift({
  rate,
  blood = false,
  d,
  pick,
}: {
  rate: number;
  blood?: boolean;
  d: Study;
  pick: (part: string) => void;
}) {
  const Into = rate > 0 ? ArrowRight : ArrowLeft;
  const value = Math.abs(rate) < 0.05 && rate !== 0 ? "<0.1" : Math.abs(rate).toFixed(1);
  const description = waterDirection(rate, blood);
  const key = blood ? "plasma-shift" : "cell-shift";
  return (
    <button
      type="button"
      className="waterShift"
      aria-label={(blood ? "Blood exchange" : "Cell exchange") + " · " + description}
      aria-pressed={d.target === key}
      title={description}
      data-flow={Math.sign(rate)}
      onClick={() => pick(key)}
    >
      {rate ? <Into size={20} aria-hidden /> : <b>·</b>}
      {value}
    </button>
  );
}
export function WaterSpaces({
  frame: f,
  d,
  pick,
  moving,
  toggle,
}: {
  frame: Frame;
  d: Study;
  pick: (part: string) => void;
  moving: boolean;
  toggle: () => void;
}) {
  function space(id: string, value: number) {
    const s = d.sites.find((x) => x.id === id)!;
    return (
      <button type="button" aria-label={s.name} aria-pressed={d.target === id} onClick={() => pick(id)}>
        <span>{s.name}</span>
        <b>{change(value)}</b>
      </button>
    );
  }
  return (
    <div className="waterSpaces" role="group" aria-label="Whole body water changes since the start">
      {space("vessel", f.plasmaGain)}
      <Shift rate={f.tissueShift} blood d={d} pick={pick} />
      {space("tissue", f.betweenGain)}
      <Shift rate={f.cellShift} d={d} pick={pick} />
      {space("interior", f.cellGain)}
      <small>
        <button
          type="button"
          className="waterPlay"
          aria-label={moving ? "Pause water exchange" : "Play water exchange"}
          onClick={toggle}
        >
          {moving ? <Pause size={12} /> : <Play size={12} />}
          {moving ? "Pause flow" : "Play flow"}
        </button>
        <span>
          {d.target === "plasma-shift" || d.target === "cell-shift"
            ? waterDirection(
                d.target === "plasma-shift" ? f.tissueShift : f.cellShift,
                d.target === "plasma-shift",
              )
            : "mL since start · net flow in mL/min"}
        </span>
      </small>
    </div>
  );
}

type Props = {
  frame: Frame;
  data: Series;
  seek: (index: number) => void;
  trace: (k: Metric) => void;
  pick: (part: string) => void;
};

export function WaterBalance({ frame: f, data, seek, trace, pick }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const minute = f.time / 60;
  const heat = data.id === "heat";
  const seconds = data.frames[1].time - data.frames[0].time;
  const at = (minute: number) => seek(Math.round((minute * 60) / seconds));
  const close = () => ref.current?.close();
  const inCells = f.cellShift > 0,
    toBlood = f.tissueShift < 0;
  const pattern = !f.time
    ? "No exchange interval yet. Move the clock forward."
    : toBlood && inCells
      ? "The space between cells is supplying both blood and cells at the same time."
      : toBlood && f.cellShift < 0
        ? "Cells are releasing water. Fluid between them is returning to blood."
        : f.tissueShift > 0 && inCells
          ? "Plasma supplies the space between cells. Water also moves from that space into cells."
          : "The blue arrows show the net transfer across each boundary.";
  return (
    <>
      <button
        type="button"
        className={"depthBack waterTotal" + (heat ? " heatBalance" : "")}
        aria-haspopup="dialog"
        aria-label="Explain the water balance"
        onClick={() => {
          at(minute);
          ref.current?.showModal();
        }}
      >
        <span>{heat ? Math.round(f.vapor + f.runoff) + " mL sweat" : Math.round(f.absorbed) + " mL in"}</span>
        <b>Body {change(f.waterGain)}</b>
        <Info size={14} aria-hidden />
      </button>
      <select
        className="waterMinute"
        aria-label="Compare water at another minute"
        value={minute}
        onChange={(e) => at(+e.target.value)}
      >
        {[...new Set(heat ? [0, 3, 12, 30, 60, minute] : [0, 24, 50, 100, 120, minute])]
          .sort((a, b) => a - b)
          .map((t) => (
            <option key={t} value={t}>
              {t} min
            </option>
          ))}
      </select>
      <dialog ref={ref} className="waterLedger" aria-labelledby="mixedTitle">
        <div className="waterHeader">
          <div>
            {heat ? data.dose + " °C air" : data.dose + " mL drink"} · {minute} min · Simulation
          </div>
          <button type="button" aria-label="Close water balance" onClick={close}>
            <X size={17} />
          </button>
        </div>
        <h2 id="mixedTitle">Where did the water go?</h2>
        <p>
          {heat ? (
            <>
              {Math.round(f.vapor + f.runoff)} mL left as sweat. Both parts reduce body water. Only the part
              that evaporates cools the skin this way.
            </>
          ) : (
            <>
              {Math.round(f.water + f.intestinalWater)} mL left in the gut. The rest has mixed into the body's
              water. We can track the change in each space, but can't tell which water came from the drink.
            </>
          )}
        </p>
        <dl>
          {heat ? (
            <>
              <dt>Sweat evaporated</dt>
              <dd>{change(-f.vapor)}</dd>
              <dt>Sweat ran off</dt>
              <dd>{change(-f.runoff)}</dd>
            </>
          ) : (
            <>
              <dt>Absorbed from this drink</dt>
              <dd>{change(f.absorbed)}</dd>
            </>
          )}
          <dt>Made by metabolism</dt>
          <dd>{change(f.metabolicWater)}</dd>
          <dt>Urine made</dt>
          <dd>{change(-f.urineTotal)}</dd>
          <dt>{heat ? "Other skin and breath loss" : "Skin and breath"}</dt>
          <dd>{change(heat ? -f.otherVapor : -f.evaporated)}</dd>
          <dt>Change in body water</dt>
          <dd>{change(f.waterGain)}</dd>
        </dl>
        <p>{pattern}</p>
        <p>
          Blue shows net shifts over {seconds} seconds. Return to blood includes lymph. Values are rounded
          whole-body totals, illustrated on one patch of tissue.
        </p>
        <div className="waterLinks">
          {!heat && (
            <button
              type="button"
              onClick={() => {
                close();
                trace("absorbed");
              }}
            >
              Gut veins <ChevronRight size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              close();
              trace("gfr");
            }}
          >
            Kidney flow <ChevronRight size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              close();
              trace("adh");
            }}
          >
            ADH response <ChevronRight size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              close();
              pick("cells");
            }}
          >
            Red cells <ChevronRight size={14} />
          </button>
        </div>
      </dialog>
    </>
  );
}
