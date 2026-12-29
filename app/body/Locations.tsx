import { sceneQuery } from "./sceneQuery";
import { wordMatch } from "./wordSearch";
import { ChevronRight } from "lucide-react";
import { organs } from "./organs";
import { locationPaths as paths, mapOutlines } from "./locationGuide";
import { locations, locationsList, type MapKey } from "./landmarks";

export function findLocations(q: string) {
  const { terms, locating } = sceneQuery(q);
  const phrase = locating && terms ? terms : q;
  return locationsList
    .filter((k) => {
      const label = [k, organs[k][0], locations[k][0], locations[k][2]].join(" ");
      return wordMatch(phrase, label);
    })
    .sort(
      (a, b) =>
        Number(organs[b][0].toLowerCase() === phrase.trim().toLowerCase()) -
        Number(organs[a][0].toLowerCase() === phrase.trim().toLowerCase()),
    );
}

// The survey view is for finding an area. Keep the part names as
// separate targets as small glands overlap in a front projection.
export const windows = {
  "Whole body": "58 -10 784 1780",
  "Head & neck": "329 -4 242 300",
  Chest: "281 239 338 284",
  Abdomen: "276 445 348 393",
  Pelvis: "271 649 358 346",
};
export type Area = keyof typeof windows;
export function mapArea(k: MapKey): Area {
  const zone = locations[k][0];
  if (zone === "Head" || zone === "Neck") return "Head & neck";
  if (zone === "Chest" || zone === "Abdomen" || zone === "Pelvis") return zone;
  return "Whole body";
}
const color: Record<MapKey, string> = {
  brain: "#d99493",
  pineal: "#f1b873",
  pituitary: "#d890c7",
  thyroid: "#ff8985",
  parathyroids: "#ffda86",
  thymus: "#d5aacf",
  lungs: "#f3a4a2",
  heart: "#f26465",
  liver: "#bb6855",
  gallbladder: "#91c67d",
  stomach: "#fdaf84",
  pancreas: "#efbf68",
  spleen: "#c37baa",
  adrenals: "#f7c68e",
  kidneys: "#d47a83",
  gut: "#eca37b",
  bladder: "#e0bb7c",
  skin: "#87b7c6",
};
const layers: MapKey[] = [
  "brain",
  "pituitary",
  "pineal",
  "thyroid",
  "parathyroids",
  "lungs",
  "heart",
  "thymus",
  "gut",
  "kidneys",
  "liver",
  "stomach",
  "spleen",
  "adrenals",
  "pancreas",
  "gallbladder",
  "bladder",
];
// The symbol in the list and the hit region are views of the same outline.
// Fit each symbol separately so even a tiny gland is easy to recognise.
function frame(k: MapKey) {
  const pts = Array.from(mapOutlines[k].matchAll(/(\d+),(\d+)/g), ([, x, y]) => [+x, +y]);
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  const w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  const pad = Math.max(w, h) * 0.08;
  return [x - pad, y - pad, w + 2 * pad, h + 2 * pad].join(" ");
}
const symbols = Object.fromEntries(locationsList.map((k) => [k, frame(k)]));
export function AnatomyMap({
  highlight,
  area,
  setArea,
  choose,
  focus,
  sites,
}: {
  highlight?: MapKey;
  area: Area;
  setArea: (v: Area) => void;
  choose: (k: MapKey) => void;
  focus: (k: MapKey) => void;
  sites: MapKey[];
}) {
  const overview = area === "Whole body";
  return (
    <div className="anatomyMap">
      <div className="wherePlate">
        <svg viewBox={windows[area]} aria-hidden="true">
          <path
            d={paths.skin}
            className="figureBorder"
            style={sites.length === 1 && sites[0] === "skin" ? { cursor: "pointer" } : undefined}
            onClick={() => {
              if (sites.length === 1 && sites[0] === "skin") choose("skin");
            }}
          />
          {["spine", "cage", "pelvic", "limbs", "windpipe", "jaw"].map((k) => (
            <path
              key={k}
              d={paths[k]}
              fill="#80bdd9"
              fillOpacity=".12"
              stroke="#a2cdd9"
              vectorEffect="non-scaling-stroke"
              strokeOpacity=".25"
              strokeWidth=".6"
            />
          ))}
          {layers.map((k) => {
            const visible = sites.includes(k),
              active = k === highlight;
            const select = visible && (!overview || sites.length === 1);
            return (
              <path
                key={k}
                d={paths[k]}
                data-outline={k}
                className={select ? "organContour" : undefined}
                fill={color[k]}
                fillOpacity={active ? 1 : !visible ? 0.09 : highlight ? 0.38 : 0.82}
                stroke={color[k]}
                strokeOpacity={visible ? 1 : 0.25}
                vectorEffect="non-scaling-stroke"
                strokeWidth={active ? 1.6 : 0.75}
                style={{ pointerEvents: select ? "visiblePainted" : "none" }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") focus(k);
                }}
                onClick={() => choose(k)}
              />
            );
          })}
          {highlight && (
            <path
              d={paths[highlight]}
              fill="#66f4d7"
              stroke="#b4fff1"
              className="chosenShape"
              data-chosen={highlight}
              fillOpacity={highlight === "skin" ? 0.3 : 0.8}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              strokeWidth="1.7"
              pointerEvents="none"
            />
          )}
          {overview &&
            sites.length > 1 &&
            (
              [
                ["Head & neck", 0, 275],
                ["Chest", 275, 208],
                ["Abdomen", 483, 299],
                ["Pelvis", 782, 150],
              ] as const
            ).map(([label, y, h]) => (
              <rect
                key={label}
                data-area={label}
                x="265"
                width="370"
                y={y}
                height={h}
                rx={38}
                className="bodyBand"
                onClick={() => setArea(label)}
              />
            ))}
        </svg>
      </div>
      <div className="mapFocus" aria-live="polite">
        {highlight
          ? organs[highlight][0]
          : overview
            ? sites.length > 1
              ? "Pick an area"
              : "Front view"
            : area}
      </div>
      <div role="group" aria-label="Enlarge an area" className="areaKeys">
        {(Object.keys(windows) as Area[]).map((label) => (
          <button type="button" key={label} aria-pressed={label === area} onClick={() => setArea(label)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
export function LocationRow({
  site,
  locate,
  highlight,
  active,
}: {
  active?: boolean;
  site: MapKey;
  locate: (k: MapKey) => void;
  highlight: (k: MapKey) => void;
}) {
  return (
    <button
      className="destination locationRow"
      data-place={site}
      data-near={active || undefined}
      onFocus={() => highlight(site)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") highlight(site);
      }}
      onClick={() => locate(site)}
    >
      <svg viewBox={symbols[site]} className="siteMark" aria-hidden="true">
        <path
          d={paths[site]}
          fill={active ? "#80f8da" : color[site]}
          stroke={active ? "#bdffed" : color[site]}
          strokeWidth=".8"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div>
        <strong>{organs[site][0]}</strong>
        <span>
          {locations[site][0]} · {locations[site][1]}
        </span>
      </div>
      <ChevronRight size={16} />
    </button>
  );
}
