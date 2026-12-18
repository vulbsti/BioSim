import { useState, useEffect } from "react";
import { RotateCcw, Play, Pause } from "lucide-react";
import { lastSwallowFrame as end, swallowAt } from "./swallow";

export function useSwallow(active: boolean, params: URLSearchParams, motion: boolean) {
  const number = Number(params.get("swallow"));
  const [frame, setFrame] = useState(() =>
    Number.isInteger(number) && number >= 0 && number <= end ? number : 0,
  );
  const [late, delay] = useState(params.get("inlet") === "late");
  const [playing, play] = useState(active && motion && !params.has("swallow"));
  const [ready, setReady] = useState(false);
  function seek(value: number) {
    play(false);
    setFrame(value);
  }
  function start() {
    setFrame(0);
    play(motion);
    delay(false);
  }
  useEffect(() => {
    if (!active) play(false);
  }, [active]);
  useEffect(() => {
    if (!playing || !active || !ready) return;
    const start = performance.now() - (frame * 1000) / 30;
    let req = requestAnimationFrame(tick);
    function tick(t: number) {
      const i = Math.max(0, Math.round((t - start) * 0.03));
      setFrame(Math.min(i, end));
      if (i >= end) play(false);
      else req = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(req);
  }, [active, playing, ready]);
  function toggle() {
    if (frame === end) setFrame(0);
    play(!playing);
  }
  const phase = swallowAt(frame / 30, late);
  return {
    frame,
    playing,
    seek,
    start,
    late,
    compare: (delayed: boolean) => {
      delay(delayed);
      play(false);
    },
    toggle,
    phase,
    setReady,
    query: active ? "&swallow=" + frame + (late ? "&inlet=late" : "") : "",
  };
}
type Replay = ReturnType<typeof useSwallow>;
export function SwallowPlayer({ s }: { s: Replay }) {
  const PlayIcon = s.playing ? Pause : s.frame === end ? RotateCcw : Play;
  return (
    <footer className="swallowPlayer">
      <div className="transport">
        <button className="pause" title={s.playing ? "Pause swallow" : "Play swallow"} onClick={s.toggle}>
          <PlayIcon fill={s.frame === end ? "none" : "currentColor"} />
        </button>
        <div>
          <b>{(s.frame / 30).toFixed(1)} s</b>
          <small>One swallow</small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={0}
          max={end}
          aria-label="Swallow time"
          value={s.frame}
          aria-valuetext={(s.frame / 30).toFixed(1) + " seconds · " + s.phase.phase}
          onChange={(e) => s.seek(Number(e.target.value))}
        />
        <div>
          {(
            [
              ["Mouth", 12],
              ["Throat", 42],
              ["Wave", 131],
              ["Entry", 249],
              ["Arrival", 330],
            ] as const
          ).map(([title, i]) => (
            <button key={title} aria-label={"Jump to " + title.toLowerCase()} onClick={() => s.seek(i)}>
              {title}
            </button>
          ))}
        </div>
      </div>
      <div className="readout">
        <b>{s.phase.phase}</b>
        <strong>{s.late ? "Late opening" : "Usual opening"}</strong>
        <button className="lagToggle" onClick={() => s.compare(!s.late)}>
          {s.late ? "Try usual" : "Try late opening"}
        </button>
      </div>
    </footer>
  );
}
export function SwallowStatus({ s }: { s: Replay }) {
  const k = s.phase;
  return (
    <div className="swallowStatus">
      {(
        [
          ["Airway", k.airway > 0.7 ? "Protected" : "Open"],
          ["Upper gate", k.upper > 0.45 ? "Relaxing" : "Closed"],
          ["Stomach inlet", k.open > 0.5 ? "Relaxed" : "Closed"],
        ] as const
      ).map(([title, value]) => (
        <div key={title}>
          <span>{title}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
export function SwallowCompare({ s, open }: { s: Replay; open: () => void }) {
  const k = s.phase;
  return (
    <div className="part comparison">
      <div className="heading">
        <h3>Stomach inlet</h3>
      </div>
      <div className="try">
        <button aria-pressed={!s.late} onClick={() => s.compare(false)}>
          Usual
        </button>
        <button aria-pressed={s.late} onClick={() => s.compare(true)}>
          Late opening
        </button>
      </div>
      <p>
        {k.waiting
          ? "The mouthful waits above the inlet. Compare with usual opening at this second."
          : k.arrived
            ? "The mouthful has arrived. Compare the two inlet settings at Entry."
            : k.place < 0
              ? "The windpipe sits in front of the esophagus. Watch the throat as the airway closes."
              : s.late
                ? "This example delays opening. Watch the wall stretch above the inlet."
                : "The inlet relaxes in advance. The contents can pass straight through."}
      </p>
      <button className="entryMoment" onClick={() => s.seek(249)}>
        Compare at 8.3 s
      </button>
      <p>Illustrative replay before minute zero. The dose counts once.</p>
      <button className="follow" onClick={open}>
        Open stomach at 0:00 →
      </button>
    </div>
  );
}
