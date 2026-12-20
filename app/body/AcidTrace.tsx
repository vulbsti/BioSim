import { useSyncExternalStore } from "react";
import { junctionAt, duration, type EsophagealInput } from "../simulation/reflux";
import type { SceneClock } from "./SceneReplay";
export function AcidTrace({ input, clock }: { input: EsophagealInput; clock: SceneClock }) {
  useSyncExternalStore(clock.watch, clock.tick);
  return <ProbeReading input={input} t={clock.current} seek={clock.seek} />;
}

export function ProbeReading({
  input,
  t,
  seek,
}: {
  input: EsophagealInput;
  t: number;
  seek: (t: number) => void;
}) {
  const state = junctionAt(input, t);
  const trace = input.trace;
  const kind =
    state.ph === null
      ? "No sample"
      : Math.abs(state.second / trace!.intervalS - Math.round(state.second / trace!.intervalS)) < 1e-6
        ? "Sample"
        : "Between samples";
  const y = (ph: number) => 61 - 8 * ph;
  return (
    <section className="acidTrace" aria-label="Fictional observations">
      <small>
        {trace ? "pH · 5 cm above the sphincter" : (input.symptom ?? "What if the barrier holds?")}
      </small>
      {trace && (
        <>
          <div className="probeValue" aria-live="off">
            <b>{state.ph === null ? "No sample" : state.ph.toFixed(1)}</b>
            <small>
              {state.second.toFixed(1)} s {state.ph !== null ? " · " + kind : ""}
            </small>
          </div>
          <div className="probeSamples">
            <svg viewBox="-3 0 221 64" aria-label="Acidity at one sensor, 0 to 40 seconds">
              <path d="M0 61H200M0 29H200M0 5H200" stroke="currentColor" strokeOpacity=".18" />
              <path d="M160 0h20v61h-20z" fill="currentColor" opacity=".08" />
              {[7, 4, 0].map((n) => (
                <text key={n} fill="currentColor" fontSize="10" x="205" y={y(n) + 3}>
                  {n}
                </text>
              ))}
              <path
                fill="none"
                stroke="#7bcecb"
                strokeWidth="1.75"
                d={trace.values
                  .map((ph, i, a) =>
                    ph === null
                      ? ""
                      : (a[i - 1] == null ? "M" : "L") + (i * trace.intervalS * 200) / duration + " " + y(ph),
                  )
                  .join(" ")}
              />
              {trace.values.map((ph, i) =>
                ph !== null ? (
                  <circle
                    key={i}
                    cx={(i * trace.intervalS * 200) / duration}
                    cy={y(ph)}
                    r={1.85}
                    fill="#8fe1d5"
                  />
                ) : null,
              )}
              <path d={"M" + t * 200 + " 0v61"} stroke="white" opacity=".62" />
              {state.ph !== null && (
                <circle cx={t * 200} cy={y(state.ph)} r="3.9" fill={state.ph < 4 ? "#ffb056" : "#8cf5e1"} />
              )}
            </svg>
            <input
              type="range"
              min={0}
              max={duration}
              step={trace.intervalS}
              value={state.second}
              aria-label="Choose a pH sample"
              aria-valuetext={
                state.second.toFixed(1) +
                " s · " +
                (state.ph === null ? "No sample" : "pH " + state.ph.toFixed(1) + " · " + kind)
              }
              onChange={(e) => seek(+e.currentTarget.value / duration)}
            />
          </div>
          <div className="probeLabels">
            <small>0 s</small>
            <small>Tap a reading</small>
            <small>40 s</small>
          </div>
        </>
      )}
      <span>
        Endoscopy ·{" "}
        {input.finding ? input.finding.extentMm + " mm break before replay" : "No finding supplied"}
      </span>
      <small>Fictional inputs · {trace ? "every 2 s · " : ""}motion illustrated</small>
    </section>
  );
}
