import { useState, useEffect, useMemo } from "react";
import { Pause, Play } from "lucide-react";
import { flexionLimit, kneeAt } from "../simulation/knee";

export function useBend(
  active: boolean,
  params: URLSearchParams,
  key: string,
  min: number,
  max: number,
  initial: number,
) {
  const angle = Number(params.get(key)),
    range = max - min;
  const [bend, set] = useState(() =>
    params.has(key) && Number.isInteger(angle) && angle >= min && angle <= max ? angle : initial,
  );
  const [playing, run] = useState(false);
  function seek(value: number) {
    run(false);
    set(Math.min(max, Math.max(min, value)));
  }
  useEffect(() => {
    if (!active) run(false);
    if (!playing || !active) return;
    const start = performance.now(),
      phase = Math.acos((2 * (bend - min)) / range - 1);
    let id = requestAnimationFrame(tick);
    function tick(now: number) {
      set(Math.round(min + range * (0.5 + 0.5 * Math.cos(phase + ((now - start) * Math.PI) / 2200))));
      id = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(id);
  }, [active, playing]);
  return { bend, playing, seek, toggle: () => run(!playing), query: active ? "&" + key + "=" + bend : "" };
}
export function useKnee(active: boolean, params: URLSearchParams) {
  const k = useBend(active, params, "bend", 0, flexionLimit, 58);
  const [loaded, load] = useState(params.get("cuff") === "2");
  const f = useMemo(() => kneeAt(k.bend, loaded), [k.bend, loaded]);
  return { ...k, f, load, query: k.query + (active && loaded ? "&cuff=2" : "") };
}
type Movement = ReturnType<typeof useKnee>;
export function KneePlayer({ s }: { s: Movement }) {
  const Icon = s.playing ? Pause : Play;
  return (
    <footer className="swallowPlayer kneeTime">
      <div className="transport">
        <button className="pause" title={s.playing ? "Hold knee" : "Move knee"} onClick={s.toggle}>
          <Icon fill="currentColor" />
        </button>
        <div>
          <b>{s.f.flexion}°</b>
          <small>Knee bend</small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={0}
          max={flexionLimit}
          value={s.f.flexion}
          aria-label="Knee flexion"
          aria-valuetext={s.f.flexion + " degrees"}
          onChange={(e) => s.seek(+e.target.value)}
        />
        <div>
          <button onClick={() => s.seek(0)}>Straight</button>
          <button onClick={() => s.seek(45)}>45°</button>
          <button onClick={() => s.seek(flexionLimit)}>Bent</button>
        </div>
      </div>
      <div className="readout">
        <b>Extra torque</b>
        <strong>{s.f.moment.toFixed(1)} N·m</strong>
        <button onClick={() => s.load(!s.f.cuff)}>{s.f.cuff ? "Remove cuff" : "Add 2 kg"}</button>
      </div>
    </footer>
  );
}
export function KneeStatus({ s }: { s: Movement }) {
  return (
    <div className="swallowStatus">
      <div>
        <span>Knee flexion</span>
        <b>{s.f.flexion}°</b>
      </div>
      <div>
        <span>Added mass</span>
        <b>{s.f.cuff} kg</b>
      </div>
      <div>
        <span>Extra torque</span>
        <b>{s.f.moment.toFixed(1)} N·m</b>
      </div>
      <div>
        <span>Horizontal reach</span>
        <b>{s.f.cuff ? (s.f.arm * 100).toFixed(1) + " cm" : "—"}</b>
      </div>
    </div>
  );
}
export function KneeCompare({ s, sarcomere = false }: { s: Movement; sarcomere?: boolean }) {
  return (
    <div className="part comparison">
      <div className="heading">
        <h3>{sarcomere ? "What changes with angle?" : "Seated extension"}</h3>
      </div>
      <div className="try">
        <button aria-pressed={!s.f.cuff} onClick={() => s.load(false)}>
          No cuff
        </button>
        <button aria-pressed={!!s.f.cuff} onClick={() => s.load(true)}>
          2 kg cuff
        </button>
      </div>
      <p>
        {s.f.cuff
          ? "The cuff stays 32 cm along the shin. Gravity pulls down. A longer horizontal reach makes the same weight harder to hold."
          : "Add a cuff, then compare Bent and Straight. Watch how the extra turning force changes."}
      </p>
      <button className="entryMoment" onClick={() => s.seek(s.f.flexion < 41 ? flexionLimit : 0)}>
        {s.f.flexion < 41 ? "Bend the knee" : "Straighten the knee"}
      </button>
      {sarcomere ? (
        <p>
          The slider links one example of filament overlap to the leg pose. The cuff changes the torque
          required to hold that angle. It cannot tell us how many heads are pulling.
        </p>
      ) : (
        <p>
          Only the extra torque from holding the cuff is calculated. The guided movement and muscle shading
          are illustrative. Your earlier experiment is paused.
        </p>
      )}
    </div>
  );
}
