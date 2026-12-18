import { useState, useMemo, useEffect } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { pupilAt, endOfPulse, type Eye, type Block } from "../simulation/lightResponse";

export function usePupils(active: boolean, query: URLSearchParams, motion: boolean) {
  const q = Number(query.get("light"));
  const [time, setTime] = useState(
    query.has("light") && Number.isInteger(q) && q >= 0 && q <= endOfPulse ? q : 1300,
  );
  const [side, point] = useState<Eye>(query.get("lamp") === "left" ? "left" : "right");
  const [block, interrupt] = useState<Block>(
    query.get("stop") === "input" ? "input" : query.get("stop") === "return" ? "return" : "none",
  );
  const [playing, play] = useState(false);
  const f = useMemo(() => pupilAt(time, side, block), [time, side, block]);
  function seek(t: number) {
    setTime(t);
    play(false);
  }
  function start() {
    setTime(motion ? 0 : 1400);
    play(motion);
  }
  useEffect(() => {
    if (!active) play(false);
    if (!active || !playing) return;
    const start = performance.now() - time * 2;
    let frame = requestAnimationFrame(step);
    function step(now: number) {
      const value = Math.min(endOfPulse, Math.max(0, Math.round((now - start) / 10) * 5));
      setTime(value);
      if (value === endOfPulse) play(false);
      else frame = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(frame);
  }, [active, playing]);
  return {
    f,
    playing,
    seek,
    start,
    toggle() {
      if (time === endOfPulse) setTime(0);
      play(!playing);
    },
    point(s: Eye) {
      point(s);
      play(false);
    },
    compare(b: Block) {
      interrupt(b);
      play(false);
    },
    query: active
      ? "&light=" + time + (side === "left" ? "&lamp=left" : "") + (block !== "none" ? "&stop=" + block : "")
      : "",
  };
}
type Pupils = ReturnType<typeof usePupils>;
export function PupilPlayer({ s }: { s: Pupils }) {
  const f = s.f;
  const Icon = s.playing ? Pause : f.time === endOfPulse ? RotateCcw : Play;
  return (
    <footer className="swallowPlayer kneeTime reflexTime pupilTime">
      <div className="transport">
        <button
          className="pause"
          title={s.playing ? "Pause light reflex" : "Play light reflex"}
          onClick={s.toggle}
        >
          <Icon fill={f.time === endOfPulse ? "none" : "currentColor"} />
        </button>
        <div>
          <b>{(f.time / 1000).toFixed(2)} s</b>
          <small>Half speed</small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={0}
          max={endOfPulse}
          step={5}
          value={f.time}
          aria-label="Light reflex replay"
          aria-valuetext={f.time + " milliseconds"}
          onChange={(e) => s.seek(+e.target.value)}
        />
        <div>
          {(
            [
              ["Dark", 0],
              ["Light", 300],
              ["Signal", 490],
              ["Narrow", 1450],
              ["Off", 1850],
              ["Recover", 4400],
            ] as const
          ).map(([name, time]) => (
            <button key={name} onClick={() => s.seek(time)} aria-label={"Light at " + time + " ms"}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="readout">
        <b>{f.lamp ? (f.lit === "right" ? "Right lit" : "Left lit") : "Dim"}</b>
        <strong>
          R {f.right.diameter.toFixed(1)} · L {f.left.diameter.toFixed(1)} mm
        </strong>
        <button onClick={s.start}>Repeat light</button>
      </div>
    </footer>
  );
}
export function PupilStatus({ s }: { s: Pupils }) {
  const f = s.f;
  return (
    <div className="swallowStatus">
      {[
        ["Light", f.lamp ? f.lit + " eye" : "Dim"],
        ["Right pupil", f.right.diameter.toFixed(1) + " mm"],
        ["Left pupil", f.left.diameter.toFixed(1) + " mm"],
        ["Right opening", Math.round(f.right.opening * 100) + "% of dim"],
      ].map(([name, value]) => (
        <div key={name}>
          <span>{name}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
export function PupilCompare({ s, inside, view }: { s: Pupils; inside: boolean; view: () => void }) {
  const f = s.f;
  return (
    <div className="part comparison eyeCompare">
      <div className="heading">
        <h3>Interrupt the right side</h3>
      </div>
      <div className="try">
        {(["none", "input", "return"] as const).map((b) => (
          <button key={b} aria-pressed={f.block === b} onClick={() => s.compare(b)}>
            {b === "none" ? "Intact" : b === "input" ? "No input" : "No return"}
          </button>
        ))}
      </div>
      <p>
        {f.block === "none"
          ? "Shine light in either eye. After a short delay both openings narrow. Turn off one connection to see how they differ."
          : f.block === "input"
            ? f.lit === "right"
              ? "The lit eye sends no signal. Neither pupil narrows. Try the left light."
              : "The left eye can still send a signal to both sides. Both pupils respond."
            : "The signal reaches the brain from either side. Only the left iris receives the return command."}
      </p>
      <button className="entryMoment" onClick={() => s.seek(1450)}>
        Compare at 1.45 s
      </button>
      <p>Illustrative pulse and diameters. Right and left belong to the person facing you.</p>
      <button className="follow" onClick={view}>
        {inside ? "See pupils" : "See the circuit"} →
      </button>
    </div>
  );
}
