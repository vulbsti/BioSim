import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, X } from "lucide-react";
import type { Study } from "./depth";
import type { Case } from "./model";
import { Surroundings } from "./Surroundings";
import {
  describeSite,
  locateSite,
  neighborhood,
  referenceShapes,
  outletX,
  outletY,
  mapOutlines,
  type Site,
} from "./locationGuide";
import outlines from "./locations.json" with { type: "json" };
import { organs, type Region } from "./organs";

// Round the simplified survey polygons only for the enlargement. Each
// segment remains inside the triangle formed by its adjacent vertices.
function rounded(key: keyof typeof outlines) {
  return outlines[key]
    .split("Z")
    .filter(Boolean)
    .map((loop) => {
      const points = loop
        .slice(1)
        .split(" ")
        .map((s) => s.split(",").map(Number));
      const mid = points.map(([x, y], i) => {
        const [a, b] = points[(i + 1) % points.length];
        return (x + a) / 2 + "," + (y + b) / 2;
      });
      return "M" + mid.at(-1) + "Q" + points.map(([x, y], i) => x + "," + y + " " + mid[i]).join(" ") + "Z";
    })
    .join("");
}
const paths = Object.fromEntries([
  ...(Object.keys(outlines) as Array<keyof typeof outlines>).map((key) => [key, rounded(key)]),
  ["thoracic", mapOutlines.thoracic],
]);
type Props = {
  focus: Region;
  depth: Study;
  id: Case;
  mixed: boolean;
  step: (view: string) => void;
  name: string;
  locate: (region: Region) => void;
  pause: () => void;
};
export function BodyLocation({ focus, depth, id, mixed, step, name, locate, pause }: Props) {
  const { kind, target } = depth;
  const site = locateSite(focus, kind, target);
  const dialog = useRef<HTMLDialogElement>(null);
  const [chosen, choose] = useState<Site>();
  const guide = neighborhood(site, kind);
  const lymph = kind === "lymph" || kind === "lymph-valve";
  const duct = site === "bend";
  const [x, y] = guide.center,
    h = guide.height,
    w = h * 1.32;
  const window = [x - w / 2, y - h / 2, w, h].join(" ");
  const { name: label, place, region } = describeSite(chosen ?? site);
  const all = [site, ...guide.sites.filter((s) => s !== site)];
  const comparison = [...all.filter((s) => s !== (chosen ?? site)), chosen ?? site];
  if (duct) comparison.sort((a, b) => Number(a === "pancreaticDuct") - Number(b === "pancreaticDuct"));
  return (
    <>
      <button
        className="whereBody"
        title="Where in the body?"
        aria-label="Where in the body?"
        aria-haspopup="dialog"
        onClick={() => {
          pause();
          choose(site);
          dialog.current?.showModal();
        }}
      >
        <svg viewBox="0 0 900 1770" aria-hidden="true">
          <path d={paths.skin} stroke="currentColor" strokeWidth="58" fill="#497180" />
          <path
            d={mapOutlines[site]}
            stroke="#96fff0"
            strokeWidth="115"
            strokeLinejoin="round"
            fill={site === "thoracic" ? "none" : "#96fff0"}
          />
        </svg>
        <em>Map</em>
      </button>
      {createPortal(
        <dialog
          className="whereAtlas"
          ref={dialog}
          aria-label="Where in the body?"
          onClose={() => choose(undefined)}
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          {chosen && (
            <div className="whereFrame">
              <div className="whereHeading">
                <div>
                  <span>You’re exploring</span>
                  <h2>{name}</h2>
                </div>
                <button aria-label="Close body map" onClick={() => dialog.current?.close()}>
                  <X size={19} />
                </button>
              </div>
              <Surroundings
                focus={focus}
                depth={depth}
                id={id}
                mixed={mixed}
                step={(address) => {
                  dialog.current?.close();
                  step(address);
                }}
              />
              <div className="whereDrawing">
                <svg viewBox="55 -10 790 1780" aria-hidden="true">
                  <path d={paths.skin} fill="#1c3647" stroke="#72a2b5" strokeWidth={6} />
                  {referenceShapes.map((s) => (
                    <path key={s} d={paths[s]} fill="#79a6b9" fillOpacity=".26" />
                  ))}
                  <path
                    d={paths[chosen]}
                    stroke="#87f5df"
                    strokeWidth={13}
                    fill={chosen === "thoracic" ? "none" : "#63e6ce"}
                    strokeLinejoin="round"
                  />
                  {h < 1650 && (
                    <rect
                      x={x - Math.min(372, w / 2)}
                      y={y - h / 2}
                      width={Math.min(744, w)}
                      height={h}
                      rx="24"
                      fill="#a7efe4"
                      fillOpacity=".08"
                      stroke="#8fdfdf"
                      strokeWidth="9"
                    />
                  )}
                </svg>
                <svg
                  viewBox={window}
                  preserveAspectRatio="xMidYMid meet"
                  role="img"
                  aria-label={label + " in a front view of the body"}
                >
                  <path d={paths.skin} stroke="#557a90" fill="#172c3c" vectorEffect="non-scaling-stroke" />
                  {referenceShapes
                    .filter(
                      (s) =>
                        s !== chosen && !all.includes(s as Site) && !(s === "gut" && all.includes("colon")),
                    )
                    .map((s) => (
                      <path
                        key={s}
                        d={paths[s]}
                        fill="#75a2b6"
                        fillOpacity=".13"
                        stroke="#99bdcf"
                        strokeOpacity=".28"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                  {comparison
                    .filter((s) => s !== "thoracic")
                    .map((s) => (
                      <path
                        key={s}
                        className={
                          s === "pancreaticDuct"
                            ? "mapDuct"
                            : s === chosen
                              ? "here"
                              : s === site
                                ? "neighbor originSite"
                                : "neighbor"
                        }
                        d={paths[s]}
                        vectorEffect="non-scaling-stroke"
                        onClick={() => choose(s)}
                      >
                        <title>{describeSite(s).name}</title>
                      </path>
                    ))}
                  {lymph && (
                    <g stroke="#ffd087" strokeLinejoin="round" strokeLinecap="round">
                      <path
                        d={mapOutlines.thoracic}
                        fill="none"
                        strokeWidth={chosen === "thoracic" ? 4 : 3}
                        vectorEffect="non-scaling-stroke"
                        style={{
                          pointerEvents: all.includes("thoracic") ? "stroke" : "none",
                          cursor: "pointer",
                        }}
                        onClick={() => choose("thoracic")}
                      >
                        <title>Illustrated thoracic duct</title>
                      </path>
                      <circle
                        onClick={() => choose("leftVeins")}
                        style={{ cursor: "pointer" }}
                        cx={outletX}
                        cy={outletY}
                        r={h * 0.025}
                        strokeWidth="2"
                        fill="#123a42"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  )}
                </svg>
              </div>
              <p className="whereNote">
                Front view · the body’s left is on your right
                {lymph && <b>Gold · illustrated thoracic duct and outlet</b>}
                {duct && <b>Gold · pancreatic duct</b>}
              </p>
              <div role="group" aria-label="Compare positions" className="whereSites">
                {all.map((s) => (
                  <button
                    key={s}
                    onClick={() => choose(s)}
                    aria-pressed={s === chosen}
                    aria-current={s === site ? "location" : undefined}
                  >
                    {describeSite(s).name}
                  </button>
                ))}
              </div>
              <div className="wherePlace" aria-live="polite">
                <strong>{label}</strong> ·{" "}
                {chosen === "bend" && kind === "trypsin-start"
                  ? "At the lining here, enteropeptidase switches on trypsin arriving in its inactive form."
                  : chosen === "bend" && kind === "lipase-cut"
                    ? "Lipase arrives through the duct and acts on a fat droplet here."
                    : chosen === "leftVeins" && lymph
                      ? "Lymph joins blood here in this example. The exact outlet varies."
                      : place}
              </div>
              <div className="whereFoot">
                <span>Atlas landmarks only. A sample can represent many sites.</span>
                <button
                  onClick={() => {
                    dialog.current?.close();
                    locate(region);
                  }}
                >
                  Show {organs[region][0].toLowerCase()} on body <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </dialog>,
        document.body,
      )}
    </>
  );
}
