import { localSweat, type PatchId, type Solute } from "./sweatPatch";
export function SweatPatchReading({ mode }: { mode: PatchId }) {
  const p = localSweat(mode);
  return (
    <section className="patchReport" aria-label="Forearm patch results">
      <small>
        Fictional patch · {p.areaCm2} cm² · {p.minutes} min
      </small>
      <strong>{p.ml.toFixed(2)} mL collected</strong>
      <div>
        <span>mmol/L</span>
        <span>Inlet*</span>
        <span>Patch</span>
      </div>
      {(["sodium", "chloride"] as Solute[]).map((ion) => {
        const s = p[ion];
        return (
          <div key={ion} data-salt={ion}>
            <span>{ion === "sodium" ? "Sodium" : "Chloride"}</span>
            <b>{s?.source ?? "—"}</b>
            <b>{s?.concentration ?? "Unknown"}</b>
            {s && (
              <>
                <i>
                  <i style={{ width: 100 * s.retained + "%" }} />
                </i>
                <small>
                  {s.returned.toFixed(2)} µmol back · {Math.round(s.retained * 100)}%
                </small>
              </>
            )}
          </div>
        );
      })}
      <small>*Estimated recovery uses an assumed inlet.</small>
    </section>
  );
}
