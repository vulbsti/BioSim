import { Pause, Play } from "lucide-react";
import { useBend } from "./KneePlayer";
import { type Study, targetAddress } from "./depth";
export function useElbow(active: boolean, params: URLSearchParams, turning: boolean) {
  const elbow = useBend(active && !turning, params, "curl", 14, 116, 72);
  const turn = useBend(active && turning, params, "palm", 0, 148, 12);
  return {
    ...(turning ? turn : elbow),
    turning,
    query: active ? "&curl=" + elbow.bend + (turning ? "&palm=" + turn.bend : "") : "",
  };
}
type Motion = ReturnType<typeof useElbow>;
export function ElbowPlayer({ s, left }: { s: Motion; left: boolean }) {
  const Icon = s.playing ? Pause : Play;
  const turn = s.turning;
  const min = turn ? 0 : 14,
    max = turn ? 148 : 116;
  const motion = turn ? "forearm" : "elbow";
  return (
    <footer className="swallowPlayer kneeTime armTime">
      <div className="transport">
        <button className="pause" aria-label={(s.playing ? "Hold " : "Move ") + motion} onClick={s.toggle}>
          <Icon fill="currentColor" />
        </button>
        <div>
          <b>{s.bend}°</b>
          <small>
            {left ? "Left" : "Right"} {motion}
          </small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={min}
          max={max}
          value={s.bend}
          onChange={(e) => s.seek(e.currentTarget.valueAsNumber)}
          aria-label={turn ? "Turn from starting pose" : "Elbow flexion"}
          aria-valuetext={s.bend + " degrees"}
        />
        <div>
          <button onClick={() => s.seek(min)}>{turn ? "Palm" : "Reach"}</button>
          <button onClick={() => s.seek(turn ? 74 : 65)}>{turn ? "Edge" : "65°"}</button>
          <button onClick={() => s.seek(max)}>{turn ? "Back of hand" : "Curl"}</button>
        </div>
      </div>
      <div className="readout">
        <b>Movement</b>
        <strong>
          {turn
            ? s.bend < 45
              ? "Palm forward"
              : s.bend < 100
                ? "Turning"
                : "Crossed"
            : s.bend < 45
              ? "Reaching"
              : s.bend < 92
                ? "Mid bend"
                : "Curled"}
        </strong>
        <button onClick={() => s.seek(s.bend > 65 ? min : max)}>
          {turn ? (s.bend > 65 ? "Palm forward" : "Turn over") : s.bend > 65 ? "Straighten arm" : "Bend arm"}
        </button>
      </div>
    </footer>
  );
}
export function ElbowCompare({ d, study }: { d: Study; study: (next: string) => void }) {
  return (
    <div className="part comparison">
      <div className="heading">
        <h3>{d.elbow?.turn !== undefined ? "Follow the thumb" : "What moves the forearm?"}</h3>
      </div>
      {d.elbow?.turn !== undefined ? (
        <>
          <div className="try">
            <button
              onClick={() => study(targetAddress(d, "quadratus"))}
              aria-pressed={d.target === "quadratus"}
            >
              Pronator
            </button>
            <button
              onClick={() => study(targetAddress(d, "supinator"))}
              aria-pressed={d.target === "supinator"}
            >
              Supinator
            </button>
          </div>
          <p>
            Compare the turn near the elbow with the much wider sweep at the wrist. Slide toward Bones to see
            the radius cross the ulna.
          </p>
          <p>
            The angle starts at this example’s palm-forward pose. The forearm is extended. The ulna stays
            fixed to make the rotation easier to see.
          </p>
        </>
      ) : (
        <>
          <div className="try">
            <button onClick={() => study(targetAddress(d, "biceps"))} aria-pressed={d.target === "biceps"}>
              Biceps
            </button>
            <button onClick={() => study(targetAddress(d, "triceps"))} aria-pressed={d.target === "triceps"}>
              Triceps
            </button>
          </div>
          <p>
            Choose a muscle, then slide toward Bones. Watch the biceps pull on the radius in front and the
            triceps on the ulna behind.
          </p>
          <p>
            The shoulder and wrist stay fixed. This guided bend illustrates changing muscle shape while the
            experiment is paused.
          </p>
        </>
      )}
    </div>
  );
}
export function ElbowStatus({ s }: { s: Motion }) {
  if (s.turning)
    return (
      <div className="swallowStatus">
        <div>
          <span>Turn from start</span>
          <b>{s.bend}°</b>
        </div>
        <div>
          <span>Radius</span>
          <b>{s.bend < 40 ? "Alongside" : s.bend < 105 ? "Rotating" : "Across"}</b>
        </div>
        <div>
          <span>Ulna</span>
          <b>Held still</b>
        </div>
      </div>
    );
  return (
    <div className="swallowStatus">
      <div>
        <span>Elbow bend</span>
        <b>{s.bend}°</b>
      </div>
      <div>
        <span>Biceps</span>
        <b>{s.bend < 50 ? "Longer" : s.bend > 86 ? "Shorter" : "Mid bend"}</b>
      </div>
      <div>
        <span>Triceps</span>
        <b>{s.bend < 50 ? "Shorter" : s.bend > 86 ? "Longer" : "Mid bend"}</b>
      </div>
    </div>
  );
}
