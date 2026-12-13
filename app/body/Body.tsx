import { balance } from "./balance";
import { journey, parseStage } from "./oxygen";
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
import { studyText, regions, organs, type Region, layers } from "./organs";
import { BodyView } from "./BodyView";
const icons = [Activity, Utensils, GlassWater, Sun],
  layerIcons = [PersonStanding, Network, BicepsFlexed, Bone];
const params = new URLSearchParams(location.search),
  start = settings(params);
const initialStage = start.id === "run" ? parseStage(params) : -1;
const initialFocus = journey[initialStage]?.region ?? regions.find((k) => k === params.get("organ")) ?? null;
function Plot({ data, k, i, seek }: { data: Series; k: Metric; i: number; seek: (n: number) => void }) {
  const a = data.frames.map((f) => f[k]),
    b = data.reference.map((f) => f[k]);
  const lo = Math.min(...a, ...b),
    hi = Math.max(...a, ...b),
    pad = Math.max((hi - lo) * 0.1, Math.abs(hi) * 0.002, 0.001);
  const y = (n: number) => 54 - (50 * (n - lo + pad)) / (hi - lo + 2 * pad);
  const low = Math.min(...a),
    high = Math.max(...a);
  // A decreasing signal is often most interesting at its minimum.
  const rising = high - a[0] >= a[0] - low;
  const extreme = a.indexOf(rising ? high : low);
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
        <i className="sampleDot" style={{ left: (100 * i) / steps + "%", top: (y(a[i]) * 100) / 58 + "%" }} />
        <input
          type="range"
          aria-label="Experiment time"
          aria-valuetext={
            timeLabel(data.frames[i].time) + " · " + display(data.frames[i], k) + " " + readings[k][1]
          }
          min={0}
          max={steps}
          value={i}
          onChange={(e) => seek(+e.target.value)}
        />
      </div>
      <div className="ends">
        <span>0 min</span>
        {data.id === "run" ? (
          <button onClick={() => seek(120)}>20 min · recovery starts</button>
        ) : display(data.frames[extreme], k) !== display(data.frames[0], k) ? (
          <button onClick={() => seek(extreme)}>
            Jump to {rising ? "high" : "low"} · {display(data.frames[extreme], k)} {readings[k][1]}
          </button>
        ) : (
          <span>Drag to inspect</span>
        )}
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
  const [view, study] = useState(initialFocus && initialStage < 0 ? (params.get("view") ?? "") : "");
  const [stage, setStage] = useState(initialStage);
  const step = journey[stage];
  const [expanded, expand] = useState(false);
  const quick = useRef<HTMLDivElement>(null);
  function toggleControls() {
    expand(!expanded);
    if (!expanded)
      requestAnimationFrame(() =>
        quick.current?.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        }),
      );
  }
  const [origin, remember] = useState(start.index);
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
    expand(false);
    setStage(-1);
    study("");
    select(r);
    pick(null);
  }
  function seek(n: number) {
    move(n);
    run(false);
  }
  function visit(n: number) {
    run(false);
    expand(false);
    if (n < 0 || n >= journey.length) {
      choose(null);
      return;
    }
    if (stage < 0) remember(i);
    if (n === 5 && stage !== 5) {
      remember(i);
      seek(123);
    }
    if (stage === 5 && n !== 5) seek(origin);
    select(journey[n].region);
    pick(null);
    setStage(n);
    study("");
  }
  const query =
    "case=" +
    id +
    "&dose=" +
    dose +
    "&t=" +
    i +
    (focus ? "&organ=" + focus : "") +
    (step ? "&oxygen=" + step.name.toLowerCase() : "");
  useEffect(() => {
    if (!play)
      history.replaceState(null, "", "?" + query + (view ? "&view=" + encodeURIComponent(view) : ""));
  }, [query, play, view]);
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
  const keys: Metric[] =
    step?.metrics ?? (focus && organs[focus][2].length ? metricsFor(id, focus) : defaults[id]);
  const next = nextStop(id, focus);
  const shares = balance(id, focus, data.frames[i]);
  const k = metric && (keys.includes(metric) || shares.some(([key]) => metric === key)) ? metric : keys[0],
    frame = data.frames[i],
    ref = data.reference[i],
    desc = readings[k];
  const delta = frame[k] - ref[k],
    n = Number(delta.toFixed(desc[2]));
  const pulse = "/pulse/?" + query;
  return (
    <div className={"lab whole" + (step ? " journey" : "")} data-updating={pending}>
      <header>
        <button className="brand" onClick={reset} title="Reset body">
          <img alt="" src={new URL("../../web/pulse/mark.svg", import.meta.url).href} />
          BioSim
        </button>
        {step ? (
          <nav className="steps" aria-label="Oxygen journey">
            {journey.map((stop, n) => (
              <button key={stop.name} aria-pressed={n === stage} onClick={() => visit(n)}>
                {stop.name}
              </button>
            ))}
          </nav>
        ) : (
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
        )}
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
          {step && (
            <div className="routeTitle">
              Oxygen · {stage + 1} of {journey.length}
            </div>
          )}
          <h1>{step?.heading ?? (focus ? organs[focus][0] : p.question)}</h1>
          <p>
            {step?.note ??
              studyText(focus, view) ??
              (id === "drink" && focus === "gut"
                ? "Water moves from the intestine into plasma. The absorbed amount is the running total that has crossed over."
                : id === "drink" && focus === "kidneys"
                  ? "Most of the filtered fluid returns to the blood. Compare the reabsorbed flow with what leaves as urine."
                  : focus
                    ? organs[focus][1]
                    : p.note)}
          </p>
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
          {step && (
            <div className="stepper">
              <button onClick={() => visit(stage - 1)} aria-label="Previous step">
                <ArrowLeft size={17} />
              </button>
              <button className="launch" onClick={() => visit(stage + 1)}>
                {
                  [
                    "Enter an air sac",
                    "Follow to the heart",
                    "Follow the artery",
                    "Enter the muscle",
                    "See recovery",
                    "Finish",
                  ][stage]
                }{" "}
                <ChevronRight size={16} />
              </button>
            </div>
          )}
          {stage === 5 && (
            <button className="flip" onClick={() => seek(i <= 120 ? 123 : 112)}>
              {i <= 120 ? "Jump to recovery" : "Jump to exercise"}
            </button>
          )}
          {focus === "heart" ? (
            <a className="into" href={pulse}>
              Inspect this heartbeat <ChevronRight size={15} />
            </a>
          ) : step ? null : (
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
        <BodyView
          view={view}
          study={study}
          pulse={pulse}
          stage={stage}
          shares={shares}
          metric={k}
          trace={pick}
          id={data.id}
          frame={frame}
          rest={ref}
          moving={moving}
          focus={focus}
          select={choose}
        />
        <div className="quick" ref={quick}>
          <button aria-expanded={expanded} aria-controls="experiment" onClick={toggleControls}>
            {expanded ? "Hide controls" : p.name + " · " + dose + " " + p.unit}
          </button>
          {step ? (
            <button onClick={() => seek(i <= 120 ? 123 : 48)}>
              {i <= 120 ? "Compare recovery" : "Compare exercise"}
            </button>
          ) : id === "run" && !focus ? (
            <button className="launch" onClick={() => visit(0)}>
              Follow oxygen <ChevronRight size={14} />
            </button>
          ) : (
            <button
              className="launch"
              onClick={() => {
                choose(next?.[0] ?? null);
                pick(next?.[1] ?? null);
              }}
            >
              {next?.[2] ?? "Whole body"}
            </button>
          )}
        </div>
        <aside id="experiment" className={"experiment" + (expanded ? " open" : "")}>
          <div className="part">
            <div className="heading">
              <h2>{step ? "Exercise" : "Experiment"}</h2>
              <button onClick={reset}>
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
            {!step && (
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
            )}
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
            <p>
              {pending
                ? "Calculating both runs…"
                : step
                  ? step.explain(frame, ref)
                  : observation(id, focus, frame, ref, dose)}
            </p>
            {step ? (
              <div className="during">
                <button aria-pressed={i <= 120} onClick={() => seek(48)}>
                  Exercise
                </button>
                <button aria-pressed={i > 120} onClick={() => seek(123)}>
                  Recovery
                </button>
              </div>
            ) : id === "run" && !focus ? (
              <button className="launch" onClick={() => visit(0)}>
                Follow oxygen <ChevronRight size={16} />
              </button>
            ) : (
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
            )}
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
          <h3>Exploring anatomy</h3>
          <p>
            Surface shows anatomy. Activity adds the selected experiment’s signal. A multiple compares the
            reading with rest at the same time. The stomach shows contents directly. In Heat, skin color
            follows the air setting and droplets follow sweat rate.
          </p>
          <p>
            Open Inside, Connections or Sections. Tap a structure or its name to isolate it, then tap again to
            restore its surroundings. Use the slider to fade the outer surface. The heart opens a single beat.
            In Muscles, Bones and Vessels, tap a part or open Explore to search. Locate shows its position in
            the body. The numbers still refer to the wider system.
          </p>
          <p>
            Expand the model with the arrows beside Zoom in. Press Escape to restore the panels. Copy the
            address to return to the same organ, experiment, time and structure. Camera angles and
            transparency reset when you reopen it.
          </p>
          <p>
            The outer surfaces are smoothed from atlas parts. Shading, fat distribution and deformation are
            illustrations. The brain view shows anatomy and aggregate blood flow only. The liver branches
            share the original atlas coordinates. This viewer is not a clinical scan.
          </p>
          <h3>Tracking food and water</h3>
          <p>
            The meal bar accounts for the original carbohydrate. Digesting combines stomach and intestine. In
            body counts sugar in blood and tissues outside storage. Stored includes reserves such as glycogen.
            Used counts fuel consumed by the model. Totals can differ slightly due to rounding.
          </p>
          <p>
            In Water, the absorbed share includes all water that has crossed into plasma so far. The separate
            gold paths carry urine from both kidneys. In Heat, the total includes sweat, other vapor and urine
            made since the start. Surface color represents the selected air temperature uniformly. Paths and
            drops illustrate direction and relative rates.
          </p>
          <h3>Oxygen journey</h3>
          <p>
            Blue markers show an illustrative path through the body. The enlarged air sac and muscle fibre
            views use representative shapes. Marker counts and travel times are illustrative. Oxygen uptake
            averages the preceding time interval and starts at an estimated resting rate. Delivery uses blood
            flow times arterial oxygen content. Use is the amount consumed by modelled muscle metabolism.
          </p>
          <p>
            Background from NHLBI on{" "}
            <a
              href="https://www.nhlbi.nih.gov/health/lungs/respiratory-system"
              target="_blank"
              rel="noreferrer"
            >
              gas exchange
            </a>{" "}
            and{" "}
            <a href="https://www.nhlbi.nih.gov/health/heart/blood-flow" target="_blank" rel="noreferrer">
              heart flow
            </a>
            .
          </p>
          <p>
            This is an educational model of one fictional adult. It cannot predict individual outcomes. The
            skeleton is anatomical context. BodyParts3D © The Database Center for Life Science.{" "}
            <a href="/ATTRIBUTION.md">Credits</a> · <a href="/atlas/">Original atlas</a>
          </p>
        </article>
      </dialog>
    </div>
  );
}
