import { useState, useMemo, useEffect } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import {
  arrivals,
  colonAt,
  smallBowelDelay,
  carrier,
  fibreDose,
  residence,
  type ColonState,
} from "../simulation/colon";
import type { Frame } from "./model";
import { sampleStation, stretchAt } from "./colonStudy";

const start = smallBowelDelay * 60,
  end = start + 60 * (residence[0] + 2);
function label(minute: number) {
  return Math.floor(minute / 60) + "h " + String(minute % 60).padStart(2, "0") + "m";
}

export function useColon(active: boolean, params: URLSearchParams, frames?: readonly Frame[]) {
  const q = Number(params.get("later"));
  const [minute, move] = useState(Number.isInteger(q) && q >= start && q <= end ? q : 540);
  const [fast, setFast] = useState(params.get("transit") === "8");
  const [fibre, add] = useState(params.get("fibre") !== "0");
  const [playing, run] = useState(false);
  const pulses = useMemo(() => (active && frames ? arrivals(frames) : []), [active, frames]);
  const f = useMemo(() => colonAt(pulses, minute / 60, fast, fibre), [pulses, minute, fast, fibre]);
  useEffect(() => {
    if (!active || minute === end) run(false);
    if (!active || !playing || minute === end) return;
    const timer = setTimeout(() => move(Math.min(minute + 5, end)), 60);
    return () => clearTimeout(timer);
  }, [minute, playing, active]);
  function seek(t: number) {
    move(t);
    run(false);
  }
  return {
    playing,
    minute,
    f,
    seek,
    toggle: () => {
      if (minute === end) move(start);
      run(!playing);
    },
    compare: (short: boolean) => {
      setFast(short);
      run(false);
    },
    tag: () => {
      add(!fibre);
      run(false);
    },
    query: active ? "&later=" + minute + (fast ? "&transit=8" : "") + (fibre ? "" : "&fibre=0") : "",
  };
}
type Later = ReturnType<typeof useColon>;
function progress(f: ColonState) {
  if (!f.filled) return "Before arrival";
  if (f.filled < 0.99999) return "Entering colon";
  if (f.passed > 0.99999) return "In rectum";
  if (f.passed > 0) return "Reaching rectum";
  const section = stretchAt(sampleStation(f));
  return section.id === "cecum" || section.id === "rectum" ? section.name : section.name + " colon";
}
export function ColonPlayer({ s, moving, freeze }: { s: Later; moving: boolean; freeze: () => void }) {
  const Icon = s.playing ? Pause : s.minute === end ? RotateCcw : Play;
  const f = s.f;
  return (
    <footer className="swallowPlayer laterTime">
      <div className="transport">
        <button className="pause" title={s.playing ? "Pause transit" : "Play transit"} onClick={s.toggle}>
          <Icon fill={s.minute === end ? "none" : "currentColor"} />
        </button>
        <div>
          <b>{label(s.minute)}</b>
          <small>After meal</small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={start}
          max={end}
          step={1}
          aria-label="Time after meal"
          aria-valuetext={label(s.minute) + " · " + progress(f)}
          value={s.minute}
          onChange={(e) => s.seek(+e.target.value)}
        />
        <div>
          {[4, 6, 10, 14, 20, 26].map((h) => (
            <button key={h} aria-label={"Go to " + h + " hours"} onClick={() => s.seek(60 * h)}>
              {h}h
            </button>
          ))}
        </div>
      </div>
      <div className="readout">
        <b>{progress(f)}</b>
        <strong>{f.recovered.toFixed(0)} mL absorbed</strong>
        <button onClick={freeze}>{moving ? "Freeze motion" : "Resume motion"}</button>
      </div>
    </footer>
  );
}
export function ColonStatus({ s }: { s: Later }) {
  const f = s.f;
  return (
    <div className="swallowStatus" aria-label="Colon sample">
      {[
        ["Water absorbed", f.recovered.toFixed(1) + " mL"],
        ["Fluid in colon", f.water.toFixed(1) + " mL"],
        ["Fibre fermented", f.fermented.toFixed(2) + " g"],
        ["Fibre in colon", f.fibre.toFixed(2) + " g"],
        ["To rectum", f.retained.toFixed(1) + " mL · " + f.residue.toFixed(2) + " g"],
      ].map(([title, value]) => (
        <div key={title}>
          <span>{title}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
export function ColonCompare({ s, back }: { s: Later; back: () => void }) {
  const f = s.f;
  return (
    <div className="part comparison">
      <div className="heading">
        <h3>Time in colon</h3>
      </div>
      <div className="try">
        <button aria-pressed={!f.fast} onClick={() => s.compare(false)}>
          20 hours
        </button>
        <button aria-pressed={f.fast} onClick={() => s.compare(true)}>
          8 hours
        </button>
      </div>
      <p>
        {!f.filled
          ? "The first material arrives just after four hours."
          : f.passed > 0.9999
            ? "The sample has left the colon. The remaining fluid and fibre are now in the rectum."
            : "The lining is absorbing " +
              f.uptake.toFixed(1) +
              " mL/h. " +
              (f.withFibre
                ? "Microbes are using " + f.breakdown.toFixed(2) + " g of fibre per hour."
                : "There is no tagged fibre to ferment.")}
      </p>
      <button className="entryMoment" onClick={() => s.seek(end)}>
        Compare at 26 hours
      </button>
      <p>
        Fictional sample · {carrier} mL of intestinal fluid
        {f.withFibre ? " with " + fibreDose + " g fermentable fibre" : " without added fibre"}. Its arrival
        follows the first two hours of stomach emptying.
      </p>
      <button className="entryMoment" onClick={s.tag}>
        {f.withFibre ? "Remove fibre" : "Add fibre"}
      </button>
      <button className="follow laterBack" onClick={back}>
        Return to meal →
      </button>
    </div>
  );
}
