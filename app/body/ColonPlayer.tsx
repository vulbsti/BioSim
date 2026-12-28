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
import { colonAxis } from "./colonWall";

// Frontal projection of the path the specimen follows in the atlas.
const outline = colonAxis
  .getSpacedPoints(112)
  .map((p) => [p.x.toFixed(1), (-p.y).toFixed(1)].join(","))
  .join(" ");
export function ColonLocator({ f, back }: { f: ColonState; back: () => void }) {
  const station = sampleStation(f),
    at = colonAxis.getPointAt(station);
  const label = progress(f);
  return (
    <button
      className="colonLocator"
      aria-label="Return to colon overview"
      title={label + " · show whole colon"}
      onClick={back}
    >
      <svg viewBox="-133 -1151 258 334" role="img" aria-label={label}>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={outline} stroke="#f9937f" strokeWidth="33" />
          <polyline points={outline} stroke="#873633" strokeWidth="22" />
          <polyline
            points={outline}
            pathLength="100"
            stroke="#fab49e"
            strokeWidth="27"
            strokeDasharray="1 3.3"
            strokeLinecap="butt"
            opacity=".52"
          />
        </g>
        <circle
          cx={at.x}
          cy={-at.y}
          r="24"
          stroke="#361718"
          strokeWidth="9"
          fill={f.filled ? "#ffce58" : "#f5fffe"}
        />
      </svg>
    </button>
  );
}

const start = smallBowelDelay * 60,
  end = start + 60 * (residence[0] + 2);
function label(minute: number) {
  return Math.floor(minute / 60) + "h " + String(minute % 60).padStart(2, "0") + "m";
}

export function useColon(
  active: boolean,
  params: URLSearchParams,
  frames?: readonly Frame[],
  riding = false,
) {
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
    // The overview can cross several minutes at a time. Inside, step
    // carefully through both flexures, including the shorter comparison.
    const step = riding ? (fast ? 1 : 2) : 5;
    const timer = setTimeout(() => move(Math.min(minute + step, end)), riding ? 46 : 60);
    return () => clearTimeout(timer);
  }, [minute, playing, active, riding, fast]);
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

// Advance only the local slider. A change of sample, target or scale leaves
// the crossed fraction intact and ends automatic movement.
export function useWaterPlayback(s: Later | undefined, view: string, at: number, write: (q: number) => void) {
  const [run, setRun] = useState<{ from: number; write: (q: number) => void; key: string }>();
  const key = s?.f.uptake ? view + ":" + s.minute + ":" + s.f.fast : "";
  const playing = !!run && !s?.playing && run.key === key;
  useEffect(() => {
    if (!run) return;
    if (!playing) {
      setRun(undefined);
      return;
    }
    let frame = 0,
      last = performance.now(),
      position = run.from,
      display = position;
    const advance = (now: number) => {
      position = Math.min(100, position + Math.max(0, Math.min(105, now - last)) / 81);
      last = now;
      const value = Math.floor(position * 2) / 2;
      if (value !== display) {
        display = value;
        run.write(value);
      }
      if (position === 100) setRun(undefined);
      else frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [run, playing]);
  function pause() {
    setRun(undefined);
  }
  function toggle() {
    if (playing || !s?.f.uptake) {
      pause();
      return;
    }
    s.seek(s.minute);
    const from = at === 100 ? 0 : at;
    write(from);
    setRun({ from, write, key });
  }
  return { playing, pause, toggle };
}
function progress(f: ColonState) {
  if (!f.filled) return "Before arrival";
  if (f.filled < 0.99999) return "Entering colon";
  if (f.passed > 0.99999) return "In rectum";
  if (f.passed > 0) return "Reaching rectum";
  const section = stretchAt(sampleStation(f));
  return section.id === "cecum" || section.id === "rectum" ? section.name : section.name + " colon";
}
export function ColonPlayer({
  s,
  moving,
  freeze,
  fermentation,
}: {
  s: Later;
  moving: boolean;
  freeze: () => void;
  fermentation?: boolean;
}) {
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
        <strong>
          {fermentation
            ? f.withFibre
              ? f.fermented.toFixed(2) + " g fermented"
              : "No added fibre"
            : f.recovered.toFixed(0) + " mL absorbed"}
        </strong>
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
