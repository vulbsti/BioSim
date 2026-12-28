import type { RefObject } from "react";
import { beadAge, beadCount, beadStage, beadPresent, evaporates } from "./skinSurface";
import { studyBead, landmarksOnSkin, skinName, chosenSkin, pickSkin, showSkin } from "./skinSite";
import { address } from "./depth";
import type { Frame } from "./model";
export function SkinControls({
  view,
  study,
  f,
  clock,
  bar,
  seek,
  evaporation,
}: {
  view: string;
  study: (v: string) => void;
  f: Frame;
  clock: number;
  bar: RefObject<HTMLInputElement | null>;
  seek: (i: number, age?: number) => void;
  evaporation?: { limited: boolean; pending: boolean; change: (limited: boolean) => void };
}) {
  const where = chosenSkin(view),
    p = where?.point,
    near = where?.anchor;
  const name = p ? skinName(p) : "";
  const i = where?.bead;
  if (i !== undefined) {
    const visible = beadPresent(i, f.sweat, where?.source);
    const age = beadAge(i, clock);
    const vapor = evaporates(i, f.efficiency, where?.source);
    return (
      <div className="dermalSites beadStudy">
        <div className="siteReadout">
          {visible ? (
            <>
              <input
                type="range"
                min={0}
                max={100}
                defaultValue={Math.round(100 * age)}
                ref={bar}
                aria-label="Life of this sweat bead"
                onInput={(e) => seek(i, Number(e.currentTarget.value) / 100)}
              />
              <b>{beadStage(age, vapor)}</b>
            </>
          ) : (
            <b>Bead absent at this rate</b>
          )}
          <button onClick={() => study(studyBead(view))}>All beads</button>
        </div>
        <div role="group" aria-label="Whole skin cooling">
          {evaporation ? (
            [false, true].map((limited) => (
              <button
                key={String(limited)}
                aria-label={limited ? "25% evaporation" : "75% evaporation"}
                disabled={evaporation.pending}
                aria-pressed={evaporation.limited === limited}
                onClick={() => {
                  if (limited !== evaporation.limited) {
                    seek(i);
                    evaporation.change(limited);
                  }
                }}
              >
                {limited ? "25%" : "75%"}
              </button>
            ))
          ) : (
            <span>{Math.round(100 * f.efficiency)}%</span>
          )}
          <span>
            evaporates · <strong>{Math.round(f.cooling)} W</strong> whole skin
          </span>
        </div>
      </div>
    );
  }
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
          <>
            {beadCount(f.sweat) > 0 && (
              <button
                className="near"
                onClick={() => {
                  seek(0, 0.64);
                  study(studyBead(view, 0));
                }}
              >
                Hold a bead
              </button>
            )}
            <span>Skin · {f.sweat.toFixed(2)} mL/min</span>
          </>
        )}
        {p && <button onClick={() => study(pickSkin(view))}>Clear</button>}
      </div>
    </div>
  );
}
