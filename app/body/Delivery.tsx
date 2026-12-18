import { bloodWindows } from "./bloodSample";
import { checkpoints, checkpointsList, type Target } from "./trails";
import type { Frame } from "./model";

export function Samples({ f, target, choose }: { f: Frame; target?: Target; choose: (k: string) => void }) {
  return (
    <>
      {bloodWindows.map(({ key }, i) => {
        const name = i ? "Leaving" : "Arriving";
        const n = Math.round(i ? f.muscleOutlet : f.muscleInlet);
        const caption = name + " · " + n + " mL of oxygen per litre";
        const on = target === key;
        return (
          <div
            key={key}
            data-loupe={key}
            className={"liveTissue " + (on ? "focused" : target ? "muted" : "")}
          >
            <i />
            <button
              className="glass"
              onClick={() => choose(on ? "" : key)}
              aria-pressed={on}
              aria-label={caption}
            />
            <button className="bloodCaption" onClick={() => choose(on ? "" : key)} aria-pressed={on}>
              {name}
              <b>
                {n} <span>mL/L</span>
              </b>
            </button>
          </div>
        );
      })}
      <div className="deliveryFoot">
        <select
          aria-label="Inspect oxygen route"
          value={target ?? ""}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Whole route</option>
          {checkpointsList.map((k) => (
            <option value={k} key={k}>
              {checkpoints[k]}
            </option>
          ))}
        </select>
        <span>O₂ per litre · {f.passage ? "last " + f.passage.seconds + " s" : "initial blood"}</span>
      </div>
    </>
  );
}

export function OxygenBalance({
  f,
  lower,
  switchHb,
  jump,
  wait,
}: {
  f: Frame;
  lower?: boolean;
  switchHb?: () => void;
  jump?: (n: number) => void;
  wait: boolean;
}) {
  const p = f.passage;
  const n = (x: number) => x.toFixed(1);
  return (
    <div className="part oxygenBalance" aria-busy={wait}>
      <div className="heading">
        <h3>Muscle oxygen</h3>
        <strong>{p ? "Last " + p.seconds + " s" : "Start"}</strong>
      </div>
      {p ? (
        <>
          <div className="oxygenTotal">
            <p>
              Arrived <b>{n(p.entering)} mL</b>
            </p>
            {p.held < -0.05 && (
              <p>
                Drawn from blood <b>+{n(-p.held)} mL</b>
              </p>
            )}
          </div>
          <div className="balanceLine" role="img" aria-label="Oxygen used, carried away or still in blood">
            <span style={{ flex: p.used }} />
            <span style={{ flex: p.leaving }} />
            <span style={{ flex: Math.max(0, p.held) }} />
          </div>
          <div className="balanceRows">
            <p>
              Used by muscle <b>{n(p.used)} mL</b>
            </p>
            <p>
              Carried away <b>{n(p.leaving)} mL</b>
            </p>
            {p.held >= 0.05 && (
              <p>
                Added to blood <b>{n(p.held)} mL</b>
              </p>
            )}
          </div>
          <p>
            {p.held >= 0.05
              ? "Blood inside muscle ends this interval with more oxygen."
              : p.held < -0.05
                ? "The muscles also draw on oxygen already in their blood."
                : "The amount held in muscle blood barely changes."}
          </p>
        </>
      ) : (
        <p>Advance time to see the oxygen entering and leaving muscle.</p>
      )}
      {jump && (
        <div className="during">
          <button aria-pressed={f.time > 0 && f.time <= 10} onClick={() => jump(1)}>
            Start
          </button>
          <button aria-pressed={f.time > 10 && f.time <= 1200} onClick={() => jump(48)}>
            Exercise
          </button>
          <button aria-pressed={f.time > 1200} onClick={() => jump(121)}>
            Recovery
          </button>
        </div>
      )}
      {switchHb && (
        <button className="switchHb" disabled={wait} onClick={switchHb}>
          {lower ? "Restore hemoglobin" : "Less hemoglobin"}
        </button>
      )}
    </div>
  );
}
