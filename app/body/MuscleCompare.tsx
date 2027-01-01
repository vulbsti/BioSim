import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import type { Frame } from "./model";
import { referenceHemoglobin } from "../simulation/transport";
import { samples } from "../simulation/prepared";
import { loadInMuscle, phaseAtCell } from "./fibreExchange";
import { SceneClock } from "./SceneReplay";
import { oxygenWindows } from "./mealWindows";

const lower = samples.hemoglobin.rows.find((r) => r.key === "hemoglobin")!.value;
// Finish downstream, after the oxygen has reached the fold. The saved
// position is a location on the capillary and survives a replay change.
const inlet = 0.38,
  distance = 0.74 - inlet;
export const comparisonAt = (progress: number) => inlet + distance * progress;
export const comparisonProgress = (at: number) => Math.min(1, Math.max(0, (at - inlet) / distance));
export function muscleClock(held?: number) {
  return new SceneClock(
    {
      name: "Oxygen across muscle",
      span: 7,
      start: held === undefined ? 0.34 : comparisonProgress(held),
      label: () => "",
    },
    false,
  );
}

export type MuscleMatch = {
  clock: SceneClock;
  active: boolean;
  pending: boolean;
  toggle: (active: boolean) => void;
  enter: (lower: boolean) => void;
};

// Render the same piece of capillary twice, once with each blood load.
// The sampled cell position is shared. Reported blood flow can differ.
export const muscleWindows = [0, 1].map((i) => ({
  ...oxygenWindows[1],
  key: i ? "lower-hb" : "usual-hb",
  posed: true,
  follow: true,
  scale: 3.23,
}));
export function musclePairPhase(clock: SceneClock) {
  return phaseAtCell(1, comparisonAt(clock.current));
}

export function MuscleWindows({
  match,
  frame,
  reference,
  open,
}: {
  match: MuscleMatch;
  frame: Frame;
  reference: Frame;
  open: (lower: boolean) => void;
}) {
  const { clock } = match;
  useSyncExternalStore(clock.watch, clock.tick);
  const t = comparisonAt(clock.current);
  const [selected, choose] = useState(-1);
  return (
    <>
      {muscleWindows.map(({ key }, i) => {
        const f = i ? frame : reference;
        const hb = i ? lower : referenceHemoglobin;
        const { here, given } = loadInMuscle(f, 1, t);
        const label = i ? "lower hemoglobin" : "reference hemoglobin";
        return (
          <div
            key={key}
            data-loupe={key}
            className={
              "liveTissue matchedMuscle" + (selected === i ? " focused" : selected !== -1 ? " muted" : "")
            }
          >
            <i />
            <button
              type="button"
              className="glass"
              aria-label={"Select " + label + " sample"}
              aria-pressed={selected === i}
              onClick={() => {
                clock.pause();
                choose(selected === i ? -1 : i);
              }}
            />
            <button
              type="button"
              className="insideGlass"
              aria-label={"Enter muscle at " + hb + " g/dL"}
              disabled={match.pending}
              onClick={() => open(!!i)}
            >
              <span>
                Hb {hb} g/dL <ArrowUpRight size={12} />
              </span>
              <b>{here} mL/L left</b>
              <span className="loadBar" aria-hidden="true">
                <em style={{ width: Math.min(100, here / 2.2) + "%" }} />
                <em style={{ width: Math.min(100, given / 2.2) + "%" }} />
              </span>
              <small>{given} released</small>
              {selected === i && <span className="incomingLoad">{Math.round(f.content)} mL/L in</span>}
            </button>
          </div>
        );
      })}
    </>
  );
}

export function MuscleControl({ match }: { match: MuscleMatch }) {
  const { clock } = match;
  useSyncExternalStore(clock.watch, clock.tick);
  const name = clock.playing ? "Pause transfer" : clock.current >= 1 ? "Replay transfer" : "Play transfer";
  return (
    <div className="liveReadings muscleMatch">
      <div className="oxygenKey">
        <span>O₂ staying in blood</span>
        <span>O₂ entering muscle</span>
      </div>
      <div className="oxygenTrips">
        <button className="inspectBladder" onClick={() => match.toggle(false)}>
          Lung &amp; thigh
        </button>
        <button type="button" className="compareTransit" onClick={clock.toggle}>
          {clock.playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
          {name}
        </button>
      </div>
      <label>
        <span>In</span>
        <input
          type="range"
          min="0"
          max="100"
          style={{
            background:
              "linear-gradient(90deg,#80dacf " +
              clock.current * 100 +
              "%,#41616c " +
              clock.current * 100 +
              "%) center/100% 4px no-repeat",
          }}
          aria-label="Move both red cells"
          value={Math.round(clock.current * 100)}
          onChange={(e) => clock.seek(+e.target.value / 100)}
        />
        <span>Out</span>
      </label>
    </div>
  );
}
