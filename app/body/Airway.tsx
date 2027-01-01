import { Vector3, type PerspectiveCamera, type Group } from "three";
import { useMemo, useState, type RefObject } from "react";
import { PassageTravel } from "./PassageTravel";
import { lumen, outer } from "./bronchiole";
import { chamber, limitNarrowing, inspiration, type Airway } from "../simulation/smallAirway";
import { airwaySample } from "./bronchialRoutes";

export function useSmallAirway(active: boolean, params: URLSearchParams, rate: number, view: string) {
  // Keep the local comparison independent of both its neighbours and the
  // unnamed teaching example. A link carries only the sample being visited.
  const { id, key } = airwaySample(view);
  type Setting = { loss: number; tip: boolean; restore?: number; wall?: number };
  const [settings, update] = useState<Record<string, Setting>>(() => {
    const n = Number(params.get("narrow"));
    const loss = Number.isFinite(n) && n >= 0 && n <= limitNarrowing ? n : 0;
    const previous = Number(params.get("reclose"));
    const restore = Number.isInteger(previous) && previous > 0 && previous <= limitNarrowing ? previous : 40;
    const cut = Number(params.get("tipWall") || 100);
    const wall = key.includes("/") && Number.isInteger(cut) && cut >= 0 && cut <= 100 ? cut : 100;
    return { [key]: { loss, restore, tip: !!id && params.get("tip") === "1", wall } };
  });
  const { loss = 0, tip = false, restore = 40, wall = 100 } = settings[key] ?? {};
  const tree = view.startsWith("activity~");
  // After a manual adjustment show the local tube in the outside lens.
  // The comparison tour still chooses its own destination inside the airway.
  const lens = tree && (tip || loss > 0);
  const enabled = active || lens;
  const unit = useMemo(() => (enabled ? chamber(rate, loss) : undefined), [enabled, rate, loss]);
  function set(loss: number, tip: boolean, destination = key, restore?: number) {
    update((old) => ({ ...old, [destination]: { ...old[destination], loss, tip, restore } }));
  }
  return {
    id,
    unit,
    constrict: (n: number) => set(n, tip),
    tip:
      id && (tree || (active && tip) || view.startsWith("air-entry~"))
        ? {
            loss,
            restore,
            unit: lens || tip ? unit : undefined,
            wall,
            reveal: (cut: number) => update((old) => ({ ...old, [key]: { loss, tip, restore, wall: cut } })),
            set: (n: number | undefined, target?: string) =>
              set(
                n ?? 0,
                n !== undefined,
                target ? airwaySample(target).key : key,
                n === 0 && loss ? loss : undefined,
              ),
          }
        : undefined,
    query:
      (wall < 100 ? "&tipWall=" + wall : "") +
      (tip ? "&tip=1" : "") +
      (tip && !loss && restore !== 40 ? "&reclose=" + restore : "") +
      ((enabled || id) && loss ? "&narrow=" + loss : ""),
  };
}
export function Narrow({ unit, change }: { unit: Airway; change: (n: number) => void }) {
  const low = Math.round(unit.minimum * 100),
    high = Math.round((unit.minimum + unit.excursion) * 100);
  const share = Math.round(unit.excursion * 100);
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
      <small title={"This sample ranges from " + low + "% to " + high + "% of the open breath."}>
        Per breath <b>{share}%</b> of open
      </small>
    </label>
  );
}
// Project the actual duct entrances, including the shared expansion
// and any camera adjustments. Keep their interiors open for direct taps.
export function alignFork(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  root: Group,
) {
  const tags = board.querySelectorAll<HTMLButtonElement>("[data-duct-choice]");
  if (!tags.length) return;
  const inside = board.classList.contains("immersed");
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const p = new Vector3();
  for (const tag of tags) {
    const mouth = root.getObjectByName(tag.dataset.ductChoice + "-duct");
    if (!mouth) {
      tag.hidden = true;
      continue;
    }
    mouth.getWorldPosition(p).project(camera);
    const x = 0.5 * (p.x + 1) * w + canvas.offsetLeft;
    const y = 0.5 * (1 - p.y) * h + canvas.offsetTop;
    const short = w >= 568 && window.innerHeight < 560;
    // The ordinary picture is inset below the rail. Let the two labels
    // use opposite sides when possible and point back to their own rims.
    const dx = x - canvas.offsetLeft,
      dy = y - canvas.offsetTop;
    const side = dx > w - 124 || (!inside && tag.dataset.ductChoice === "upper" && dx >= 124) ? -1 : 1;
    const space = side === 1 ? w - dx : dx;
    const reach = Math.min(0.22 * w, 0.26 * h, space - (inside ? 83 : 64));
    tag.hidden =
      p.z > 1 ||
      p.z < -1 ||
      reach < (inside ? 38 : 29) ||
      dy < (inside ? 44 : 18) ||
      dy > h - (inside ? 65 : 24);
    if (tag.hidden) continue;
    tag.dataset.side = side > 0 ? "right" : "left";
    tag.style.left = x + side * reach + "px";
    const top = inside
      ? Math.max(short ? 63 : 104, Math.min(y, h - (short ? 145 : 99)))
      : canvas.offsetTop + Math.max(66, Math.min(dy, h - 42));
    tag.style.top = top + "px";
    // Keep the stem pointing to the rim even on short landscape screens.
    const rise = y - top,
      span = Math.max(14, reach - 29);
    tag.style.setProperty("--stem", Math.hypot(span, rise) + "px");
    tag.style.setProperty("--tilt", -Math.atan2(rise, span) + "rad");
  }
}

type Crossing = import("./viewLink").ViewMark["through"];
export function BoreTravel({
  at,
  move,
  duct = false,
  through,
  selected,
  follow,
  toDuct,
}: {
  at: number;
  move: (n: number) => void;
  duct?: boolean;
  through?: Crossing;
  selected?: string;
  follow?: (step: Crossing) => void;
  toDuct?: () => void;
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
      {through && toDuct && value >= 100 ? (
        <button className="enterArm" aria-label="Enter duct" onClick={toDuct}>
          Duct ›
        </button>
      ) : through ? (
        <span>{through.arm === "upper" ? "Upper" : "Lower"} duct</span>
      ) : arm && follow ? (
        <button className="enterArm" onClick={() => follow({ arm, at: 0 })}>
          Enter {arm} ›
        </button>
      ) : (
        <span>Fork</span>
      )}
      <PassageTravel
        position={value}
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
            "×. The sample fills from " +
            Math.round(unit.minimum * 100) +
            "% to " +
            Math.round((unit.minimum + unit.excursion) * 100) +
            "% on the open scale. Each breath moves " +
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
    <div
      className="airwayFlow"
      ref={control}
      title={
        compare && (label === "Airway breath phase" || label === "Duct breath phase")
          ? "Air in the same sample now. The open breath sets the scale from 0 to 100%."
          : undefined
      }
    >
      <strong>Inhale</strong>
      <input
        type="range"
        min="0"
        max="100"
        aria-label={label}
        onInput={(e) => seek(Number(e.currentTarget.value) / 100)}
      />
      {compare && <span className="openFlow">Open · in</span>}
      <output
        title={
          label === "Upper airway breath phase"
            ? "Both lungs combined, above the volume at the end of exhalation"
            : "Position in the breath"
        }
      >
        Phase
      </output>
    </div>
  );
}
