import { useState } from "react";
import { phaseLabel, stride, wrap } from "./walking";

/** Move the held walking example independently of the experiment clock. */
export function HeldStride({ at, left, move }: { at: number; left: boolean; move: (t: number) => void }) {
  const [t, show] = useState(at);
  const side = left ? "Left" : "Right";
  const leg = stride(4, t)[left ? "left" : "right"];
  const bend = Math.round((leg.knee * 180) / Math.PI);
  const event = phaseLabel(4, wrap(t + (left ? 0.5 : 0)));
  const pct = Math.round(t * 100);
  return (
    <label
      className="strideRange"
      title={"One illustrative 4 km/h stride. " + side + " knee bend in the animated pose."}
    >
      <span>
        Stride <b>{pct}%</b>
      </span>
      <input
        type="range"
        aria-label="Move through one stride"
        min="0"
        max="1000"
        step="1"
        value={Math.round(t * 1000)}
        aria-valuetext={pct + "% · " + event + " · " + side + " knee " + bend + "°"}
        onChange={(e) => {
          const v = Math.min(0.99999, e.currentTarget.valueAsNumber / 1000);
          show(v);
          move(v);
        }}
      />
      <span>
        {side} knee <b>{bend}°</b>
      </span>
      <em>{event}</em>
    </label>
  );
}
