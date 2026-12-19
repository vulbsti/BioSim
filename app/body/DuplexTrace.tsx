import { useSyncExternalStore } from "react";
import {
  duplexAt,
  traceSeconds,
  pairFor,
  releaseAt,
  sampleDuplex,
  type ValveView,
} from "../simulation/duplex";
import type { SceneClock } from "./SceneReplay";

const name = (i: number) => (i ? "B" : "A");
const tone = (i: number) => (i ? "#f3b36a" : "#6fd5e7");
const direction = (s: number | null | undefined) =>
  s == null ? "Unknown" : s > 0.01 ? "Toward heart" : s < -0.01 ? "Back to calf" : "At zero";
const point = (t: number, v: number) => [(t / traceSeconds) * 220, 42 - 2.8 * v] as const;
export function DuplexTrace({ clock, mode }: { clock: SceneClock; mode: ValveView }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const now = duplexAt(mode, clock.current),
    at = now.seconds;
  const traces = pairFor(mode);
  return (
    <section className="duplexTrace" aria-label="Signed venous velocity">
      <small>
        Velocity · cm/s <b>Reverse so far</b>
      </small>
      {traces.map((s, i) => {
        const v = i ? now.b : now.a;
        const code = name(i);
        const points = s.values.map(([t, u]) => (u === null ? "" : point(t, u).join(","))).join(" ");
        return (
          <div
            key={code}
            data-record={code}
            data-known={!!v}
            className={mode === (i ? "a" : "b") ? "dim" : ""}
          >
            <div className="velNumber">
              <b style={{ color: tone(i) }}>{code}</b>
              <span>{v ? (v.speed > 0 ? "+" : "") + v.speed.toFixed(1) : "—"}</span>
              <small>{direction(v?.speed)}</small>
              <strong>{v ? v.backward.toFixed(2) + " s" : "Unknown"}</strong>
            </div>
            <button
              className="traceSeek"
              type="button"
              aria-label={"Seek trace " + code + " · Enter for release"}
              title="Pick a time on the trace"
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                clock.seek(e.detail ? (e.clientX - box.left) / box.width : releaseAt / traceSeconds);
              }}
            >
              <svg
                preserveAspectRatio="none"
                viewBox="0 0 220 61"
                aria-label={"Recording " + code + " · " + direction(v?.speed)}
              >
                <path d="M0 42 H220" stroke="#8291a4" opacity=".6" />
                <path
                  d={"M" + point(releaseAt, 0)[0] + " 0 V61"}
                  stroke="#bbced9"
                  opacity=".6"
                  strokeDasharray="2 3"
                />
                {mode === "missing" && i === 1 && (
                  <rect
                    x={point(releaseAt, 0)[0]}
                    y="1"
                    width={220 - point(releaseAt, 0)[0]}
                    height="59"
                    fill="#627688"
                    opacity=".16"
                  />
                )}
                <polyline
                  points={points}
                  strokeWidth="2"
                  stroke={tone(i)}
                  fill="none"
                  strokeLinejoin="round"
                />
                <path d={"M" + point(at, 0)[0] + " 0 V61"} stroke="#f1f4ed" opacity=".84" />
                {v && (
                  <circle
                    r="3.6"
                    cx={point(at, v.speed)[0]}
                    cy={point(at, v.speed)[1]}
                    fill={tone(i)}
                    stroke="#fff"
                  />
                )}
              </svg>
            </button>
          </div>
        );
      })}
      <small>
        <span>0 s</span>
        <span>Release</span>
        <span>2.5 s</span>
      </small>
    </section>
  );
}
export function DuplexNow({ time, mode }: { time: number; mode: ValveView }) {
  const now = duplexAt(mode, time);
  return (
    <div className="duplexNow">
      {[now.a, now.b].map((v, i) => (
        <span key={i}>
          <b style={{ color: tone(i) }}>{name(i)}</b>
          {direction(v?.speed)}
        </span>
      ))}
    </div>
  );
}
export function LocalRecord({ mode }: { mode: ValveView }) {
  const rows = pairFor(mode);
  return (
    <section className="duplexRecord">
      <h3>Behind the right knee</h3>
      <p>
        These two fictional Doppler velocity recordings have a separate clock. A calf compression ends at{" "}
        {releaseAt.toFixed(2)} s. Positive velocity points toward the heart.
      </p>
      <dl>
        {rows.map((s, i) => {
          const result = sampleDuplex(s, traceSeconds);
          return (
            <div key={i}>
              <dt>
                {name(i)} · Reverse flow<small>{s.site} · cm/s</small>
              </dt>
              <dd>{result ? result.backward.toFixed(2) + " s" : "Unknown"}</dd>
            </div>
          );
        })}
      </dl>
      <p>
        These supplied values describe the local test. Leaflet motion is illustrated. The records do not
        change whole-body circulation.
      </p>
      <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5220199/" target="_blank" rel="noreferrer">
        Reading a Doppler trace ↗
      </a>
    </section>
  );
}
