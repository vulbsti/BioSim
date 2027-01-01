import { Play, Pause, ChevronRight } from "lucide-react";
import { inRightLeg } from "./movement";
import { inArm } from "./elbowStudy";
import { useEffect, useRef, useState } from "react";
import { phaseLabel, stride, wrap, walkingSignal, signalIntensity, strideProfile } from "./walking";

export function StrideSignal({
  channel,
  t,
  left = false,
}: {
  channel: NonNullable<ReturnType<typeof walkingSignal>>;
  t: number;
  left?: boolean;
}) {
  const graph = (p: number) => 36 - 33 * signalIntensity(channel, p, left);
  const pct = Math.round(t * 100);
  return (
    <svg
      viewBox="0 0 100 40"
      role="img"
      aria-label={"Surface electrical signal at " + pct + "% of the stride"}
    >
      <path d="M0 36H100" stroke="#496270" />
      <polyline
        fill="none"
        stroke="#ffbc5f"
        strokeWidth="2"
        points={Array.from({ length: 101 }, (_, i) => i + "," + graph(i / 100).toFixed(2)).join(" ")}
      />
      <path d={"M" + t * 100 + " 0V40"} stroke="#f1fafa" />
      <circle cx={100 * t} cy={graph(t)} r="3" fill="#fff0cc" />
    </svg>
  );
}

/** Move the held walking example independently of the experiment clock. */
export function HeldStride({
  at,
  left,
  id,
  move,
  holdTime,
  enabled,
  inspectKnee,
}: {
  at: number;
  left: boolean;
  id: string;
  move: (t: number) => void;
  holdTime: () => void;
  enabled: boolean;
  inspectKnee?: (at: number) => void;
}) {
  const [t, show] = useState(at);
  const [playing, play] = useState(false);
  const cursor = useRef(at);
  const advance = useRef(move);
  advance.current = move;
  useEffect(() => {
    if (!playing) return;
    if (!enabled) {
      play(false);
      return;
    }
    let frame = 0,
      last = performance.now();
    const tick = (now: number) => {
      // Slow one walking cycle to a quarter of the demonstration
      // speed. Never catch up for time spent in a background tab.
      const dt = Math.min(140, now - last);
      if (dt >= 24) {
        cursor.current = wrap(cursor.current + dt / (4000 * strideProfile(4).duration));
        show(cursor.current);
        advance.current(cursor.current);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, enabled]);
  const side = left ? "Left" : "Right";
  const leg = stride(4, t)[left ? "left" : "right"];
  const bend = Math.round((leg.knee * 180) / Math.PI);
  const arm = !!inArm(id);
  // Knee angles belong to the reference leg. Keep a whole-body phase
  // for a selection such as a vocal fold or a muscle around the eye.
  const lower = !!inRightLeg(id.replace(/M$/, "")) || !!walkingSignal(id);
  const cycle = wrap(t + (left ? 0.5 : 0)),
    wave = Math.cos(2 * Math.PI * (cycle - 0.035));
  const event = arm
    ? wave > 0.55
      ? "Arm back"
      : wave < -0.55
        ? "Arm forward"
        : "Passing hip"
    : lower
      ? phaseLabel(4, cycle)
      : "Walking pose";
  const pct = Math.round(t * 100);
  function seek(to: number) {
    play(false);
    cursor.current = to;
    show(to);
    move(to);
  }
  const channel = walkingSignal(id);
  const track = channel ? strideProfile(4)[channel] : null;
  const phase = (at: number) =>
    track ? ((track.indexOf(at) + (left ? track.length / 2 : 0)) % track.length) / track.length : 0;
  const peak = track ? phase(Math.max(...track)) : 0;
  const low = track ? phase(Math.min(...track)) : 0;
  const high = Math.abs(peak - t) < 0.003;
  return (
    <>
      {channel && track && (
        <div
          className="walkingTrace"
          role="group"
          aria-label="Walking muscle signal"
          title="Amber follows example electrical activity measured over the muscle. The left side mirrors the right."
        >
          <span>{left ? "Mirrored" : "Example"} signal</span>
          <StrideSignal channel={channel} t={t} left={left} />
          <button type="button" onClick={() => seek(high ? low : peak)}>
            {high ? "Show low" : "Show peak"}
          </button>
        </div>
      )}
      <div
        className="strideRange"
        title={
          "One illustrative 4 km/h stride. " +
          (arm
            ? side + " arm swing."
            : lower
              ? side + " knee bend in the animated pose."
              : "Whole-body timing.")
        }
      >
        <button
          type="button"
          className="stridePlay"
          aria-pressed={playing}
          aria-label={playing ? "Pause stride" : "Play stride"}
          title="Replay a stride at quarter speed, holding the experiment clock"
          onClick={() => {
            if (!playing) holdTime();
            play(!playing);
          }}
        >
          {playing ? (
            <Pause size={10} fill="currentColor" aria-hidden />
          ) : (
            <Play size={10} fill="currentColor" aria-hidden />
          )}
          {playing ? "Hold" : "Stride"}
        </button>
        <span>
          <b>{pct}%</b>
        </span>
        <input
          type="range"
          aria-label="Move through one stride"
          min="0"
          max="1000"
          step="1"
          value={Math.round(t * 1000)}
          aria-valuetext={
            pct +
            "% · " +
            event +
            (arm ? " · " + side + " arm" : lower ? " · " + side + " knee " + bend + "°" : "")
          }
          onPointerDown={() => play(false)}
          onChange={(e) => {
            const v = Math.min(0.99999, e.currentTarget.valueAsNumber / 1000);
            seek(v);
          }}
        />
        {inspectKnee ? (
          <button
            type="button"
            className="inspectStep"
            aria-label="Inspect knee in stride"
            onClick={() => {
              play(false);
              inspectKnee(cursor.current);
            }}
          >
            Right knee{" "}
            <b>
              {bend}° <ChevronRight size={11} aria-hidden />
            </b>
          </button>
        ) : (
          <span>
            {arm || lower ? side + " " : "4 km/h"}
            {arm || lower ? (
              arm ? (
                "arm"
              ) : (
                <>
                  knee <b>{bend}°</b>
                </>
              )
            ) : null}
          </span>
        )}
        <em>{event}</em>
      </div>
    </>
  );
}
