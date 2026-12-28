import { useMemo, useState, type RefObject } from "react";
import { PassageTravel } from "./PassageTravel";
import { lumen, outer } from "./bronchiole";
import { chamber, limitNarrowing, inspiration, type Airway } from "../simulation/smallAirway";
import { branches } from "./bronchialRoutes";

export function useSmallAirway(active: boolean, params: URLSearchParams, rate: number, view: string) {
  // The sample belongs to one named tree. Keep its setting through
  // entry and return, never transfer it to the neighbouring bronchus.
  const part = /(?:^|[~!])activity[~!](FJ\d+)(?:$|[~!])/.exec(view)?.[1];
  const site = part && branches.some((b) => b.id === part) ? part : "";
  const [selected, sample] = useState(() => (params.get("tip") === "1" ? site : ""));
  const here = !!site && selected === site;
  const showing = here && view.startsWith("activity~");
  const [tight, constrict] = useState(() => {
    const n = Number(params.get("narrow"));
    return Number.isFinite(n) && n >= 0 && n <= limitNarrowing ? n : 0;
  });
  const enabled = active || showing;
  const loss = selected && !here ? 0 : tight;
  const unit = useMemo(() => (enabled ? chamber(rate, loss) : undefined), [enabled, rate, loss]);
  const change = (n: number) => {
    if (selected && !here) sample("");
    constrict(n);
  };
  return {
    unit,
    constrict: change,
    tip:
      site && view.startsWith("activity~")
        ? {
            unit: showing ? unit : undefined,
            set: (n: number | undefined) => {
              sample(n === undefined ? "" : site);
              constrict(n ?? 0);
            },
          }
        : undefined,
    query: (here ? "&tip=1" : "") + (enabled && loss ? "&narrow=" + loss : ""),
  };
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
type Crossing = import("./viewLink").ViewMark["through"];
export function BoreTravel({
  at,
  move,
  duct = false,
  through,
  selected,
  follow,
}: {
  at: number;
  move: (n: number) => void;
  duct?: boolean;
  through?: Crossing;
  selected?: string;
  follow?: (step: Crossing) => void;
}) {
  const arm = selected === "upper" || selected === "lower" ? selected : undefined;
  const value = through ? through.at : at;
  const travel = (n: number) => (through ? follow?.({ ...through, at: n }) : move(n));
  const label = through
    ? "Travel through the " + through.arm + " branch"
    : duct
      ? "Travel along the alveolar duct"
      : "Travel through the small airway";
  return (
    <div className="opening boreTravel">
      {through ? (
        <button className="enterArm" aria-label="Back to fork" onClick={() => follow?.(undefined)}>
          ‹ Fork
        </button>
      ) : (
        <span>Entry</span>
      )}
      <input
        type="range"
        aria-label={label}
        min={0}
        max={100}
        step={1}
        value={value}
        aria-valuetext={
          through
            ? value === 0
              ? "At the fork"
              : value === 100
                ? "Duct entrance"
                : Math.round(value) + "% through the " + through.arm + " branch"
            : at === 0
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
        onChange={(e) => travel(Number(e.currentTarget.value))}
      />
      {through ? (
        <span>{through.arm === "upper" ? "Upper" : "Lower"} duct</span>
      ) : arm && follow ? (
        <button className="enterArm" onClick={() => follow({ arm, at: 0 })}>
          Enter {arm} ›
        </button>
      ) : (
        <span>Fork</span>
      )}
      <PassageTravel
        read={() => value}
        move={travel}
        view={duct ? "down-duct" : through ? through.arm : "bore"}
        advanceFrom={through ? "bore" : undefined}
      />
    </div>
  );
}
// An end-on section of the same folded airway as the larger sample.
export function AirwaySection({ narrow }: { narrow: number }) {
  const ring = (ratio: number) =>
    Array.from({ length: 112 }, (_, i) => {
      const a = (2 * Math.PI * i) / 112,
        r = lumen(0.5, a, narrow);
      const radius = r + (outer(0.5, a, narrow) - r) * ratio;
      return (Math.cos(a) * radius).toFixed(1) + "," + (-Math.sin(a) * radius).toFixed(1);
    }).join(" ");
  return (
    <svg aria-hidden="true" viewBox="-30 -30 60 60">
      <polygon points={ring(1)} fill="#903f40" stroke="#d87969" strokeWidth="1.6" />
      <polygon points={ring(0.45)} fill="#e48a78" stroke="#ad4a46" strokeWidth="1.6" />
      <polygon points={ring(0)} fill="#11212b" stroke="#ffc19a" strokeWidth="1.4" />
    </svg>
  );
}

export function UnitCompare({
  unit,
  marker,
  atSac,
}: {
  unit: Airway;
  marker: RefObject<SVGCircleElement | null>;
  atSac?: boolean;
}) {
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
        {atSac
          ? "The comparison magnifies expansion. Blood and gas exchange still use the whole experiment."
          : "The marker follows the breath slider."}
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
