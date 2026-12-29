import { ChevronRight, RotateCw } from "lucide-react";
import { useLayoutEffect, useMemo, useState, type RefObject } from "react";
import { locationPaths } from "./locationGuide";
import type { Group, MapPart } from "./layerPicker";

const frames = {
  "Whole body": "82 -10 736 1780",
  "Head & neck": "294 18 312 368",
  Trunk: "205 191 490 816",
  Arms: "91 248 718 778",
  Legs: "242 717 416 1044",
};
type Area = Group | "Whole body";
function fit(list: MapPart[], group: Area) {
  if (!list.length || list.length > 48) return frames[group];
  const x0 = Math.min(...list.map((p) => p.x - p.width / 2)),
    x1 = Math.max(...list.map((p) => p.x + p.width / 2));
  const y0 = Math.min(...list.map((p) => p.y - p.height / 2)),
    y1 = Math.max(...list.map((p) => p.y + p.height / 2));
  const pad = Math.max(18, Math.min(100, (y1 - y0) * 0.33));
  return [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].join(" ");
}

export function LayerMap({
  items,
  matches,
  q,
  current,
  choose,
  listRef,
  clear,
}: {
  items: MapPart[];
  matches: MapPart[];
  q: string;
  current?: string;
  choose: (part: MapPart) => void;
  listRef: RefObject<HTMLDivElement | null>;
  clear: () => void;
}) {
  const initial = items.find((p) => p.id === current);
  const [area, setArea] = useState<Area>(q ? "Whole body" : (initial?.part ?? "Whole body"));
  const [back, reverse] = useState(false);
  const [hover, select] = useState({ q, part: q ? undefined : initial });
  const mark = (p?: MapPart) => {
    if (hover.q !== q || hover.part !== p) select({ q, part: p });
  };
  const target = hover.q === q ? hover.part : undefined;
  const zone = q ? "Whole body" : area;
  const results = useMemo(
    () => matches.filter((p) => zone === "Whole body" || p.part === zone),
    [matches, zone],
  );
  const showing = useMemo(() => new Set(results), [results]);
  const selected = target && showing.has(target) ? target : q ? results[0] : undefined;
  const heading = results.length === 1 ? "1 muscle" : results.length + " muscle entries";
  const order = useMemo(() => (back ? [...items].reverse() : items), [items, back]);
  const crop = fit(q ? results : [], zone);
  const [x, y, width, height] = crop.split(" ").map(Number);
  const box = back ? [900 - x - width, y, width, height].join(" ") : crop;
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    list.scrollTop = 0;
    const row = !q && current ? list.querySelector<HTMLElement>('[data-muscle-id="' + current + '"]') : null;
    if (row)
      list.scrollTop = Math.max(
        0,
        row.getBoundingClientRect().top -
          list.getBoundingClientRect().top -
          Math.max(44, list.clientHeight * 0.32),
      );
  }, [zone, current, q]);
  function browse(a: Area) {
    setArea(a);
    mark(undefined);
    clear();
  }
  return (
    <div className="browse mapBrowse partBrowse">
      <div className="anatomyMap layerMap">
        <div className="wherePlate">
          <svg viewBox={box} aria-hidden="true">
            <defs>
              <linearGradient id="fibreShade">
                <stop offset="0" stopColor="#994c40" />
                <stop offset=".39" stopColor="#ef9f85" />
                <stop offset=".69" stopColor="#d97e69" />
                <stop offset="1" stopColor="#89433d" />
              </linearGradient>
            </defs>
            <g transform={back ? "translate(900) scale(-1 1)" : undefined}>
              <path className="figureBorder" d={locationPaths.skin} />
              <g transform="scale(.25)">
                {order.map((p) => {
                  const hit = showing.has(p);
                  const lit = hit && (!selected || p === selected);
                  return (
                    <path
                      d={p.d}
                      key={p.id}
                      data-piece={p.id}
                      fill={hit ? "url(#fibreShade)" : "#745661"}
                      fillOpacity={lit ? 0.95 : hit ? 0.49 : 0.34}
                      stroke={lit ? "#4f2620" : "#46333a"}
                      vectorEffect="non-scaling-stroke"
                      strokeWidth={lit ? 0.5 : 0.32}
                      className={hit ? "organContour" : undefined}
                      pointerEvents={hit ? "visiblePainted" : "none"}
                      onPointerMove={(e) => {
                        if (e.pointerType === "mouse") mark(p);
                      }}
                      onClick={() => choose(p)}
                    />
                  );
                })}
                {selected && (
                  <path
                    d={selected.d}
                    data-highlighted={selected.id}
                    fill="#64f5d6"
                    stroke="#affff2"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth="1.35"
                    pointerEvents="none"
                  />
                )}
              </g>
            </g>
          </svg>
        </div>
        <div className="mapTools">
          <button
            type="button"
            onClick={() => reverse(!back)}
            title="Turn the map around"
            aria-label="Turn the map around"
          >
            <RotateCw size={13} />
            {back ? "Back view" : "Front view"}
          </button>
          <select aria-label="Muscle area" value={zone} onChange={(e) => browse(e.target.value as Area)}>
            {Object.keys(frames).map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="discoveries" ref={listRef}>
        {results.length === 0 ? (
          <div className="mapHeading">
            No matching muscles. <button onClick={() => browse("Whole body")}>Show all muscles</button>
          </div>
        ) : (
          <div className="mapCount">
            {heading}
            {selected && <strong>{selected.label}</strong>}
          </div>
        )}
        {results.map((p) => (
          <button
            className="destination locationRow"
            key={p.id}
            data-muscle-id={p.id}
            data-near={p === selected || undefined}
            onClick={() => choose(p)}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") mark(p);
            }}
            onFocus={() => mark(p)}
          >
            <svg className="siteMark" aria-hidden="true" viewBox={p.box}>
              <path d={p.d} fill={p === selected ? "#91ffdc" : "#df8d7b"} />
            </svg>
            <div>
              <strong>{p.label}</strong>
              <span>{p.subtitle}</span>
            </div>
            <ChevronRight size={15} />
          </button>
        ))}
      </div>
    </div>
  );
}
