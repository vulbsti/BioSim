import { useMemo, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Route, X, MoveRight, Clock3 } from "lucide-react";
import { display, experiments, readings, steps, timeLabel, type Series, type Metric } from "./model";
import outline from "./locations.json" with { type: "json" };
import { locationsList } from "./landmarks";
import { stopPicture, usePreviews } from "./gallery";
import type { Region } from "./organs";
import type { Portion } from "./balance";
import {
  pathsFor,
  pathSelection,
  intervalMetric,
  type Stop,
  type Location,
  type PathPosition,
} from "./paths";

function seriesCurve(data: Series, m: Metric) {
  const first = +intervalMetric(m);
  const values = data.frames.slice(first).map((f) => f[m]);
  const high = Math.max(...values),
    low = Math.min(...values);
  const y = (v: number) => (high - low < 0.00001 ? 17 : 29 - ((v - low) * 24) / (high - low));
  const curve = values
    .map((v, n) => (n ? "L" : "M") + ((128 * (n + first)) / steps).toFixed(1) + "," + y(v).toFixed(1))
    .join("");
  return { curve, first, y };
}
function TrailLine({ data, m, i }: { data: Series; m: Metric; i: number }) {
  const { curve, first, y } = useMemo(() => seriesCurve(data, m), [data, m]);
  const pct = (i / steps) * 128,
    f = data.frames[i];
  const unit = readings[m][1].replace(/×.*/, "×").replace("% full", "%").replace("% store/min", "%/min");
  return (
    <>
      <svg aria-hidden="true" className="pathGraph" viewBox="-4 0 136 34">
        <path d={curve + "L128 33H0Z"} fill="currentColor" fillOpacity=".055" />
        <path d={curve} stroke="currentColor" fill="none" />
        <path d={"M" + pct + " 0v34"} stroke="#c4dadc" strokeOpacity=".37" />
        {i >= first && <circle cx={pct} cy={y(f[m])} fill="white" r="2.9" />}
      </svg>
      <strong title={readings[m][0] + " · " + readings[m][1]}>
        {i >= first ? display(f, m) : "—"}
        <small>{unit}</small>
      </strong>
    </>
  );
}
// The picture is the same side-on camera and 416 x 232 framing as
// Explore's flavor preview. Ring the two sites, leaving the image still.
function MouthMap({ src, active, go }: { src: string; active?: Stop; go: (kind: string) => void }) {
  const kind = active?.view.split("~")[0];
  const highlight = (cell: string) => !kind || kind === "flavor" || kind === cell;
  return (
    <div className="mouthMap" role="group" aria-label="Sensory sites">
      <button
        type="button"
        onClick={() => go("smell-cells")}
        aria-label="Inspect the roof of the nose"
        data-show={highlight("smell-cells")}
      >
        <b>Smell</b>
        <span>Aroma in air</span>
      </button>
      <svg aria-hidden="true" viewBox="59 -28 298 292">
        <image href={src} width="416" height="232" />
        <g className="odorMark" data-show={highlight("smell-cells")}>
          <path d="M208 -27 V23" />
          <path className="reachAcross" d="M54 34H181" />
          <ellipse cx="208" cy="34" rx="27" ry="10" />
        </g>
        <g className="tasteMark" data-show={highlight("taste-bud")}>
          <path d="M189 175V205 Q189 218 199 225 T208 262" />
          <path className="reachAcross" d="M216 163H362" />
          <ellipse cx="189" cy="163" rx="27" ry="12" />
        </g>
      </svg>
      <button
        type="button"
        onClick={() => go("taste-bud")}
        aria-label="Inspect the tongue"
        data-show={highlight("taste-bud")}
      >
        <b>Taste</b>
        <span>Sugar in saliva</span>
      </button>
    </div>
  );
}
function area(stop: Stop): Location | undefined {
  if (stop.area) return stop.area;
  if (stop.region && Object.hasOwn(outline, stop.region)) return stop.region as Location;
}
function Landmarks({ active, rows }: { active?: Stop; rows: Stop[] }) {
  const highlight = active && area(active),
    sites = new Set(rows.map((s) => area(s)));
  return (
    <div className="processAtlas" aria-hidden="true">
      <svg viewBox="44 -10 812 1790">
        <defs>
          <radialGradient id="processSkin">
            <stop stopColor="#365469" />
            <stop offset="1" stopColor="#1b3041" />
          </radialGradient>
        </defs>
        <path d={outline.skin} fill="url(#processSkin)" stroke="#6c91a6" strokeWidth="4.4" />
        {locationsList
          .filter((k) => k !== "skin")
          .map((k) => (
            <path
              key={k}
              d={outline[k]}
              fill="#83a8b5"
              stroke="#b1cddd"
              fillOpacity=".23"
              strokeOpacity=".32"
              strokeWidth="3"
            />
          ))}
        {[...sites].map(
          (k) =>
            k &&
            k !== "skin" && (
              <path
                key={k}
                d={outline[k]}
                fill="#5dcec3"
                fillOpacity=".39"
                stroke="#50d5bf"
                strokeOpacity=".68"
                strokeWidth={k === "pituitary" ? 13 : 3}
              />
            ),
        )}
        {highlight && (
          <path
            className="hotArea"
            d={outline[highlight]}
            stroke="#ffcb81"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="#ffae70"
            fillOpacity={highlight === "skin" ? 0.19 : 0.93}
            strokeWidth={highlight === "pituitary" ? 27 : highlight === "skin" ? 6 : 8}
          />
        )}
      </svg>
    </div>
  );
}

