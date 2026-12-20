import { Pause, Play } from "lucide-react";
import { useBend } from "./KneePlayer";
import { type Study, targetAddress } from "./depth";
export function useElbow(active: boolean, params: URLSearchParams) {
  return useBend(active, params, "curl", 14, 116, 72);
}
type Motion = ReturnType<typeof useElbow>;
export function ElbowPlayer({ s, left }: { s: Motion; left: boolean }) {
  const Icon = s.playing ? Pause : Play;
  return (
    <footer className="swallowPlayer kneeTime armTime">
      <div className="transport">
        <button className="pause" aria-label={s.playing ? "Hold elbow" : "Move elbow"} onClick={s.toggle}>
          <Icon fill="currentColor" />
        </button>
        <div>
          <b>{s.bend}°</b>
          <small>{left ? "Left" : "Right"} elbow</small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={14}
          max={116}
          value={s.bend}
          onChange={(e) => s.seek(e.currentTarget.valueAsNumber)}
          aria-label="Elbow flexion"
          aria-valuetext={s.bend + " degrees"}
        />
        <div>
          <button onClick={() => s.seek(14)}>Reach</button>
          <button onClick={() => s.seek(65)}>65°</button>
          <button onClick={() => s.seek(116)}>Curl</button>
        </div>
      </div>
      <div className="readout">
        <b>Movement</b>
        <strong>{s.bend < 45 ? "Reaching" : s.bend < 92 ? "Mid bend" : "Curled"}</strong>
        <button onClick={() => s.seek(s.bend > 65 ? 14 : 116)}>
          {s.bend > 65 ? "Straighten arm" : "Bend arm"}
        </button>
      </div>
    </footer>
  );
}
export function ElbowCompare({ d, study }: { d: Study; study: (next: string) => void }) {
  return (
    <div className="part comparison">
      <div className="heading">
        <h3>What moves the forearm?</h3>
      </div>
      <div className="try">
        <button onClick={() => study(targetAddress(d, "biceps"))} aria-pressed={d.target === "biceps"}>
          Biceps
        </button>
        <button onClick={() => study(targetAddress(d, "triceps"))} aria-pressed={d.target === "triceps"}>
          Triceps
        </button>
      </div>
      <p>
        Choose a muscle, then slide toward Bones. Watch the biceps pull on the radius in front and the triceps
        on the ulna behind.
      </p>
      <p>
        The shoulder and wrist stay fixed. This guided bend illustrates changing muscle shape while the
        experiment is paused.
      </p>
    </div>
  );
}
export function ElbowStatus({ s }: { s: Motion }) {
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
