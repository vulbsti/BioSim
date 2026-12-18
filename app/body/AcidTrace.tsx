import { useSyncExternalStore } from "react";
import { junctionAt, duration, type EsophagealInput } from "../simulation/reflux";
import type { SceneClock } from "./SceneReplay";
export function AcidTrace({ input, clock }: { input: EsophagealInput; clock: SceneClock }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const t = clock.current;
  const state = junctionAt(input, t);
  const trace = input.trace;
  const y = (ph: number) => 61 - 8 * ph;
  return (
    <section className="acidTrace" aria-label="Fictional observations">
      <small>
        {trace ? "pH · 5 cm above the sphincter" : (input.symptom ?? "What if the barrier holds?")}
      </small>
      {trace && (
        <>
          <b>{state.ph === null ? "No sample" : state.ph.toFixed(1)}</b>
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
            <path d={"M" + t * 200 + " 0v61"} stroke="white" opacity=".62" />
            {state.ph !== null && (
              <circle cx={t * 200} cy={y(state.ph)} r="3.9" fill={state.ph < 4 ? "#ffb056" : "#8cf5e1"} />
            )}
          </svg>
          <small>0–40 s · Samples every 2 s, joined across consecutive readings</small>
        </>
      )}
      <span>Endoscopy · {input.finding ? "9 mm break, lower esophagus" : "No finding supplied"}</span>
      <small>Fictional inputs · motion illustrated</small>
    </section>
  );
}
