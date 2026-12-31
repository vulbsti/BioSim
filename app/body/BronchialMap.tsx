import { alongAirway } from "./insideBreath";
import { useMemo, useState, useLayoutEffect, useRef } from "react";
import type { BufferGeometry } from "three";
import { detailsFor } from "./explore";
import { branches, lobes, segmentEntry } from "./bronchialRoutes";
import { bearings, onBranch, splitStops } from "./bronchialCast";

export function BronchialRoutes({ route, choose }: { route: string; choose: (id: string) => void }) {
  return (
    <select
      className="bronchialRoutes"
      aria-label="Travel to a lung branch"
      value={route}
      onChange={(e) => choose(e.currentTarget.value)}
    >
      {lobes.map(([code, lobe]) => (
        <optgroup key={code} label={lobe + " lobe"}>
          {branches
            .filter((p) => p.lobe === lobe)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.lobe} · {p.name}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}

// The same front-facing projection for both sides, even while the
// viewer looks around. Depth contributes a little vertical separation.
function project(x: number, y: number, z: number) {
  return [x, 1384 - y + 0.3 * z] as const;
}
// Use a three-quarter profile here so the turn behind the nose is distinct
// from the downward movement. The branch map below the fork faces forward.
function sideView(x: number, y: number, z: number) {
  return [0.48 * x - 0.877 * z, 1384 - y] as const;
}
function outline(g: BufferGeometry, start: number, count: number, projection: typeof project) {
  const pos = g.getAttribute("position"),
    idx = g.index!;
  const rows = new Map<number, [number, number]>();
  function point(i: number) {
    const a = idx.getX(i);
    return projection(pos.getX(a), pos.getY(a), pos.getZ(a));
  }
  for (let i = start; i < start + count; i += 3) {
    if (
      projection === sideView &&
      pos.getY(idx.getX(i)) < 1292 &&
      pos.getY(idx.getX(i + 1)) < 1292 &&
      pos.getY(idx.getX(i + 2)) < 1292
    )
      continue;
    const p = [point(i), point(i + 1), point(i + 2)];
    for (let j = 0; j < 3; j++) {
      const [x0, y0] = p[j],
        [x1, y1] = p[(j + 1) % 3];
      for (let y = 2 * Math.ceil(Math.min(y0, y1) / 2); y < Math.max(y0, y1); y += 2) {
        const x = x0 + ((x1 - x0) * (y - y0)) / (y1 - y0),
          ext = rows.get(y);
        if (!ext) rows.set(y, [x, x]);
        else {
          ext[0] = Math.min(x, ext[0]);
          ext[1] = Math.max(x, ext[1]);
        }
      }
    }
  }
  const ys = [...rows.keys()].sort((a, b) => a - b);
  const edge = (i: number) => ys.map((y) => Math.round(rows.get(y)![i]) + "," + y);
  return [...edge(0), ...edge(1).reverse()].join(" ");
}

// Trace the width of the five actual atlas lobes at each row of the map.
// A lobe provides orientation. The map makes no claim about the precise
// boundary of a segment or the distribution of air.
export function lobeProfiles(g: BufferGeometry, projection = project) {
  return detailsFor(g).flatMap((part) => {
    const code = lobes.find(([code]) => part.id.endsWith(code))?.[0];
    return code ? [{ code, points: outline(g, part.start, part.count, projection) }] : [];
  });
}
export function airwayPosition(u: number) {
  const { eye } = alongAirway(u);
  return sideView(eye.x, eye.y, eye.z);
}
export function upperProfile(g: BufferGeometry) {
  return outline(g, 0, g.index!.count, sideView);
}
const airwayRail = Array.from({ length: 101 }, (_, i) =>
  airwayPosition(i / 100)
    .map((v) => v.toFixed(1))
    .join(","),
);
export function AirwayMap({
  position,
  skin,
  lung,
}: {
  position: number;
  skin?: BufferGeometry;
  lung?: BufferGeometry;
}) {
  const [expanded, enlarge] = useState(false);
  const shape = useMemo(() => (skin ? upperProfile(skin) : ""), [skin]);
  const lobar = useMemo(() => (lung ? lobeProfiles(lung, sideView) : []), [lung]);
  const paths = bearings();
  const tree = useMemo(
    () =>
      paths
        ? Object.values(paths).map((path) => path.map(([a, b, c]) => sideView(a, b, c).join(",")).join(" "))
        : [],
    [paths],
  );
  const [x, y] = airwayPosition(position / 100);
  const station =
    position < 27
      ? "Nose"
      : position < 42
        ? "Turn"
        : position < 55
          ? "Throat"
          : position < 68
            ? "Folds"
            : position < 94
              ? "Windpipe"
              : "Fork";
  const root = useRef<HTMLDivElement>(null);
  // Wait for the controls to mount. In the expanded scene they overlay the
  // canvas, and wrapping can change the available space without resizing it.
  useLayoutEffect(() => {
    const map = root.current,
      pane = map?.parentElement,
      canvas = pane?.querySelector("canvas");
    if (!map || !pane || !canvas) return;
    const controls = Array.from(
      pane.querySelectorAll(
        ":scope > .spot, :scope > .depthTop, :scope > .opening, :scope > .airwayFlow, :scope > .sites",
      ),
    );
    const fit = () => {
      const image = canvas.getBoundingClientRect(),
        box = pane.getBoundingClientRect();
      let top = image.top,
        bottom = image.bottom;
      for (const e of controls) {
        const r = e.getBoundingClientRect();
        if (!r.height) continue;
        if (e.matches(".spot,.depthTop")) top = Math.max(top, r.bottom);
        else if (r.top > top) bottom = Math.min(bottom, r.top);
      }
      map.style.setProperty("--profile-top", top - box.top + 6 + "px");
      map.style.setProperty("--profile-right", Math.max(3, box.right - image.right + 5) + "px");
      map.style.setProperty("--profile-space", Math.max(68, bottom - top - 14) + "px");
    };
    fit();
    const observer = new ResizeObserver(fit);
    for (const e of [canvas, pane, ...controls]) observer.observe(e);
    return () => observer.disconnect();
  }, [shape]);
  if (!shape) return null;
  return (
    <div ref={root} className="bronchialMap upperProfile" data-open={expanded}>
      <button
        className="branchDiagram"
        aria-label="Upper airway map"
        aria-expanded={expanded}
        type="button"
        onClick={() => enlarge(!expanded)}
      >
        <svg viewBox="-135 -352 292 434" aria-hidden="true">
          <polygon points={shape} fill="#395361" stroke="#a2c2c6" strokeWidth={4} />
          {lobar.map(({ code, points }) => (
            <polygon
              key={code}
              points={points}
              fill="#e7775e"
              fillOpacity=".55"
              stroke="#ffbf98"
              strokeOpacity=".62"
              strokeWidth={2}
            />
          ))}
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            {tree.map((points, i) => (
              <polyline key={i} points={points} stroke="#c8e1ec" strokeWidth={3} opacity=".73" />
            ))}
            <polyline points={airwayRail.join(" ")} stroke="#112c38" strokeWidth={22} />
            <polyline points={airwayRail.join(" ")} stroke="#99bacc" strokeWidth={12} />
            <polyline
              points={airwayRail.slice(0, 1 + Math.round(position)).join(" ")}
              stroke="#64ffdf"
              strokeWidth={13}
            />
          </g>
          <circle r={27} cx={x} cy={y} fill="#ffcc76" opacity={0.25} />
          <circle r={16} cx={x} cy={y} fill="#ffce76" stroke="#342118" strokeWidth={5} />
        </svg>
        <span>{station}</span>
        {expanded && <small>Gold marks your position</small>}
      </button>
    </div>
  );
}
export function BronchialMap({
  id,
  progress,
  lung,
  loss,
  locate,
}: {
  id: string;
  progress: number;
  lung?: BufferGeometry;
  loss?: number;
  locate?: () => void;
}) {
  const paths = bearings();
  const lobar = useMemo(() => (lung ? lobeProfiles(lung) : []), [lung]);
  const [expanded, enlarge] = useState(false);
  const route = branches.find((p) => p.id === id)!;
  const code = route.group.slice(5);
  if (!paths) return null;
  const { eye } = onBranch(id, progress);
  const [x, y] = project(eye.x, eye.y, eye.z);
  const line = (key: string) => paths[key].map(([x, y, z]) => project(x, y, z).join(",")).join(" ");
  return (
    <div className="bronchialMap" data-bronchus={id} data-open={expanded}>
      <button
        className="branchDiagram"
        aria-label="Branch map"
        type="button"
        aria-expanded={expanded}
        onClick={() => enlarge(!expanded)}
      >
        <svg viewBox="-152 -85 304 300" aria-hidden="true">
          {[...lobar]
            .sort((a, b) => Number(a.code === code) - Number(b.code === code))
            .map(({ code: key, points }) => (
              <polygon
                key={key}
                data-lobe={key}
                points={points}
                fill={key === code ? "#e27c5c" : "#8c8588"}
                fillOpacity={key === code ? 0.84 : 0.31}
                stroke={key === code ? "#ffd9a3" : "#b8b2bd"}
                strokeWidth="1.5"
                strokeOpacity=".74"
              />
            ))}
          {expanded && (
            <g fill="#f5e7db" fontSize={18} fontWeight={600} textAnchor="middle">
              <text x="-124" y="-53">
                R
              </text>
              <text x="124" y="-53">
                L
              </text>
            </g>
          )}
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path stroke="#658b98" strokeWidth="8" d="M0 -17V0" />
            <g stroke="#c1cace" strokeWidth="3.5" strokeOpacity=".66">
              {Object.keys(paths).map((k) => (
                <polyline key={k} points={line(k)} />
              ))}
            </g>
            <polyline stroke="#75ffe1" strokeWidth="7" points={line(id.slice(2))} />
            <circle fill="#ffd28c" stroke="#292024" strokeWidth="3.4" r="10" cx={x} cy={y} />
          </g>
        </svg>
        {expanded ? (
          <>
            <strong>{route.lobe} lobe</strong>
            <span>{route.name} branch</span>
            <small>Gold marks your position</small>
          </>
        ) : (
          <span>Map +</span>
        )}
        {!!loss && (
          <span className="branchLoss">
            {expanded ? "Small airway" : "Tube"} −{loss}%
          </span>
        )}
      </button>
      {expanded && locate && (
        <button type="button" className="findLung" onClick={locate}>
          Show in lungs
        </button>
      )}
    </div>
  );
}
export function BranchStops({ id, at, move }: { id: string; at: number; move: (n: number) => void }) {
  const stops = splitStops(id);
  if (!stops) return null;
  return (
    <>
      {[0, ...stops, 100].map((u, i) => (
        <button key={u} aria-pressed={u === at || (u === 100 && at >= segmentEntry)} onClick={() => move(u)}>
          {["Fork", "Main", "Split", "Branch"][i]}
        </button>
      ))}
    </>
  );
}
