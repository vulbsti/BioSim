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
  const [zone, lookAt] = useState(() => {
    const v = params.get("angle");
    return active && v && ["throat", "oral", "entrance", "follow", "under-folds"].includes(v) ? v : "route";
  });
  const throat = zone === "throat" || zone === "under-folds";
  const [brief, slow] = useState(false);
  function seek(value: number) {
    play(false);
    slow(false);
    setFrame(value);
  }
  function start() {
    setFrame(0);
    slow(false);
    play(motion);
    delay(false);
  }
  function replayThroat() {
    if (brief && playing) {
      play(false);
      return;
    }
    setFrame(7);
    slow(true);
    play(true);
  }
  useEffect(() => {
    if (!active) {
      play(false);
      slow(false);
      lookAt("route");
    }
  }, [active]);
  useEffect(() => {
    if (!playing || !active || !ready) return;
    const fps = brief ? 15 : 30,
      last = brief ? 84 : end;
    const start = performance.now() - (frame * 1000) / fps;
    let req = requestAnimationFrame(tick);
    function tick(t: number) {
      const i = Math.max(0, Math.round(((t - start) * fps) / 1000));
      setFrame(Math.min(i, last));
      if (i >= last) {
        play(false);
        slow(false);
      } else req = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(req);
  }, [active, playing, ready, brief]);
  function toggle() {
    if (frame === end) setFrame(0);
    play(!playing);
  }
  const phase = swallowAt(frame / 30, late);
  return {
    frame,
    zone,
    lookAt,
    throat,
    playing,
    brief,
    replayThroat,
    seek,
    start,
    late,
    compare: (delayed: boolean) => {
      delay(delayed);
      slow(false);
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
          <small>{s.brief ? "Half speed" : "One swallow"}</small>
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
        {s.throat ? (
          <>
            <strong>{s.phase.cords > 0.99 ? "Folds together" : "Folds apart"}</strong>
            <button className="lagToggle" onClick={() => s.seek(s.phase.cords > 0.99 ? 7 : 42)}>
              {s.phase.cords > 0.99 ? "Before closure" : "During closure"}
            </button>
          </>
        ) : (
          <>
            <strong>{s.late ? "Late opening" : "Usual opening"}</strong>
            <button className="lagToggle" onClick={() => s.compare(!s.late)}>
              {s.late ? "Try usual" : "Try late opening"}
            </button>
          </>
        )}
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
          [
            "Airway",
            k.airway > 0.7 ? "Protected" : k.cords > 0 ? (s.frame < 30 ? "Closing" : "Opening") : "Open",
          ],
          [
            "Upper gate",
            k.upper > 0.9 ? "Open" : k.upper > 0.05 ? (s.frame < 52 ? "Opening" : "Closing") : "Closed",
          ],
          s.throat
            ? ["Vocal folds", k.cords > 0.99 ? "Together" : "Apart"]
            : ["Stomach inlet", k.open > 0.5 ? "Relaxed" : "Closed"],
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
  if (s.throat)
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>Protecting the airway</h3>
        </div>
        <div className="try">
          <button aria-pressed={s.frame === 7} onClick={() => s.seek(7)}>
            Before
          </button>
          <button aria-pressed={s.frame === 42} onClick={() => s.seek(42)}>
            During
          </button>
          <button aria-pressed={s.frame === 84} onClick={() => s.seek(84)}>
            After
          </button>
        </div>
        <p>
          {s.frame < 12
            ? "The airway is open. The upper gate behind it is closed."
            : s.frame < 30
              ? "The vocal folds draw together as the voice box rises."
              : s.frame < 57
                ? "The epiglottis bends over the voice box and the vocal folds meet. The mouthful passes behind them."
                : s.frame < 75
                  ? "The upper gate lets the mouthful through. The folds part again as the voice box lowers."
                  : "Air can pass again. Choose Slow replay to see the closure at half speed."}
        </p>
        <button className="entryMoment" onClick={() => s.seek(31)}>
          See the folds meet
        </button>
        <p>Timing and tissue motion are illustrative.</p>
        <button className="follow" onClick={s.replayThroat}>
          {s.brief && s.playing ? "Pause here" : "Replay closure slowly"}
        </button>
      </div>
    );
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
