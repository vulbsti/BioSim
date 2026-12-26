import { useState, useEffect, useRef } from "react";
import { batches } from "./receiving";
import { RotateCcw, Play, Pause } from "lucide-react";
import { lastSwallowFrame as end, swallowAt, swallowingBreath } from "./swallow";

export function useSwallow(active: boolean, params: URLSearchParams, motion: boolean) {
  const number = Number(params.get("swallow"));
  const views = ["throat", "oral", "entrance", "follow", "under-folds", "chest", "with-bite"];
  const previous = params.get("fillFrom") ?? "route";
  const at = Number(params.get("filling"));
  const beginFilling = active && params.has("filling") && Number.isInteger(at) && at >= 0 && at <= end;
  const prior = useRef({
    frame: Number.isInteger(number) && number >= 0 && number <= end ? number : 0,
    zone: views.includes(previous) ? previous : "route",
  });
  const [frame, setFrame] = useState(beginFilling ? at : prior.current.frame);
  const [late, delay] = useState(params.get("inlet") === "late");
  const [playing, play] = useState(active && motion && !params.has("swallow") && !beginFilling);
  const [ready, setReady] = useState(false);
  const [zone, setZone] = useState(() => {
    if (beginFilling) return "filling";
    const v = params.get("angle");
    return active && v && views.includes(v) ? v : "route";
  });
  const filling = zone === "filling";
  const [inside, seeInside] = useState(beginFilling && params.get("angle") === "inside-filling");
  function lookAt(name: string) {
    if (name === zone) return;
    if (name === "filling") {
      prior.current = { frame, zone };
      seeInside(zone === "with-bite");
      slow(false);
      setFrame(0);
      play(motion);
    } else if (filling) {
      setFrame(prior.current.frame);
      play(false);
    }
    setZone(name);
  }
  const throat = zone === "throat" || zone === "under-folds";
  const [brief, slow] = useState(false);
  function seek(value: number) {
    play(false);
    slow(false);
    setFrame(value);
  }
  function start(collected = false) {
    seeInside(false);
    setZone(collected ? "follow" : "route");
    setFrame(0);
    slow(false);
    play(motion && !collected);
    delay(false);
  }
  function replayThroat() {
    if (brief && playing) {
      play(false);
      return;
    }
    setFrame(zone === "with-bite" ? 36 : 7);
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
    const fps = brief ? 15 : filling ? 22 : 30,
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
  }, [active, playing, ready, brief, filling]);
  function toggle() {
    if (frame === end) setFrame(0);
    play(!playing);
  }
  const phase = swallowAt((filling ? end : frame) / 30, late);
  return {
    frame,
    filling,
    arrive() {
      // A shortcut to the local replay must leave the body clock alone.
      if (!filling) prior.current = active ? { frame, zone } : { frame: end, zone: "route" };
      setZone("filling");
      seeInside(true);
      slow(false);
      setFrame(motion ? end / 2 - 15 : end / 2);
      play(motion);
    },
    inside: filling && inside,
    seeInside,
    previous: prior.current.zone,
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
    query: active
      ? "&swallow=" +
        (filling ? prior.current.frame + "&filling=" + frame + "&fillFrom=" + prior.current.zone : frame) +
        (late ? "&inlet=late" : "")
      : "",
  };
}
type Replay = ReturnType<typeof useSwallow>;
export function SwallowPlayer({ s, water, collect }: { s: Replay; water: boolean; collect: () => void }) {
  const ride = water && s.zone === "with-bite";
  const byGate = ride && s.frame >= 36 && s.frame <= 84;
  const PlayIcon = s.playing ? Pause : s.frame === end ? RotateCcw : Play;
  if (s.filling) {
    const item = water ? "sip" : "bite",
      full = water ? "drink" : "meal";
    const step = end / (batches - 1),
      next = Math.floor(s.frame / step + 0.5) + 0.5;
    return (
      <footer className="swallowPlayer">
        <div className="transport">
          <button className="pause" title={s.playing ? "Pause filling" : "Play filling"} onClick={s.toggle}>
            <PlayIcon fill={s.frame === end ? "none" : "currentColor"} />
          </button>
          <div>
            <b>{Math.round((100 * s.frame) / end)}%</b>
            <small>Filling replay</small>
          </div>
        </div>
        <div className="swallowRail">
          <input
            type="range"
            min="0"
            max={end}
            aria-label="Stomach filling"
            value={s.frame}
            aria-valuetext={Math.round((100 * s.frame) / end) + "% through the illustration"}
            onChange={(e) => s.seek(+e.target.value)}
          />
          <div>
            <button onClick={() => s.seek(0)}>One {item}</button>
            <button onClick={() => s.seek(end)}>Full {full}</button>
          </div>
        </div>
        <div className="readout">
          <b>{s.frame === end ? "Full " + full : "Before minute zero"}</b>
          <button
            className="lagToggle"
            onClick={() => s.seek(next * step < end ? Math.round(next * step) : Math.round(step / 2))}
          >
            {next * step < end ? "Next" : "First"} arrival
          </button>
        </div>
      </footer>
    );
  }
  return (
    <footer
      className="swallowPlayer"
      data-breathing={s.zone === "chest" || s.zone === "route" ? s.phase.breathing.label : undefined}
    >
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
              ride ? (["Air ring", 58] as const) : (["Throat", 42] as const),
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
        <b>{byGate && s.frame >= 50 && s.frame <= 62 ? "Water around air" : s.phase.phase}</b>
        {byGate ? (
          <>
            <strong>Upper gate</strong>
            <button className="lagToggle" onClick={s.replayThroat}>
              {s.brief && s.playing ? "Pause" : "Slow replay"}
            </button>
          </>
        ) : s.zone === "chest" ? (
          <>
            <strong>{s.phase.breathing.label === "Paused" ? "Breath held" : s.phase.breathing.label}</strong>
            <button
              className="lagToggle"
              onClick={() => s.seek(s.phase.breathing.label === "Paused" ? 84 : 42)}
            >
              {s.phase.breathing.label === "Paused" ? "After swallow" : "Breathing pause"}
            </button>
          </>
        ) : s.throat ? (
          <>
            <strong>{s.phase.cords > 0.99 ? "Folds together" : "Folds apart"}</strong>
            <button className="lagToggle" onClick={() => s.seek(s.phase.cords > 0.99 ? 7 : 42)}>
              {s.phase.cords > 0.99 ? "Before closure" : "During closure"}
            </button>
          </>
        ) : (
          <>
            <strong>
              {s.zone === "route" && s.phase.breathing.label === "Paused"
                ? "Breath held"
                : s.late
                  ? "Late opening"
                  : "Usual opening"}
            </strong>
            {s.frame === end ? (
              <button className="lagToggle" onClick={collect}>
                See filling →
              </button>
            ) : (
              <button className="lagToggle" onClick={() => s.compare(!s.late)}>
                {s.late ? "Try usual" : "Try late opening"}
              </button>
            )}
          </>
        )}
      </div>
    </footer>
  );
}
export function SwallowStatus({ s }: { s: Replay }) {
  const k = s.phase;
  if (s.filling)
    return (
      <div className="swallowStatus">
        <div>
          Stomach<b>{s.frame === end ? "Received" : s.frame ? "Filling" : "First mouthful"}</b>
        </div>
        <div>
          Outlet flow<b>Starts later</b>
        </div>
      </div>
    );
  return (
    <div className="swallowStatus">
      {(
        [
          [
            "Airway",
            k.airway > 0.7 ? "Protected" : k.cords > 0 ? (s.frame < 30 ? "Closing" : "Opening") : "Open",
          ],
          ...(s.zone === "route" || s.zone === "chest" ? [["Breathing", k.breathing.label]] : []),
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
const airHeight = (frame: number) => 35 - 31 * swallowingBreath(frame / 30).fill;
const volumeLine = Array.from(
  { length: end + 1 },
  (_, i) => (i ? "L" : "M") + i + " " + airHeight(i).toFixed(2),
).join("");
function BreathTrace({ frame }: { frame: number }) {
  return (
    <div className="heldBreath">
      <span>Lung expansion</span>
      <span>Pause</span>
      <svg
        aria-label="Illustrated lung expansion with a pause during the swallow"
        role="img"
        viewBox="0 0 330 40"
      >
        <rect x="24.6" width="37.05" y="0" height="40" rx="4" fill="#fbb67d" opacity=".21" />
        <path d={volumeLine} fill="none" stroke="currentColor" strokeWidth="2.5" />
        <line x1={frame} y1="0" x2={frame} y2="40" stroke="#ebfffd" opacity=".65" />
        <circle cx={frame} cy={airHeight(frame)} r="4.7" fill="#fff" />
      </svg>
    </div>
  );
}
export function SwallowCompare({ s, open, collect }: { s: Replay; open: () => void; collect: () => void }) {
  if (s.filling)
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>Making room</h3>
        </div>
        <p>
          Watch the upper wall expand as each portion enters. Tap the folds or contents to pause and inspect
          them.
        </p>
        <p>
          The gaps between swallows are compressed. The size and number of portions are illustrative. The full
          amount enters the experiment once at 0:00.
        </p>
        <button className="follow" onClick={open}>
          Open stomach at 0:00 →
        </button>
      </div>
    );
  const k = s.phase;
  if (s.zone === "chest")
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>Air and food</h3>
        </div>
        <div className="try">
          <button aria-pressed={s.frame === 6} onClick={() => s.seek(6)}>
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
          {k.breathing.label === "Paused"
            ? "The airway closes briefly. Watch the diaphragm hold still while the mouthful passes behind the windpipe."
            : s.frame < 30
              ? "Air flows out along the branching tubes. Watch for a brief pause as the mouthful reaches the throat."
              : "The airway opens again. In this example breathing resumes before the mouthful reaches the stomach."}
        </p>
        <button className="entryMoment" onClick={s.replayThroat}>
          {s.brief && s.playing ? "Pause here" : "Replay slowly"}
        </button>
        <BreathTrace frame={s.frame} />
        <button className="follow" onClick={open}>
          Open stomach at 0:00 →
        </button>
      </div>
    );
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
      <p>One mouthful before minute zero. The dose counts once.</p>
      <button className="entryMoment" onClick={collect}>
        Watch the stomach fill →
      </button>
      <button className="follow" onClick={open}>
        Open stomach at 0:00 →
      </button>
    </div>
  );
}
