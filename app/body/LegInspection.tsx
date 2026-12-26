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
          <option value="">{trace === "supply" ? "Pick an artery" : "Pick a vein"} · enlarged</option>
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

export function LegTissue({
  pump,
  open,
  bar,
  seek,
}: {
  pump: boolean;
  open: () => void;
  bar: React.RefObject<HTMLInputElement | null>;
  seek: (phase: number) => void;
}) {
  const label = pump ? "Calf pump" : "O₂ exchange";
  return (
    <div className="liveTissue legGlass" data-loupe="leg-tissue">
      <i aria-hidden />
      <button className="glass" type="button" onClick={open} aria-label={"Enter · " + label} />
      <div>
        <button type="button" onClick={open} aria-label={"Open " + label}>
          {label} <span aria-hidden>›</span>
          <small>{pump ? "Example vein" : "Example fibre"}</small>
        </button>
        <input
          type="range"
          aria-label={pump ? "Step through calf compression" : "Follow oxygen into a muscle"}
          min={0}
          step={1}
          max={100}
          ref={bar}
          onChange={(e) => seek(e.currentTarget.valueAsNumber / 100)}
        />
        <output aria-live="off" />
      </div>
    </div>
  );
}
