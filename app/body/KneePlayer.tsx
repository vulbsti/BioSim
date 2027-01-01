import { useState, useEffect, useMemo } from "react";
import { Pause, Play } from "lucide-react";
import { StrideSignal } from "./HeldStride";
import { kneeInStride, strideProfile } from "./walking";
import { flexionLimit, kneeAt, padTravel } from "../simulation/knee";

export function useBend(
  active: boolean,
  params: URLSearchParams,
  key: string,
  min: number,
  max: number,
  initial: number,
  cycleMs?: number,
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
      if (cycleMs) set(Math.round((bend + (range * (now - start)) / cycleMs) % range));
      else set(Math.round(min + range * (0.5 + 0.5 * Math.cos(phase + ((now - start) * Math.PI) / 2200))));
      id = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(id);
  }, [active, playing]);
  return { bend, playing, seek, toggle: () => run(!playing), query: active ? "&" + key + "=" + bend : "" };
}
export function useKnee(active: boolean, params: URLSearchParams, inStride = false) {
  const k = useBend(active && !inStride, params, "bend", 0, flexionLimit, 58);
  const walk = useBend(active && inStride, params, "walkAt", 0, 1000, 80, 4000 * strideProfile(4).duration);
  const [loaded, load] = useState(params.get("cuff") === "2");
  const step = useMemo(
    () => (active && inStride ? kneeInStride(Math.min(0.99999, walk.bend / 1000)) : undefined),
    [active, inStride, walk.bend],
  );
  const f = useMemo(() => (step ? kneeAt(step.flexion) : kneeAt(k.bend, loaded)), [step, k.bend, loaded]);
  return {
    ...k,
    f,
    load,
    step,
    walk,
    playing: step ? walk.playing : k.playing,
    seek: (angle: number) => {
      if (step) walk.seek(walk.bend);
      else k.seek(angle);
    },
    sit: () => {
      k.seek(Math.round(f.flexion));
      load(false);
    },
    query: step ? walk.query : k.query + (active && loaded ? "&cuff=2" : ""),
  };
}
type Movement = ReturnType<typeof useKnee>;
export function KneePlayer({ s, pads }: { s: Movement; pads?: boolean }) {
  const Icon = s.playing ? Pause : Play;
  if (s.step) {
    const { walk, step } = s;
    return (
      <footer className="swallowPlayer kneeTime kneeWalk">
        <div className="transport">
          <button
            className="pause"
            aria-label={s.playing ? "Pause stride" : "Play stride"}
            onClick={walk.toggle}
          >
            <Icon fill="currentColor" />
          </button>
          <div>
            <b>{Math.round(step.flexion)}°</b>
            <small>Right knee</small>
          </div>
        </div>
        <div className="swallowRail">
          <input
            type="range"
            min={0}
            max={1000}
            value={walk.bend}
            aria-label="Knee in one stride"
            aria-valuetext={
              Math.round(step.phase * 100) +
              "% · " +
              step.event +
              " · " +
              Math.round(step.flexion) +
              " degrees"
            }
            onChange={(e) => walk.seek(+e.target.value)}
          />
          <div>
            <button onClick={() => walk.seek(0)}>Heel</button>
            <button onClick={() => walk.seek(80)}>Load</button>
            <button onClick={() => walk.seek(400)}>Rise</button>
            <button onClick={() => walk.seek(720)}>Swing</button>
          </div>
        </div>
        <div className="readout">
          <b>
            {step.event} · {Math.round(step.phase * 100)}%
          </b>
          <div className="kneeSignal" title="Example electrical activity of the right vastus lateralis">
            <span>Thigh signal</span>
            <StrideSignal channel="quad" t={step.phase} />
          </div>
        </div>
      </footer>
    );
  }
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
      {pads ? (
        <div className="readout">
          <b>Outer rim</b>
          <strong>{padTravel(true, s.f.extension).toFixed(1)} mm back</strong>
        </div>
      ) : (
        <div className="readout">
          <b>Extra torque</b>
          <strong>{s.f.moment.toFixed(1)} N·m</strong>
          <button onClick={() => s.load(!s.f.cuff)}>{s.f.cuff ? "Remove cuff" : "Add 2 kg"}</button>
        </div>
      )}
    </footer>
  );
}
export function KneeStatus({ s, pads }: { s: Movement; pads?: boolean }) {
  if (s.step)
    return (
      <div className="swallowStatus">
        <div>
          <span>Right knee</span>
          <b>{Math.round(s.step.flexion)}°</b>
        </div>
        <div>
          <span>{s.step.event}</span>
          <b>{Math.round(s.step.phase * 100)}%</b>
        </div>
      </div>
    );
  if (pads)
    return (
      <div className="swallowStatus">
        <div>
          <span>Knee flexion</span>
          <b>{s.f.flexion}°</b>
        </div>
        {[true, false].map((outer) => (
          <div key={String(outer)}>
            <span>{outer ? "Outer" : "Inner"} rim · back</span>
            <b>{padTravel(outer, s.f.extension).toFixed(1)} mm</b>
          </div>
        ))}
        <div>Midpoints in this example</div>
      </div>
    );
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
export function KneeCompare({
  s,
  sarcomere = false,
  pads = false,
}: {
  s: Movement;
  sarcomere?: boolean;
  pads?: boolean;
}) {
  if (s.step)
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>One walking step</h3>
        </div>
        <p>
          Compare the bend as the foot takes weight with the bend in swing. Amber follows an example
          electrical recording from the outer thigh. It cannot tell us the force on the joint.
        </p>
        <div className="try">
          <button onClick={() => s.walk.seek(80)}>Taking weight</button>
          <button onClick={() => s.walk.seek(720)}>Swing</button>
        </div>
      </div>
    );
  if (pads)
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>Watch the rims</h3>
        </div>
        <div className="try">
          <button aria-pressed={s.f.flexion === 0} onClick={() => s.seek(0)}>
            Straight
          </button>
          <button aria-pressed={s.f.flexion === flexionLimit} onClick={() => s.seek(flexionLimit)}>
            Bent
          </button>
        </div>
        <p>
          The dashed lines mark both outer edges with the leg straight. Compare the blue outer pad with the
          warmer inner pad.
        </p>
        <p>
          The thigh is hidden. The distances show the middle of each rim in this example. They’re
          illustrative.
        </p>
      </div>
    );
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
