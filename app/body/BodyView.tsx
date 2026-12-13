import { links } from "./explanation";
import { transfers } from "./transfers";
import type { Share } from "./balance";
import { micro } from "./micro";
import { trails } from "./trails";
import { gasLabel } from "./oxygen";
import { useEffect, useRef, useState, useMemo } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Minus, Plus, Crosshair, Rotate3D, Maximize2, Minimize2 } from "lucide-react";
import { loadBody, paint, type BodyMeshes } from "./anatomy";
import {
  closeUp,
  interior,
  type Lens,
  type Interior,
  region,
  type Piece,
  activityKey,
  detailsFor,
  picked,
  isLayer,
  studyLabels,
  type Detail,
} from "./explore";
import { organs, regions, type Region } from "./organs";
import { type Series, type Frame, type Case, type Metric, display, readings } from "./model";
import { flowLayer } from "./flow";
const highlights: Record<Case, Partial<Record<Region, Metric>>> = {
  run: { heart: "heartRate", muscle: "muscleFlow", lungs: "breaths" },
  meal: { stomach: "stomach", gut: "gut", liver: "mealLiver", pancreas: "insulin" },
  drink: { stomach: "water", gut: "intestinalWater", kidneys: "urine", bladder: "bladder" },
  heat: { heart: "heartRate", skin: "sweat", kidneys: "urine" },
};
type Props = {
  pulse: string;
  view: string;
  study: (mode: string) => void;
  id: Case;
  frame: Frame;
  rest: Frame;
  series: Series;
  reference: Frame;
  focus: Region | null;
  select: (id: Region | null) => void;
  moving: boolean;
  stage: number;
  shares: Share[];
  metric: Metric;
  trace: (m: Metric) => void;
};
const pins: [Region, number, number][] = [
  ["brain", 1, 7],
  ["lungs", -1, 17],
  ["heart", 1, 22],
  ["liver", -1, 29],
  ["stomach", 1, 32],
  ["kidneys", -1, 38],
  ["gut", 1, 42],
  ["bladder", -1, 49],
  ["muscle", 1, 61],
  ["pancreas", -1, 45],
  ["skin", 1, 63],
];
const placement: Partial<Record<Case, Partial<Record<Region, number>>>> = {
  meal: { liver: 17, stomach: 24, pancreas: 40, gut: 59 },
  drink: { stomach: 16, kidneys: 33, gut: 48, bladder: 68 },
  heat: { heart: 22, kidneys: 37, skin: 53 },
};
function extent(r: Region | null, lens: Lens, isolated: Interior | null) {
  if (
    r === "kidneys" &&
    (lens === "Activity" || (lens === "Inside" && (!isolated || isolated === "drainage")))
  )
    return "urinary";
  if (lens === "Inside" && r === "bladder") return isolated === "outlet" ? "outlet" : "bladder";
  if (lens === "Inside" && r === "stomach")
    return !isolated || isolated === "esophagus" ? "esophagus" : "stomach";
  if (lens === "Inside" && r === "lungs" && (!isolated || isolated === "diaphragm")) return "chest";
  return "surface";
}