export function Paths({
  data,
  i,
  seek,
  focus,
  view,
  portion,
  watch,
  position,
  pause,
  open,
  pending,
}: {
  data: Series;
  i: number;
  seek: (i: number) => void;
  focus: Region | null;
  view: string;
  portion: Portion;
  watch: boolean;
  pause: () => void;
  position?: PathPosition;
  open: (where: PathPosition, alreadyHere?: boolean, ride?: boolean) => void;
  pending: boolean;
}) {
  const modal = useRef<HTMLDialogElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false),
    [label, select] = useState(""),
    [over, point] = useState(-1);
  const { id, dose } = data,
    mixed = data.recipe === "mixed",
    caseInfo = experiments[id];
  const paths = pathsFor(id, mixed);
  const here = position ?? pathSelection(id, mixed, focus, view, portion, watch);
  const path = paths.find((p) => p.label === label) ?? here.path;
  const current = path === here.path ? here.index : -1;
  const active = over >= 0 ? over : current;
  function activate(label: string) {
    select(label);
    point(-1);
    if (scroll.current) scroll.current.scrollTop = 0;
  }
  const pictures = usePreviews(show, false);
  const previews = path.stops.map((stop) => pictures[stopPicture(id, stop)]);
  const flavorMap = path.label === "Flavor" && pictures["stomach-flavor"];
  function visit(n: number) {
    const s = path.stops[n];
    if (!s) return;
    modal.current?.close();
    const same = path.label === "Flavor" ? s.view.split("~")[0] === view.split("~")[0] : s.view === view;
    open({ path, index: n }, s.region === focus && same && current === n);
  }
  const delivery = path.stops.findIndex((s) => s.key === "delivery");
  const setsTime = path.stops.filter((s) => !!s.metric).length > 1;
  return (
    <>
      <button
        type="button"
        className="seePath"
        aria-label="Paths"
        aria-haspopup="dialog"
        title="Follow a process in this experiment"
        disabled={pending}
        onClick={() => {
          pause();
          setShow(true);
          activate(here.path.label);
          modal.current?.showModal();
          requestAnimationFrame(() =>
            scroll.current?.querySelector('[aria-current="step"]')?.scrollIntoView({ block: "nearest" }),
          );
        }}
      >
        <Route size={17} />
        <span>Paths</span>
      </button>
      <dialog
        ref={modal}
        className="pathsPanel"
        aria-labelledby="pathTitle"
        onClose={() => setShow(false)}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        {show && (
          <div className="pathsContent">
            <div className="pathTop">
              <div>
                <span>
                  {caseInfo.name} · {dose} {caseInfo.unit}
                  {data.id === "meal" ? " carbs" + (mixed ? " · mixed" : "") : ""}
                  {" · " + path.stops.length + " stops"}
                </span>
                <h2 id="pathTitle">{path.title}</h2>
              </div>
              <button autoFocus aria-label="Close paths" onClick={() => modal.current?.close()}>
                <X size={21} />
              </button>
            </div>
            <div className="pathChoice" role="group" aria-label="Follow a process">
              {paths.map((p) => (
                <button key={p.label} aria-pressed={p === path} onClick={() => activate(p.label)}>
                  {p.label}
                </button>
              ))}
            </div>
            {delivery >= 0 ? (
              <button
                className="travelBlood"
                type="button"
                aria-label={
                  path.label === "Protein" ? "Follow amino acids to muscle" : "Follow glucose to muscle"
                }
                disabled={pending}
                onClick={() => {
                  modal.current?.close();
                  open({ path, index: delivery }, false, true);
                }}
              >
                <Route size={17} aria-hidden="true" />
                <span>
                  <b>
                    {path.label === "Protein" ? "Follow amino acids to muscle" : "Follow glucose to muscle"}
                  </b>
                  <small>From the gut through the heart and lungs</small>
                </span>
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            ) : (
              <p className="pathHint">
                {path.hint}
                {path.stops.some((s) => s.metric && readings[s.metric][1].startsWith("×"))
                  ? " Multiples compare with rest."
                  : ""}
              </p>
            )}
            <div className={"pathRows" + (previews.some(Boolean) ? " withPictures" : "")}>
              {flavorMap ? (
                <MouthMap
                  src={flavorMap}
                  active={path.stops[active]}
                  go={(kind) => visit(path.stops.findIndex((s) => s.view === kind))}
                />
              ) : (
                <Landmarks rows={path.stops} active={path.stops[active]} />
              )}
              <div ref={scroll} className="pathList" onPointerLeave={() => point(-1)}>
                {path.stops.map((s, n) => (
                  <button
                    key={n}
                    type="button"
                    className="pathStop"
                    aria-current={current === n ? "step" : undefined}
                    aria-label={"Open " + s.name.toLowerCase()}
                    aria-description={
                      s.metric
                        ? s.measure +
                          " · " +
                          (intervalMetric(s.metric) && !i
                            ? "No preceding interval"
                            : display(data.frames[i], s.metric) + " " + readings[s.metric][1])
                        : s.measure + " · Local view"
                    }
                    onPointerEnter={() => point(n)}
                    onFocus={() => point(n)}
                    onClick={() => visit(n)}
                  >
                    <i>{n + 1}</i>
                    {previews[n] && (
                      <img
                        className="pathPreview"
                        title="Example view · readings follow the time below"
                        decoding="async"
                        alt=""
                        src={previews[n]}
                      />
                    )}
                    <span>
                      {s.name}
                      <small>{s.measure}</small>
                    </span>
                    {s.metric ? (
                      <TrailLine data={data} m={s.metric} i={i} />
                    ) : (
                      <em>
                        <MoveRight size={16} />
                        Local view
                      </em>
                    )}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
            </div>
            <div
              className="pathTime"
              title="Read each curve on its own scale. Drag to change the experiment time."
            >
              <div>
                <Clock3 size={16} />
                <strong>{timeLabel(data.frames[i].time)}</strong>
              </div>
              {setsTime ? (
                <input
                  style={{ "--now": String((100 * i) / steps) + "%" } as CSSProperties}
                  aria-label="Time across organs"
                  min={0}
                  max={steps}
                  type="range"
                  value={i}
                  aria-valuetext={timeLabel(data.frames[i].time)}
                  onChange={(e) => seek(+e.currentTarget.value)}
                />
              ) : (
                <span>Body paused during these local examples</span>
              )}
              {setsTime && <span>{caseInfo.minutes} min</span>}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
export function PathBar({
  position,
  heldAt,
  detour,
  pending,
  open,
  leave,
}: {
  position: PathPosition;
  heldAt?: number;
  detour: boolean;
  pending: boolean;
  open: (p: PathPosition) => void;
  leave: () => void;
}) {
  const { path, index } = position;
  const previous = path.stops[index - 1],
    stop = path.stops[index],
    next = path.stops[index + 1];
  return (
    <nav className="pathBar" aria-label="Following a path">
      <button
        type="button"
        onClick={() => open({ path, index: index - 1 })}
        aria-label="Previous stop"
        title={previous?.name}
        disabled={pending || !previous}
      >
        <ChevronLeft size={18} />
      </button>
      <div className="pathPlace" aria-live="polite">
        <small>
          <span>
            {path.label} · {index + 1} of {path.stops.length}
          </span>
          {heldAt !== undefined && (
            <time
              dateTime={"PT" + heldAt + "S"}
              title={"Experiment held at " + timeLabel(heldAt)}
              aria-label={"Experiment held at " + timeLabel(heldAt)}
            >
              <Clock3 size={11} aria-hidden />
              {timeLabel(heldAt)}
            </time>
          )}
        </small>
        {detour ? (
          <button
            type="button"
            title={"Return to " + stop.name.toLowerCase()}
            disabled={pending}
            onClick={() => open(position)}
          >
            Resume here
          </button>
        ) : (
          <strong>{stop.name}</strong>
        )}
      </div>
      {next ? (
        <button
          type="button"
          className="continuePath"
          disabled={pending}
          aria-label="Next stop"
          aria-description={next.name}
          title={next.name}
          onClick={() => open({ path, index: index + 1 })}
        >
          <span>{next.name}</span>
          <b>Next</b>
          <ChevronRight size={17} />
        </button>
      ) : (
        <button type="button" className="continuePath" onClick={leave}>
          Finish
        </button>
      )}
      <button aria-label="Leave path" title="Leave path and show layers" onClick={leave}>
        <X size={16} />
      </button>
    </nav>
  );
}
