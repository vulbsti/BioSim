import { sceneQuery } from "./sceneQuery";
import { wordMatch } from "./wordSearch";
import { ChevronRight, MapPin } from "lucide-react";
import { organs } from "./organs";
import outline from "./locations.json" with { type: "json" };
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

export function AnatomyMap({ highlight }: { highlight?: MapKey }) {
  return (
    <div className="anatomyMap">
      <svg viewBox="84 -10 732 1780" aria-hidden="true">
        <path d={outline.skin} fill="#213848" stroke="#6391a6" strokeWidth="5" />
        {locationsList
          .filter((k) => k !== "skin")
          .map((k) => (
            <path
              key={k}
              d={outline[k]}
              fill="#8cb4c2"
              fillOpacity={0.28}
              stroke="#b9d8e2"
              strokeOpacity={0.56}
              strokeWidth="3"
            />
          ))}
        {highlight && (
          <path
            d={outline[highlight]}
            stroke="#92ffeb"
            fill="#49d7bd"
            fillOpacity={0.86}
            strokeLinejoin="round"
            strokeWidth={highlight === "skin" ? 7 : 15}
          />
        )}
      </svg>
      <span>Front view</span>
    </div>
  );
}
export function LocationRow({
  site,
  locate,
  highlight,
}: {
  site: MapKey;
  locate: (k: MapKey) => void;
  highlight: (k: MapKey) => void;
}) {
  return (
    <button
      className="destination locationRow"
      onFocus={() => highlight(site)}
      onPointerEnter={() => highlight(site)}
      onClick={() => locate(site)}
    >
      <MapPin size={16} />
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
