import { useState, useMemo } from "react";
import { focusAt } from "../simulation/focus";

export function useLens(pupil: number, query: URLSearchParams) {
  const [near, toggle] = useState(query.get("object") !== "far");
  const a = Number(query.get("lens"));
  const [setting, set] = useState(Number.isInteger(a) && a >= 0 && a <= 100 ? a : 0);
  const f = useMemo(() => focusAt(near, setting, pupil), [near, setting, pupil]);
  return {
    near,
    toggle,
    setting,
    set,
    f,
    match: () => set(near ? 100 : 0),
    query: `&object=${near ? "near" : "far"}&lens=${setting}`,
  };
}
export type Lens = ReturnType<typeof useLens>;
export function TargetDistance({ s }: { s: Lens }) {
  return (
    <>
      <button className="depthBack" aria-pressed={s.near} onClick={() => s.toggle(true)}>
        Near · 25 cm
      </button>
      <button className="depthBack" aria-pressed={!s.near} onClick={() => s.toggle(false)}>
        Far
      </button>
      <button className="depthBack" onClick={s.match}>
        Focus
      </button>
    </>
  );
}
export function FocusStatus({ s }: { s: Lens }) {
  return (
    <div className="swallowStatus">
      {[
        ["Right pupil", s.f.pupilDiameter.toFixed(1) + " mm"],
        ["Lens power", s.f.power.toFixed(1) + " D"],
        ["Light meets", s.f.result],
        ["Blur diameter", Math.round(s.f.blur * 1000) + " µm"],
      ].map(([k, v]) => (
        <div key={k}>
          <span>{k}</span>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}
export function FocusCompare({ s }: { s: Lens }) {
  return (
    <div className="part comparison eyeCompare">
      <div className="heading">
        <h3>Target distance</h3>
      </div>
      <div className="try">
        <button aria-pressed={s.near} onClick={() => s.toggle(true)}>
          25 cm
        </button>
        <button aria-pressed={!s.near} onClick={() => s.toggle(false)}>
          Far away
        </button>
      </div>
      <p>
        {s.f.blur < 1e-5
          ? "The lens is matched to the target. Move the target without touching the lens. Where do the rays meet now?"
          : s.near
            ? "The rays are still coming together at the retina. Round the lens to bring the focus forward."
            : "Rays cross too early and spread out again. Flatten the lens to move the focus back."}
      </p>
      <button className="entryMoment" onClick={s.match}>
        Match the lens
      </button>
      <p>
        Two ideal refracting surfaces. The preview enlarges geometric blur. Pupil size stays fixed at the
        chosen moment. No diffraction or eye turning.
      </p>
    </div>
  );
}
// A bright test pattern on a 1 mm field at the retina. Approximate the
// second moment of a defocus disc with a Gaussian (sigma = radius/2).
export function LensPlayer({ s }: { s: Lens }) {
  return (
    <footer className="lensPlayer">
      <div className="retinal">
        <svg viewBox="0 0 100 68" aria-label="Magnified retinal detail" role="img">
          <g style={{ filter: "blur(" + s.f.blur * 25 + "px)" }} fill="#ffdf99">
            <path d="M21 10h32v8H30v12h19v8H30v12h23v8H21z" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={59 + i * 5} y="10" width="2" height="48" />
            ))}
          </g>
        </svg>
        <span>
          Retina<b>{s.f.result}</b>
        </span>
      </div>
      <div className="swallowRail">
        <input
          aria-label="Lens rounding"
          aria-valuetext={s.f.power.toFixed(1) + " dioptres"}
          type="range"
          min={0}
          max={100}
          value={s.setting}
          onChange={(e) => s.set(+e.target.value)}
        />
        <div>
          <button onClick={() => s.set(0)}>Flatter</button>
          <b>Lens · {s.f.power.toFixed(1)} D</b>
          <button onClick={() => s.set(100)}>Rounder</button>
        </div>
      </div>
      <div className="readout">
        <b>Blur diameter</b>
        <strong>{Math.round(s.f.blur * 1000)} µm</strong>
      </div>
    </footer>
  );
}
