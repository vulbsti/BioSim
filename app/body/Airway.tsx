import { useMemo, useState, type RefObject } from "react";
import { PassageTravel } from "./PassageTravel";
import { chamber, limitNarrowing, inspiration, type Airway } from "../simulation/smallAirway";
export function useSmallAirway(active: boolean, params: URLSearchParams, rate: number) {
  const [tight, constrict] = useState(() => {
    const n = Number(params.get("narrow"));
    return Number.isFinite(n) && n >= 0 && n <= limitNarrowing ? n : 0;
  });
  const unit = useMemo(() => (active ? chamber(rate, tight) : undefined), [active, rate, tight]);
  return { unit, constrict, query: active && tight ? "&narrow=" + tight : "" };
}
export function Narrow({ unit, change }: { unit: Airway; change: (n: number) => void }) {
  return (
    <label className="opening pinching">
      <span>Diameter loss</span>
      <input
        aria-label="Airway diameter loss"
        type="range"
        min="0"
        max={limitNarrowing}
        value={unit.narrow}
        step="1"
        onChange={(e) => change(+e.target.value)}
      />
      <span>{unit.narrow}%</span>
      <small>
        Air per breath <b>{Math.round(100 * unit.excursion)}%</b> of open
      </small>
    </label>
  );
}
export function BoreTravel({
  at,
  move,
  duct = false,
}: {
  at: number;
  move: (n: number) => void;
  duct?: boolean;
}) {
  return (
    <div className="opening boreTravel">
      <span>Entry</span>
      <input
        type="range"
        aria-label={duct ? "Travel along the alveolar duct" : "Travel through the small airway"}
        min={0}
        max={100}
        step={1}
        value={at}
        aria-valuetext={
          at === 0
            ? "Entry"
            : at === 100
              ? "Fork"
              : at < 24
                ? "Near the entrance"
                : at < 82
                  ? duct
                    ? "Middle of the duct"
                    : "Middle of the airway"
                  : "Toward the fork"
        }
        onChange={(e) => move(Number(e.currentTarget.value))}
      />
      <span>Fork</span>
      <PassageTravel read={() => at} move={move} view={duct ? "down-duct" : "bore"} />
    </div>
  );
}
export function UnitCompare({ unit, marker }: { unit: Airway; marker: RefObject<SVGCircleElement | null> }) {
  const path = (p: number[]) =>
    p
      .map(
        (v, i) => (i ? "L" : "M") + ((i * 240) / (p.length - 1)).toFixed(1) + "," + (55 - v * 50).toFixed(2),
      )
      .join("");
  const share = Math.round(unit.excursion * 100);
  return (
    <div className="part unitCompare">
      <div className="heading">
        <h3>Air moved per breath</h3>
        <strong>{share}%</strong>
      </div>
      <svg viewBox="0 0 240 60" role="img" aria-label="Air in one group of air sacs over a breath">
        <path
          stroke="#9fb7c8"
          strokeDasharray="4 4"
          d={path(unit.volume.map((_, i) => inspiration(i / (unit.volume.length - 1))))}
        />
        <path stroke="#79dbc7" d={path(unit.volume)} />
        <circle ref={marker} fill="#f5fff9" stroke="#79dbc7" r={3.4} />
      </svg>
      <div className="ends">
        <span>— This branch</span>
        <span>– – Open</span>
      </div>
      <p>
        {unit.narrow
          ? "Resistance rises to " +
            unit.relative.toFixed(1) +
            "×. The sacs fill later and move " +
            share +
            "% as much air as when open."
          : "An open airway sets the reference. Narrow the tube without changing the pressure driving the breath."}{" "}
        The marker follows the breath slider.
      </p>
    </div>
  );
}
export function BreathStrip({
  label = "Airway breath phase",
  compare = false,
  control,
  seek,
}: {
  label?: string;
  compare?: boolean;
  control: RefObject<HTMLDivElement | null>;
  seek: (phase: number) => void;
}) {
  return (
    <div className="airwayFlow" ref={control}>
      <strong>Inhale</strong>
      <input
        type="range"
        min="0"
        max="100"
        aria-label={label}
        onInput={(e) => seek(Number(e.currentTarget.value) / 100)}
      />
      {compare && <span className="openFlow">Open · in</span>}
      <output>Phase</output>
    </div>
  );
}
