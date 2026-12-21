import { legWalls, legWall, type LegTrace } from "./legTrace";

export function LegInspection({
  trace,
  site,
  pick,
  close,
}: {
  trace: LegTrace;
  site: string;
  pick: (id: string) => void;
  close: () => void;
}) {
  const wall = legWall(trace, site);
  return (
    <>
      <div className="mealSwitch legInspection">
        <select
          aria-label="Inspect a leg vessel"
          value={wall?.id ?? ""}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">Tap a vessel or choose here</option>
          {(["", "right", "left"] as const).map((side) => (
            <optgroup
              key={side}
              label={side === "right" ? "Right leg" : side === "left" ? "Left leg" : "Trunk"}
            >
              {legWalls[trace]
                .filter((w) => w.side === side)
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        {wall && <button onClick={() => pick("")}>Clear</button>}
        <button onClick={close}>Done</button>
      </div>
      {wall && (
        <div className="legExplanation" aria-live="polite">
          <b className="legSiteName">{wall.name}</b>
          <b className="legWay">{trace === "supply" ? "From heart" : "Toward heart"}</b>
          <span>{wall.note}</span>
        </div>
      )}
    </>
  );
}
