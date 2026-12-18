import { pumpPhase } from "./rhythm";
import { useState } from "react";
import type { Frame } from "./model";
import type { HeartCycle } from "../simulation/heart";
import { useCycle, type CycleResult } from "./Heartbeat";
import { transport } from "./beat";

// Align both snippets at sinus node firing. They repeat one
// calculated cycle at the selected minute, at its own heart rate.
export function aorticStrip(c: HeartCycle) {
  const hz = c.point.heartRate / 60;
  return Array.from(
    { length: 361 },
    (_, i) => transport(c, "aortic", pumpPhase((i / 120) * hz, c.point.heartRate)).flux,
  );
}
export function RateComparison({ held, usual }: { held: Frame; usual: Frame }) {
  const [one, setOne] = useState<CycleResult>(),
    [two, setTwo] = useState<CycleResult>();
  useCycle(true, held, setOne);
  useCycle(true, usual, setTwo);
  const ready = one?.source === held && two?.source === usual;
  const waves = ready ? [aorticStrip(one.cycle), aorticStrip(two.cycle)] : [];
  const top = ready ? Math.max(1, ...waves[0], ...waves[1]) : 1;
  const name = ["Steady release", "Usual release"];
  return (
    <div className="pulsePair" aria-busy={!ready}>
      <div className="beatSpan">Aortic flow over 3 seconds</div>
      {[held, usual].map((f, j) => {
        const bpm = Math.round(f.heartRate);
        const y = waves[j]
          ?.map((v, i) => ((i * 2) / 3).toFixed(2) + "," + (22 - (v / top) * 20).toFixed(2))
          .join(" ");
        return (
          <div className="rateRow" key={j}>
            <div className="ends">
              <span>{name[j]}</span>
              <b>{bpm} bpm</b>
            </div>
            <svg
              role="img"
              aria-label={
                name[j] +
                " · " +
                bpm +
                " beats per minute · " +
                Math.round(60000 / bpm) +
                " milliseconds per beat"
              }
              viewBox="0 0 240 24"
              preserveAspectRatio="none"
            >
              <path d="M0,22.5H240 M80,22V0 M160,22V0" stroke="#3c4f60" fill="none" />
              {y && (
                <>
                  <polygon points={"0,22 " + y + " 240,22"} fill="currentColor" fillOpacity=".25" />
                  <polyline
                    points={y}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </>
              )}
            </svg>
          </div>
        );
      })}
    </div>
  );
}
