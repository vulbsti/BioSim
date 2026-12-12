import { metricsFor, nextStop, observation } from "./routes";
import { useState, useEffect, useRef } from "react";
import {
  Activity,
  GlassWater,
  Utensils,
  Sun,
  HeartPulse,
  ChevronRight,
  RotateCcw,
  Pause,
  Play,
  PersonStanding,
  Bone,
  Network,
  BicepsFlexed,
  Info,
  X,
  ArrowLeft,
} from "lucide-react";
import {
  type Series,
  type Metric,
  experiments,
  settings,
  steps,
  timeLabel,
  display,
  readings,
  ids,
  defaults,
} from "./model";
import { regions, organs, type Region, layers } from "./organs";
import { BodyView } from "./BodyView";
const icons = [Activity, Utensils, GlassWater, Sun],
  layerIcons = [PersonStanding, Network, BicepsFlexed, Bone];
const params = new URLSearchParams(location.search),
  start = settings(params);
const initialFocus = regions.find((k) => k === params.get("organ")) ?? null;
function Plot({ data, k, i, seek }: { data: Series; k: Metric; i: number; seek: (n: number) => void }) {
  const a = data.frames.map((f) => f[k]),
    b = data.reference.map((f) => f[k]);
  const lo = Math.min(...a, ...b),
    hi = Math.max(...a, ...b),
    pad = Math.max((hi - lo) * 0.1, Math.abs(hi) * 0.002, 0.001);
  const y = (n: number) => 54 - (50 * (n - lo + pad)) / (hi - lo + 2 * pad);
  const line = (v: number[]) =>
    v.map((x, j) => (j ? "L" : "M") + (j * 1000) / steps + " " + y(x).toFixed(2)).join("");
  return (
    <div className="timeline">
      <div className="plot">
        <svg
          className="wave"
          viewBox="0 0 1000 58"
          preserveAspectRatio="none"
          aria-label={readings[k][0] + " over time"}
        >
          <defs>
            <linearGradient id="wash" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".25" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={line(a) + "V58H0Z"} fill="url(#wash)" />
          <path d={line(b)} stroke="#93adbb" strokeWidth="1.8" strokeDasharray="6 5" fill="none" />
          <path d={line(a)} stroke="currentColor" strokeWidth="2.4" fill="none" />
        </svg>
        <input
          type="range"
          aria-label="Experiment time"
          aria-valuetext={timeLabel(data.frames[i].time)}
          min={0}
          max={steps}
          value={i}
          onChange={(e) => seek(+e.target.value)}
        />
      </div>
      <div className="ends">
        <span>0 min</span>
        <span>{data.id === "run" ? "20 min · recovery starts" : "Drag to inspect"}</span>
        <span>{experiments[data.id].minutes} min</span>
      </div>
    </div>
  );
}
export default function Body() {
  const [config, set] = useState(start),
    [data, load] = useState<Series>(),
    [error, fail] = useState(false);
  const [i, move] = useState(start.index),
    [focus, select] = useState<Region | null>(initialFocus),
    [metric, pick] = useState<Metric | null>(null);
  const [play, run] = useState(false),
    [moving, animate] = useState(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  const latest = useRef(config);
  latest.current = config;
  const worker = useRef<Worker | null>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const { id, dose } = config,
    p = experiments[id];
  useEffect(() => {
    const w = new Worker(new URL("./series.worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    w.onmessage = (e) => {
      if (e.data.id === latest.current.id && e.data.dose === latest.current.dose) load(e.data);
    };
    w.onerror = () => fail(true);
    return () => w.terminate();
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => worker.current?.postMessage({ id, dose }), 90);
    return () => clearTimeout(timer);
  }, [id, dose]);
  const pending = !data || data.id !== id || data.dose !== dose;
  useEffect(() => {
    if (!play || pending) return;
    if (i === steps) {
      run(false);
      return;
    }
    const t = setTimeout(() => move(i + 1), 100);
    return () => clearTimeout(t);
  }, [play, pending, i]);
  function choose(r: Region | null) {
    select(r);
    pick(null);
  }
  function seek(n: number) {
    move(n);
    run(false);
  }
  const query = "case=" + id + "&dose=" + dose + "&t=" + i + (focus ? "&organ=" + focus : "");
  useEffect(() => {
    if (!play) history.replaceState(null, "", "?" + query);
  }, [query, play]);
  const reset = () => {
    set({ id: "run", dose: 60, index: 48 });
    choose(null);
    seek(48);
  };
  if (error || !data)
    return (
      <div className="waiting">
        {error ? "Simulation unavailable. Reload to try again." : "Preparing a resting comparison…"}
      </div>
    );
  const keys: Metric[] = focus && organs[focus][2].length ? metricsFor(id, focus) : defaults[id];
  const next = nextStop(id, focus);
  const k = metric && keys.includes(metric) ? metric : keys[0],
    frame = data.frames[i],
    ref = data.reference[i],
    desc = readings[k];
  const delta = frame[k] - ref[k],
    n = Number(delta.toFixed(desc[2]));
  const pulse = "/pulse/?" + query;
  return (
    <div className="lab whole">
      <header>
        <button className="brand" onClick={reset} title="Reset body">
          <img alt="" src={new URL("../../web/pulse/mark.svg", import.meta.url).href} />
          BioSim
        </button>
        <nav aria-label="Body layers">
          {layers.map((l, j) => {
            const Icon = layerIcons[j],
              r = ([null, "vessels", "muscle", "bones"] as const)[j];
            return (
              <button
                key={l}
                aria-pressed={j === 0 ? !["bones", "muscle", "vessels"].includes(focus ?? "") : focus === r}
                onClick={() => choose(r)}
              >
                <Icon size={18} />
                {l}
              </button>
            );
          })}
        </nav>
        <div className="tools">
          <a href={pulse}>
            <HeartPulse size={17} />
            Heart
          </a>
          <button aria-label="Guide" onClick={() => dialog.current?.showModal()}>
            <Info size={18} />
            <span>Guide</span>
          </button>
        </div>
      </header>
      <main>
        <section className="intro">
          {focus ? (
            <button className="back" onClick={() => choose(null)}>
              <ArrowLeft size={15} />
              Whole body
            </button>
          ) : (
            <div className="eyebrow">
              <i />
              Body experiment
            </div>
          )}
          <h1>{focus ? organs[focus][0] : p.question}</h1>
          <p>{focus ? organs[focus][1] : p.note}</p>
          <div aria-busy={pending} className="measures" aria-label="Choose a trace">
            {keys.map((m) => (
              <button key={m} aria-pressed={m === k} onClick={() => pick(m)}>
                <span>{readings[m][0]}</span>
                <b>
                  {display(frame, m)} <small>{readings[m][1]}</small>
                </b>
              </button>
            ))}
          </div>
          {focus === "heart" ? (
            <a className="into" href={pulse}>
              Inspect this heartbeat <ChevronRight size={15} />
            </a>
          ) : (
            <select
              value={focus ?? ""}
              aria-label="Inspect an organ"
              onChange={(e) => choose((e.target.value || null) as Region | null)}
            >
              <option value="">Inspect an organ</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {organs[r][0]}
                </option>
              ))}
            </select>
          )}
        </section>
        <BodyView id={data.id} frame={frame} rest={ref} moving={moving} focus={focus} select={choose} />
        <aside className="experiment">
          <div className="part">
            <div className="heading">
              <h2>Experiment</h2>
              <button onClick={reset}>
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
            <div className="cases">
              {ids.map((c, j) => {
                const Icon = icons[j];
                return (
                  <button
                    key={c}
                    aria-pressed={c === id}
                    onClick={() => {
                      set({ id: c, dose: experiments[c].start, index: 48 });
                      seek(48);
                      choose(null);
                    }}
                  >
                    <Icon size={18} />
                    {experiments[c].name}
                  </button>
                );
              })}
            </div>
            <div className="narrow">
              <label htmlFor="dose">{p.control}</label>
              <output>
                {dose} {p.unit}
              </output>
            </div>
            <input
              id="dose"
              type="range"
              min={p.lo}
              max={p.hi}
              step={p.step}
              value={dose}
              onChange={(e) => {
                set({ ...config, dose: +e.target.value });
                run(false);
              }}
              style={{ backgroundSize: (100 * (dose - p.lo)) / (p.hi - p.lo) + "% 100%" }}
            />
            <div className="ends">
              <span>
                {p.lo} {p.unit}
              </span>
              <span>
                {p.hi} {p.unit}
              </span>
            </div>
          </div>
          <div className="part comparison" aria-busy={pending}>
            <div className="heading">
              <h3>{desc[0]}</h3>
              <strong>
                {pending ? "Updating…" : (n > 0 ? "+" : "") + n.toFixed(desc[2]) + " " + desc[1]}
              </strong>
            </div>
            {([frame, ref] as const).map((f, j) => (
              <div className="bar" key={j}>
                <div className="ends">
                  <span>{j ? "Rest" : experiments[data.id].name}</span>
                  <span>
                    {display(f, k)} {desc[1]}
                  </span>
                </div>
                <div>
                  <i style={{ width: (100 * f[k]) / Math.max(0.001, frame[k], ref[k]) + "%" }} />
                </div>
              </div>
            ))}
            <p>{pending ? "Calculating both runs…" : observation(id, focus, frame, ref, dose)}</p>
            <button
              className="follow"
              disabled={pending}
              onClick={() => {
                choose(next?.[0] ?? null);
                pick(next?.[1] ?? null);
              }}
            >
              {next?.[2] ?? "Return to the body"} <ChevronRight size={15} />
            </button>
          </div>
        </aside>
      </main>
      <footer>
        <div className="transport">
          <button
            className="pause"
            title={play ? "Pause timeline" : "Play timeline"}
            onClick={() => {
              if (i === steps) move(0);
              run(!play);
            }}
          >
            {play ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          </button>
          <div>
            <b>{timeLabel(frame.time)}</b>
            <small>min / sec</small>
          </div>
        </div>
        <Plot data={data} k={k} i={i} seek={seek} />
        <div className="readout">
          <b>{desc[0]}</b>
          <span>– – Resting trace</span>
          <button onClick={() => animate(!moving)}>{moving ? "Freeze motion" : "Resume motion"}</button>
        </div>
      </footer>
      <dialog ref={dialog}>
        <article>
          <div className="heading">
            <h2>Explore a synthetic body</h2>
            <button aria-label="Close" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <p>
            Choose an experiment. Drag the timeline or play through it in 24 seconds. Tap a label to isolate
            an organ. Select any reading to draw its curve. Follow the links below the comparison to move
            between organs without changing the time. In Meal, “From this meal” counts only carbohydrate
            currently stored as glycogen in that organ from this particular meal. The dashed line repeats the
            same time span without the intervention.
          </p>
          <p>
            Breathing and heartbeat illustrate the rates at the selected time, even when the timeline is
            paused. Freeze motion to stop them. Surface changes and warm highlights are illustrative. Moving
            dots follow vessel paths at display speeds derived from organ flows. Some paths are inferred. Dots
            stand for motion, not cell counts. Heart opens a single beat at this instant.
          </p>
          <p>
            Exercise ends at 20 minutes. The meal is carbohydrate alone. Heat changes the air temperature for
            one hour. The water experiment starts with one drink.
          </p>
          <p>
            This is an educational model of one fictional adult. It cannot predict individual outcomes. The
            skeleton is anatomical context. BodyParts3D © The Database Center for Life Science.{" "}
            <a href="/ATTRIBUTION.md">Credits</a> · <a href="/">Original atlas</a>
          </p>
        </article>
      </dialog>
    </div>
  );
}
