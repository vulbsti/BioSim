import { ChevronRight, RotateCw } from "lucide-react";
import { useLayoutEffect, useMemo, useState, type RefObject } from "react";
import { locationPaths } from "./locationGuide";
import { layerLabels, partNoun, type Layer, type Group, type MapPart } from "./layerPicker";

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
  layer,
  items,
  matches,
  q,
  current,
  choose,
  listRef,
  clear,
}: {
  layer: Layer;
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
  const noun = partNoun(layer);
  const heading = results.length === 1 ? "1 " + noun + " entry" : results.length + " " + noun + " entries";
  const vascular = layer === "vessels";
  const tint = (p: MapPart) =>
    p.key === "veins"
      ? "#75adf2"
      : p.key === "vessels"
        ? "#f38276"
        : p.key === "bones"
          ? "#e5dbc4"
          : "#df8d7b";
  const order = useMemo(() => (back ? [...items].reverse() : items), [items, back]);
  const crop = fit(q ? results : [], zone);
  const [x, y, width, height] = crop.split(" ").map(Number);
  const box = back ? [900 - x - width, y, width, height].join(" ") : crop;
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    list.scrollTop = 0;
    const row =
      !q && current ? list.querySelector<HTMLElement>('[data-structure-id="' + current + '"]') : null;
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
              <linearGradient id="boneShade">
                <stop offset="0" stopColor="#928070" />
                <stop offset=".45" stopColor="#efe8d5" />
                <stop offset="1" stopColor="#b8a897" />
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
                      data-piece={q && p === selected ? undefined : p.id}
                      fill={
                        hit
                          ? vascular
                            ? tint(p)
                            : layer === "bones"
                              ? "url(#boneShade)"
                              : "url(#fibreShade)"
                          : "#526679"
                      }
                      fillOpacity={lit ? 0.95 : hit ? 0.49 : 0.34}
                      stroke={
                        vascular
                          ? hit
                            ? tint(p)
                            : "#577080"
                          : lit
                            ? layer === "bones"
                              ? "#625849"
                              : "#4f2620"
                            : "#3c4555"
                      }
                      strokeOpacity={lit ? 1 : hit ? 0.52 : 0.4}
                      vectorEffect="non-scaling-stroke"
                      strokeWidth={vascular ? (lit ? 1.03 : 0.56) : lit ? 0.5 : 0.32}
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
                    data-piece={q ? selected.id : undefined}
                    className={q ? "organContour" : undefined}
                    onClick={() => choose(selected)}
                    fill="#64f5d6"
                    stroke="#affff2"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={vascular ? 2.25 : 1.35}
                    pointerEvents={q ? "visiblePainted" : "none"}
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
          <select
            aria-label={noun[0].toUpperCase() + noun.slice(1) + " area"}
            value={zone}
            onChange={(e) => browse(e.target.value as Area)}
          >
            {Object.keys(frames).map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="discoveries" ref={listRef}>
        {results.length === 0 ? (
          <div className="mapHeading">
            No matches.{" "}
            <button onClick={() => browse("Whole body")}>Show all {layerLabels[layer].toLowerCase()}</button>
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
            data-structure-id={p.id}
            data-muscle-id={layer === "muscle" ? p.id : undefined}
            data-near={p === selected || undefined}
            onClick={() => choose(p)}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") mark(p);
            }}
            onFocus={() => mark(p)}
          >
            <svg className="siteMark" aria-hidden="true" viewBox={p.box}>
              <path
                d={p.d}
                fill={p === selected ? "#91ffdc" : tint(p)}
                stroke={p === selected ? "#91ffdc" : tint(p)}
                strokeWidth=".9"
                vectorEffect="non-scaling-stroke"
              />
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
