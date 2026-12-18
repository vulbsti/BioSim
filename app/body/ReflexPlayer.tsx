import { useState, useEffect, useMemo } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { reflexAt, startMs, endMs, toDisplay, fromDisplay } from "../simulation/stretchReflex";
export function useReflex(active: boolean, q: URLSearchParams, animate: boolean) {
  const value = Number(q.get("ms"));
  const [ms, at] = useState(
    q.has("ms") && Number.isFinite(value) && value >= startMs && value <= endMs ? value : 6,
  );
  const [relay, set] = useState(q.get("relay") !== "off");
  const [playing, run] = useState(false);
  const f = useMemo(() => reflexAt(ms, relay), [ms, relay]);
  function seek(value: number) {
    at(value);
    run(false);
  }
  function start() {
    at(animate ? startMs : 0);
    run(animate);
  }
  useEffect(() => {
    if (!active) run(false);
    if (!active || !playing) return;
    const start = performance.now() - toDisplay(ms);
    let id = requestAnimationFrame(tick);
    function tick(now: number) {
      const t = Math.max(startMs, Math.min(endMs, fromDisplay(now - start)));
      at(Math.round(t * 10) / 10);
      if (t >= endMs) run(false);
      else id = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(id);
  }, [active, playing]);
  return {
    f,
    playing,
    seek,
    start,
    toggle: () => {
      if (ms === endMs) at(startMs);
      run(!playing);
    },
    compare: (on: boolean) => {
      set(on);
      run(false);
    },
    query: active ? "&ms=" + ms + (relay ? "" : "&relay=off") : "",
  };
}
type Tap = ReturnType<typeof useReflex>;
export function ReflexPlayer({ s }: { s: Tap }) {
  const f = s.f;
  const Icon = s.playing ? Pause : f.time === endMs ? RotateCcw : Play;
  return (
    <footer className="swallowPlayer kneeTime reflexTime">
      <div className="transport">
        <button className="pause" title={s.playing ? "Pause reflex" : "Play reflex"} onClick={s.toggle}>
          <Icon fill={f.time === endMs ? "none" : "currentColor"} />
        </button>
        <div>
          <b>{f.time} ms</b>
          <small>From tap</small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={0}
          max={toDisplay(endMs)}
          step={1}
          value={Math.round(toDisplay(f.time))}
          aria-label="Reflex replay"
          aria-valuetext={f.time + " milliseconds · " + f.phase}
          onChange={(e) => s.seek(Math.round(fromDisplay(+e.target.value) * 10) / 10)}
        />
        <div>
          {(
            [
              ["Tap", 0],
              ["In", 5],
              ["Cord", 8.6],
              ["Out", 13],
              ["Thigh", 24],
              ["Kick", 242],
            ] as const
          ).map(([name, ms]) => (
            <button
              key={name}
              aria-label={"Reflex at " + ms + " ms"}
              title={ms + " ms"}
              onClick={() => s.seek(ms)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="readout">
        <b>{f.phase}</b>
        <strong>{f.knee.flexion.toFixed(0)}° bend</strong>
        <button onClick={s.start}>Tap again</button>
      </div>
    </footer>
  );
}
export function ReflexStatus({ s }: { s: Tap }) {
  const f = s.f;
  return (
    <div className="swallowStatus">
      {[
        ["Sensory signal", f.time < 1 ? "Waiting" : f.time < 8 ? "To cord" : "Reached cord"],
        [
          "Motor signal",
          !f.relay ? "Off" : f.time < 9 ? "Waiting" : f.time < 16 ? "To thigh" : "Reached thigh",
        ],
        ["Quadriceps", f.muscle > 0.01 ? "Activated" : "Relaxed"],
        ["Knee flexion", f.knee.flexion.toFixed(1) + "°"],
      ].map(([name, value]) => (
        <div key={name}>
          <span>{name}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
export function ReflexCompare({ s, inside, view }: { s: Tap; inside: boolean; view: () => void }) {
  return (
    <div className="part comparison">
      <div className="heading">
        <h3>Motor relay</h3>
      </div>
      <div className="try">
        <button aria-pressed={s.f.relay} onClick={() => s.compare(true)}>
          On
        </button>
        <button aria-pressed={!s.f.relay} onClick={() => s.compare(false)}>
          Off
        </button>
      </div>
      <p>
        {s.f.relay
          ? "Watch the thigh activate around 16 ms. The leg starts moving later, around 118 ms. Compare the kick with the relay off."
          : "The tap and sensory signal still happen. This what-if stops the returning signal, so the quadriceps does not pull."}
      </p>
      <button className="entryMoment" onClick={() => s.seek(242)}>
        Compare at 242 ms
      </button>
      <p>
        First 20 ms greatly slowed. Illustrative circuit with a fixed tap and a relaxed leg. Timings
        illustrate one human study.
      </p>
      <button className="follow" onClick={view}>
        {inside ? "See leg" : "See nerves"} →
      </button>
    </div>
  );
}
