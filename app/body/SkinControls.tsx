import { landmarksOnSkin, skinName, chosenSkin, pickSkin, showSkin } from "./skinSite";
import { address } from "./depth";
import type { Frame } from "./model";
export function SkinControls({ view, study, f }: { view: string; study: (v: string) => void; f: Frame }) {
  const where = chosenSkin(view),
    p = where?.point,
    near = where?.anchor;
  const name = p ? skinName(p) : "";
  return (
    <div className="dermalSites">
      <div className="siteReadout">
        {name || "Tap the skin"} {!near && !p && <span>Whole skin · {f.sweat.toFixed(2)} mL/min</span>}
        {(p || near) && (
          <button className="near" onClick={() => study(showSkin(view, p, near ? undefined : p))}>
            {near ? "Back to position" : "Close-up"}
          </button>
        )}
        {name.endsWith("forearm") && (
          <button onClick={() => study(address("sweat-duct", view))}>Patch test</button>
        )}
        {name === "Upper back" && (
          <button onClick={() => study(address("heat-path", view, "skin"))}>Signal</button>
        )}
      </div>
      <div role="group" aria-label="Inspect the skin surface">
        {!near ? (
          landmarksOnSkin.map((s) => (
            <button
              key={s.name}
              aria-pressed={!!p && p.distanceTo(s.point) < 32}
              onClick={() => study(pickSkin(view, s.point))}
            >
              {s.name}
            </button>
          ))
        ) : (
          <span>Whole skin · {f.sweat.toFixed(2)} mL/min</span>
        )}
        {p && <button onClick={() => study(pickSkin(view))}>Clear</button>}
      </div>
    </div>
  );
}