export function BodyView(props: Props) {
  const [available, setAvailable] = useState<Set<Piece>>(new Set()),
    [parts, setParts] = useState<Detail[]>([]),
    [overview, locatePart] = useState(false),
    [maximized, maximize] = useState(false),
    [filter, setFilter] = useState(""),
    [reveal, setReveal] = useState(75);
  const levels = useMemo(() => {
    const rows = [...props.series.frames, ...props.series.reference];
    const keys = new Set([...Object.values(highlights[props.id]), props.metric]);
    const max: Partial<Record<Metric, number>> = {};
    for (const key of keys) max[key] = Math.max(0.001, ...rows.map((f) => f[key]));
    return max;
  }, [props.series, props.id, props.metric]);
  const marked = links[props.metric]?.[0];
  const organ = props.stage < 0 ? props.focus : null;
  const layer = isLayer(organ);
  const { view, study } = props;
  const active = organ ? activityKey(organ, props.id) : null;
  const keys = (Object.keys(interior) as Interior[]).filter(
    (k) => interior[k][0] === organ && (available.has(k) || organ === "skin"),
  );
  const options = useMemo(
    () => (layer ? parts.filter((p) => region(p.key) === organ) : []),
    [parts, layer, organ],
  );
  const selection = options.find((p) => p.id === view) ?? null;
  const isolated = keys.find((k) => k === view) ?? null;
  const inside = !!(selection || isolated || (view === "inside" && (layer || keys.length > 0)));
  const lens: Lens = !organ || (view === "activity" && active) ? "Activity" : inside ? "Inside" : "Surface";
  const menu = useMemo(() => {
    if (!inside) return null;
    const query = filter.trim().toLowerCase();
    const matches = options.filter(
      (p) => p === selection || (p.name + " " + p.id).toLowerCase().includes(query),
    );
    return (
      <>
        <option value="">
          {query ? matches.length + " matches" : "Choose a part (" + options.length + ")"}
        </option>
        {matches.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.name} · {entry.id}
          </option>
        ))}
      </>
    );
  }, [options, inside, filter, selection]);
  const locate = !!selection && overview;
  const zone = locate ? "locator" : extent(organ, lens, isolated);
  const tint =
    active && (active === "stomach" || active === "water" || props.rest[active] <= 0)
      ? display(props.frame, active) + " " + readings[active][1]
      : active
        ? (props.frame[active] / props.rest[active]).toFixed(2) + "× rest"
        : "";
  useEffect(() => {
    locatePart(false);
    setFilter("");
  }, [selection, inside]);
  useEffect(() => {
    setReveal(75);
  }, [organ]);
  useEffect(() => {
    if (!maximized) return;
    if (props.stage >= 0) {
      maximize(false);
      return;
    }
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") maximize(false);
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [maximized, props.stage]);
  const marker = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null),
    root = useRef<HTMLDivElement>(null),
    zoom = useRef((n: number) => {}),
    live = useRef({ ...props, detail: false, lens, reveal, isolated, selection, zone });
  const [wide, showAll] = useState<Case | null>(null);
  const detail = !props.focus && wide !== props.id && (props.id === "meal" || props.id === "drink");
  live.current = { ...props, detail, lens, reveal, isolated, selection, zone };
  const total = props.shares.reduce((a, [key]) => a + props.frame[key], 0);
  const showBar = props.shares.length > 0 && !inside;
  const heading = props.focus
    ? "Kidney filtration"
    : props.id === "meal"
      ? "This meal"
      : props.id === "drink"
        ? "This drink"
        : "Water lost";
  const [state, set] = useState("loading"),
    [percent, progress] = useState(0);
  useEffect(() => {
    const canvas = ref.current!,
      board = root.current!,
      ctl = new AbortController();
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      set("error");
      return;
    }
    const camera = new T.PerspectiveCamera(27, 1, 1, 11000),
      scene = new T.Scene(),
      orbit = new OrbitControls(camera, canvas);
    const tracks = trails();
    const details = new Map<number, ReturnType<typeof micro>>();
    scene.add(tracks.root);
    renderer.setPixelRatio(Math.min(1.65, Math.max(1.12, devicePixelRatio)));
    orbit.enableDamping = true;
    orbit.enablePan = false;
    orbit.rotateSpeed = 0.68;
    let flow: ReturnType<typeof flowLayer> | undefined;
    let effects: ReturnType<typeof transfers> | undefined,
      oldCase: Case | undefined,
      wasDetail = false;
    let meshes: BodyMeshes | undefined,
      was: Region | null | undefined,
      oldStage = -2,
      last = 0,
      phase = 0,
      resp = 0,
      travel = 0,
      distance = 0,
      dirty = true;
    let enlarged: T.Mesh | undefined;
    const center = new T.Vector3(),
      arr = Array.from(board.querySelectorAll<HTMLButtonElement>(".tag"));
    function frame(focus: Region | null, keepView = false) {
      // When the inspector opens, the available height changes. Fit to
      // that space without losing the viewer's angle or relative zoom.
      const relative =
        keepView && distance > 0 ? camera.position.clone().sub(center).divideScalar(distance) : null;
      center.set(0, 855, 0);
      let size = Math.max(1890, 1040 / camera.aspect);
      if (focus && meshes) {
        const box = new T.Box3();
        const { selection, zone } = live.current;
        if (zone === "locator") box.expandByObject(meshes.get("skin")!);
        else if (selection) box.copy(selection.bounds);
        else {
          const include: Piece[] = [focus];
          if (focus === "lungs") include.push("airway");
          if (focus === "muscle" && live.current.stage < 0) include.push("bones");
          if (focus === "vessels") include.push("veins");
          if (zone === "urinary") include.push("ureters", "bladder");
          if (zone === "chest") include.push("diaphragm");
          if (zone === "bladder") include.push("kidneys", "inflow", "outlet");
          if (zone === "outlet") include.push("outlet");
          if (zone === "esophagus") include.push("esophagus", "exit");
          if (zone === "stomach") include.push("exit");
          for (const key of include) {
            const m = meshes.get(key);
            if (m) box.expandByObject(m);
          }
        }
        box.getCenter(center);
        const v = box.getSize(new T.Vector3());
        size = Math.max(v.y, v.x / camera.aspect, v.z, 12) * (selection ? 1.48 : 1.34);
        if (focus === "bladder" && zone === "surface") {
          size *= 1.33;
          center.y += 8;
        }
      }
      if (live.current.detail) {
        center.set(0, 1053, 10);
        size = Math.max(555, 490 / camera.aspect);
      }
      const stage = live.current.stage;
      if (stage === 1 || stage === 4) {
        size = Math.max(stage === 1 ? 9.5 : 8.8, 11.75 / camera.aspect);
        center.set(0, stage === 1 ? 0.47 : -0.4, 0);
        camera.near = 0.1;
      } else {
        camera.near = 1;
        if (stage === 3) {
          size = Math.max(950, 590 / camera.aspect);
          center.set(0, 1045, 0);
        }
        if (stage === 2) {
          size = Math.max(208, 222 / camera.aspect);
          center.set(18, 1328, 20);
        }
      }
      camera.updateProjectionMatrix();
      distance = size / (2 * Math.tan((27 * Math.PI) / 360));
      orbit.minDistance = distance * 0.25;
      orbit.maxDistance = distance * 1.7;
      if (relative) camera.position.copy(relative).multiplyScalar(distance).add(center);
      else
        camera.position
          .set(
            stage === 2
              ? 0.55
              : stage >= 0
                ? 0
                : focus === "brain"
                  ? 1.9
                  : focus === "heart"
                    ? 0.58
                    : focus
                      ? 0.32
                      : 0,
            focus === "brain" ? 0.89 : focus === "heart" ? 0.16 : 0.015,
            1,
          )
          .setLength(distance)
          .add(center);
      orbit.target.copy(center);
      orbit.update();
      dirty = true;
    }
    const observer = new ResizeObserver(() => {
      const w = Math.max(1, canvas.clientWidth),
        h = Math.max(1, canvas.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      frame(live.current.focus, true);
    });
    observer.observe(canvas);
    zoom.current = (n) => {
      if (!n) frame(live.current.focus);
      else camera.position.sub(center).multiplyScalar(n).add(center);
      orbit.update();
    };
    orbit.addEventListener("change", () => (dirty = true));
    const down = new T.Vector2(),
      ray = new T.Raycaster();
    canvas.addEventListener("pointerdown", (e) => down.set(e.clientX, e.clientY), { signal: ctl.signal });
    canvas.addEventListener(
      "pointerup",
      (e) => {
        if (
          !meshes ||
          (live.current.focus && live.current.lens !== "Inside" && !isLayer(live.current.focus)) ||
          Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5
        )
          return;
        const b = canvas.getBoundingClientRect();
        ray.setFromCamera(
          new T.Vector2(((e.clientX - b.left) * 2) / b.width - 1, 1 - ((e.clientY - b.top) * 2) / b.height),
          camera,
        );
        const hit = ray.intersectObjects(
          [...meshes.values()].filter((m) => m.visible && !m.material.transparent),
        )[0];
        if (isLayer(live.current.focus) && live.current.stage < 0) {
          if (live.current.selection) {
            live.current.study("inside");
            return;
          }
          if (hit) {
            const item = picked((hit.object as T.Mesh).geometry, hit.faceIndex ?? -1);
            if (item && region(item.key) === live.current.focus) {
              live.current.study(item.id);
            }
          }
          return;
        }
        if (live.current.focus === "skin") return;
        if (live.current.lens === "Inside") {
          const key = hit?.object.name;
          live.current.study(key && key in interior && key !== live.current.isolated ? key : "inside");
        } else if (hit) live.current.select(region(hit.object.name as Piece));
      },
      { signal: ctl.signal },
    );
    const fail = () => {
      if (!ctl.signal.aborted) set("error");
    };
    canvas.addEventListener("webglcontextlost", fail, { signal: ctl.signal });
    fetch("/models/vessel-graph.json", { signal: ctl.signal })
      .then((r) => r.json())
      .then((graph) => {
        if (!ctl.signal.aborted) {
          flow = flowLayer(graph);
          scene.add(flow.points);
          dirty = true;
        }
      })
      .catch(() => {
        board.dataset.flow = "unavailable";
      });
    loadBody(ctl.signal, progress)
      .then((data) => {
        if (ctl.signal.aborted) {
          data.forEach((m) => {
            m.geometry.dispose();
            m.material.dispose();
          });
          return;
        }
        effects = transfers(data);
        scene.add(effects.root);
        meshes = data;
        for (const m of data.values()) scene.add(m);
        setAvailable(new Set(data.keys()));
        setParts(
          [...data.values()]
            .flatMap((m) => detailsFor(m.geometry))
            .sort((a, b) => a.name.localeCompare(b.name)),
        );
        set("ready");
      })
      .catch(fail);
    let previous: Frame | undefined,
      oldLens: Lens | undefined,
      oldReveal = -1,
      oldSelection: Detail | null = null,
      oldZone = "",
      oldIsolate: Interior | null = null;
    const p = new T.Vector3();
    renderer.setAnimationLoop((now) => {
      const {
        frame: f,
        rest,
        focus,
        moving,
        stage,
        id,
        detail,
        lens,
        reveal,
        isolated,
        selection,
        zone,
      } = live.current;
      const dt = last ? Math.min(0.1, (now - last) * 0.001) : 0;
      last = now;
      if (!meshes) return;
      if (
        was !== focus ||
        oldStage !== stage ||
        oldCase !== id ||
        detail !== wasDetail ||
        oldSelection !== selection ||
        oldZone !== zone
      ) {
        const sameOrgan = !!focus && focus === was && stage === oldStage && oldSelection === selection;
        if (oldSelection !== selection || oldZone !== zone) {
          if (enlarged) {
            scene.remove(enlarged);
            enlarged.geometry.dispose();
            enlarged = undefined;
          }
          if (selection && zone !== "locator") {
            const source = meshes.get(selection.key)!;
            enlarged = new T.Mesh(closeUp(source.geometry, selection), source.material);
            scene.add(enlarged);
          }
        }
        oldSelection = selection;
        oldZone = zone;
        oldCase = id;
        wasDetail = detail;
        if (was !== undefined && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          canvas.animate(
            [
              { opacity: 0.18, transform: "scale(.94)" },
              { opacity: 1, transform: "scale(1)" },
            ],
            { duration: 370, easing: "ease-out" },
          );
        }
        if ((stage === 1 || stage === 4) && !details.has(stage)) {
          const detail = micro(stage === 4);
          scene.add(detail.group);
          details.set(stage, detail);
        }
        for (const [n, d] of details) d.group.visible = n === stage;
        oldStage = stage;
        canvas.dataset.stage = String(stage);
        frame(focus, sameOrgan);
        was = focus;
      }
      orbit.update();
      if (
        !moving &&
        !dirty &&
        previous === f &&
        lens === oldLens &&
        reveal === oldReveal &&
        isolated === oldIsolate
      )
        return;
      oldLens = lens;
      oldReveal = reveal;
      oldIsolate = isolated;
      canvas.dataset.lens = lens;
      canvas.dataset.part = selection?.id ?? "";
      canvas.dataset.extent = zone;
      if (moving) {
        phase = (phase + (dt * f.heartRate) / 60) % 1;
        travel += dt;
        resp = (resp + (dt * f.breaths) / 60) % 1;
      }
      const breath = (1 - Math.cos(Math.PI * 2 * resp)) / 2;
      const beat = Math.sin(Math.PI * Math.min(1, phase / 0.5)) ** 2;
      tracks.update(stage, f, moving ? dt : 0, breath, beat);
      if (stage === 1 || stage === 4) {
        meshes.forEach((obj) => (obj.visible = false));
        details.get(stage)!.update(f, moving ? dt : 0, breath);
      } else
        paint(
          meshes,
          focus,
          f,
          rest,
          beat,
          breath,
          stage,
          id,
          detail,
          lens,
          reveal,
          isolated,
          selection,
          travel,
          zone === "locator",
        );
      effects?.update(id, focus, f, moving ? dt : 0, lens === "Activity");
      if (flow) {
        flow.points.visible =
          (focus === null && !detail && id !== "heat") ||
          (focus === "vessels" && stage !== 3 && lens === "Activity");
        if (flow.points.visible)
          flow.draw(f, moving ? dt : 0, Math.sin(Math.PI * Math.min(1, phase / 0.5)) ** 2, !!focus);
        board.dataset.flow = String(flow.points.geometry.drawRange.count);
      }
      if (enlarged && selection) meshes.get(selection.key)!.visible = false;
      renderer.render(scene, camera);
      if (marker.current && selection && zone === "locator") {
        selection.bounds.getCenter(p).project(camera);
        marker.current.style.left = canvas.offsetLeft + ((p.x + 1) * canvas.clientWidth) / 2 + "px";
        marker.current.style.top = canvas.offsetTop + ((1 - p.y) * canvas.clientHeight) / 2 + "px";
      }
      if (dirty) {
        arr.forEach((button, i) => {
          const [k, dir, baseY] = pins[i],
            y = detail || id === "heat" ? placement[id]?.[k] : i < 9 ? baseY : undefined,
            mesh = meshes!.get(k);
          button.hidden =
            y === undefined ||
            !!focus ||
            !mesh ||
            camera.position.z < distance * 0.82 ||
            orbit.getDistance() > distance * 1.1;
          if (button.hidden || !mesh || y === undefined) return;
          p.copy(mesh.geometry.boundingSphere!.center);
          if (k === "skin") p.set(112, 719, 51);
          if (k === "pancreas") p.set(-25, 1111, 22);
          if (k === "lungs") p.x = -70;
          if (k === "liver") p.x = -71;
          if (k === "kidneys") p.x = -62;
          if (k === "muscle") p.set(75, 665, 34);
          p.project(camera);
          const w = canvas.clientWidth,
            h = canvas.clientHeight,
            x = ((1 + p.x) * w) / 2,
            top = ((1 - p.y) * h) / 2;
          const left = w / 2 + dir * Math.min(w * 0.31, h * 0.265),
            ty = (y * h) / 100;
          button.style.left = left + "px";
          button.style.top = ty + canvas.offsetTop + "px";
          const line = button.firstElementChild as HTMLElement;
          line.style.width = Math.hypot(x - left, top - ty) + "px";
          line.style.transform = "rotate(" + Math.atan2(top - ty, x - left) + "rad)";
        });
      }
      dirty = false;
      previous = f;
    });
    return () => {
      ctl.abort();
      renderer.setAnimationLoop(null);
      observer.disconnect();
      orbit.dispose();
      enlarged?.geometry.dispose();
      flow?.dispose();
      tracks.dispose();
      effects?.dispose();
      details.forEach((d) => d.dispose());
      meshes?.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      renderer.dispose();
    };
  }, []);
  return (
    <div
      className={
        "bodyScene" +
        (maximized && state === "ready" ? " maximized" : "") +
        (organ ? " study" : "") +
        (inside ? " opened" : "") +
        (showBar && state !== "error" ? " accounting" : "")
      }
      ref={root}
      data-state={state}
    >
      {maximized && state === "ready" && (
        <div className="spot">
          <select
            aria-label="Change anatomy"
            value={props.focus ?? ""}
            onChange={(e) => props.select((e.target.value as Region) || null)}
          >
            <option value="">Whole body</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {organs[r][0]}
              </option>
            ))}
          </select>
          <span>
            {readings[props.metric][0]}{" "}
            <b>
              {display(props.frame, props.metric)} {readings[props.metric][1]}
            </b>
          </span>
        </div>
      )}
      {state === "ready" && organ && (
        <>
          <div className="lenses" role="group" aria-label="Display mode">
            {(["Surface", "Activity"] as const)
              .filter((name) => name === "Surface" || active)
              .map((name) => (
                <button
                  key={name}
                  aria-pressed={lens === name}
                  onClick={() => study(name === "Surface" ? "" : "activity")}
                >
                  {name}
                </button>
              ))}
            {organ === "heart" ? (
              <a href={props.pulse + "#chambers"}>Inside ↗</a>
            ) : (
              (layer || keys.length > 0) && (
                <button aria-pressed={inside === true} onClick={() => study("inside")}>
                  {studyLabels[organ] ?? "Inside"}
                </button>
              )
            )}
          </div>
          {inside && layer && (
            <div className="partPick">
              {!selection && (
                <input
                  type="search"
                  aria-label="Filter structures"
                  placeholder="Find by name"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              )}
              <select
                aria-label="Inspect one structure"
                value={selection?.id ?? ""}
                onChange={(e) => study(e.target.value || "inside")}
              >
                {menu}
              </select>
              {selection && (
                <>
                  <button onClick={() => locatePart(!locate)}>{locate ? "Close-up" : "Locate"}</button>
                  <button onClick={() => study("inside")}>Show all</button>
                </>
              )}
            </div>
          )}
          {inside && !layer && (
            <div className="xray" role="group" aria-label="Isolate a structure">
              <div>
                {keys.map((key) => (
                  <button
                    key={key}
                    aria-pressed={key === (organ === "skin" && !isolated ? "underMuscle" : isolated)}
                    onClick={() => study(key === isolated && organ !== "skin" ? "inside" : key)}
                  >
                    <i style={{ background: interior[key][1] }} />
                    {interior[key][2]}
                  </button>
                ))}
              </div>
              {organ === "gut" && !isolated ? (
                <span className="hint">Select a section to see its position</span>
              ) : (
                <label>
                  {organ === "gut" ? "Fade surroundings" : "Show interior"}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={reveal}
                    onChange={(e) => setReveal(+e.target.value)}
                  />
                </label>
              )}
            </div>
          )}
          {lens === "Activity" && active && (
            <div className="tintKey">
              {readings[active][0]} · {tint}
            </div>
          )}
        </>
      )}
      {locate && <div ref={marker} className="locator" aria-hidden="true" />}
      <canvas ref={ref} aria-label="Rotate and explore the body" />
      {pins.map(([k, dir]) => {
        const m = k === marked ? props.metric : highlights[props.id][k];
        return (
          <button
            key={k}
            aria-label={organs[k][0]}
            className={"tag " + (dir < 0 ? "left" : "right") + (k === marked ? " marked" : "")}
            hidden
            onClick={() => props.select(k)}
          >
            <i />
            {organs[k][0]}
            {m && (
              <>
                <small>
                  {m === "glucose"
                    ? "Senses sugar"
                    : m === "adh"
                      ? "ADH " + display(props.frame, m) + "×"
                      : display(props.frame, m) + " " + (m === "insulin" ? "×" : readings[m][1])}
                </small>
                <span className="level" aria-hidden="true">
                  <span style={{ width: (100 * props.frame[m]) / levels[m]! + "%" }} />
                  <b style={{ left: (100 * props.reference[m]) / levels[m]! + "%" }} />
                </span>
              </>
            )}
          </button>
        );
      })}
      {state === "ready" && (props.stage === 1 || props.stage === 4) && (
        <div className="microKey">
          {gasLabel(props.stage).map((label) => (
            <span key={label}>{label}</span>
          ))}
          <small>
            Enlarged view · <b>●</b> Oxygen
          </small>
        </div>
      )}
      {state !== "loading" && showBar && (
        <div className="balance">
          <div className="sum">
            <b>
              {heading} · {total.toFixed(props.focus ? 1 : 0)} {readings[props.shares[0][0]][1]}
            </b>
            {state === "ready" && !props.focus && props.id !== "heat" && (
              <button onClick={() => showAll(detail ? props.id : null)}>
                {detail ? "Full body" : "Zoom to organs"}
              </button>
            )}
          </div>
          <div className="stack">
            {props.shares.map(([key, , color]) => (
              <i
                key={key}
                style={{
                  width: total ? (100 * props.frame[key]) / total + "%" : "0",
                  backgroundColor: color,
                }}
              />
            ))}
          </div>
          <div className="shares">
            {props.shares.map(([key, name, color]) => (
              <button key={key} aria-pressed={props.metric === key} onClick={() => props.trace(key)}>
                <span>
                  <i style={{ backgroundColor: color }} />
                  {name}
                </span>
                <b>
                  {display(props.frame, key)} {readings[key][1]}
                </b>
              </button>
            ))}
          </div>
        </div>
      )}
      {state === "loading" && (
        <div className="waiting" role="status">
          Loading anatomy · {percent}%
        </div>
      )}
      {state === "error" ? (
        <div className="listOnly" style={{ paddingBottom: showBar ? 100 : 16 }}>
          <p>3D unavailable. Explore organ readings below.</p>
          {regions.map((k) => (
            <button key={k} onClick={() => props.select(k)}>
              {organs[k][0]}
            </button>
          ))}
        </div>
      ) : (
        <div className="camera">
          <span>
            <Rotate3D size={16} />
            Drag to rotate
          </span>
          <button title="Zoom out" onClick={() => zoom.current(1.2)}>
            <Minus />
          </button>
          <button title="Reset camera" onClick={() => zoom.current(0)}>
            <Crosshair />
          </button>
          <button title="Zoom in" onClick={() => zoom.current(0.82)}>
            <Plus />
          </button>
          {props.stage < 0 && state === "ready" && (
            <button
              title={maximized ? "Restore panels" : "Expand anatomy"}
              onClick={() => maximize(!maximized)}
            >
              {maximized ? <Minimize2 /> : <Maximize2 />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
