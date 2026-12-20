import type { Angle, ArteryPart } from "./coronary";
import { parts, viewForValve, type HeartPart } from "./section";
import { valveOrigin, valveNormal } from "./valveSeat";
import { swing } from "./valveTiming";

import { Diagram } from "./Diagram";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Crosshair, Minus, Plus, ChevronRight, Rotate3D } from "lucide-react";
import { anatomy } from "./anatomy";
import { artery } from "./artery";
import { releasePigment } from "../body/tissue";
import { type Circulation, type View } from "./model";
import type { HeartCycle, Chamber, Valve } from "../simulation/heart";

export type Clock = { phase: number; travel: number; breath: number; listeners: Set<() => void> };
type Props = {
  direction: Angle;
  position: number;
  moveInside: (v: number) => void;
  changeDirection: (mode: Angle) => void;
  vesselPart: ArteryPart | null;
  selectVessel: (part: ArteryPart | null) => void;
  valve: Valve | null;
  detail: number;
  selectDetail: (n: number) => void;
  available: (ready: boolean) => void;
  room: Chamber;
  focus: HeartPart;
  volumes: boolean;
  setVolumes: (value: boolean) => void;
  select: (part: HeartPart) => void;
  showOpening: { key: Valve } | null;
  choose: (id: Chamber) => void;
  view: View;
  model: Circulation;
  cycle: HeartCycle;
  clock: Clock;
  change: (view: View) => void;
  reset: number;
};
export function Scene(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null),
    pin = useRef<HTMLButtonElement>(null);
  const [arteryCut, openArtery] = useState(100);
  const vesselOpening = useRef(arteryCut);
  vesselOpening.current = arteryCut;
  useEffect(() => openArtery(100), [props.reset]);
  const [cut, setCut] = useState(7);
  const wall = useRef(cut);
  wall.current = cut;
  const { volumes, setVolumes } = props;
  const showCasts = useRef(false);
  showCasts.current = volumes;
  useEffect(() => {
    setCut(7);
  }, [props.view, props.reset]);
  useEffect(() => {
    if (props.showOpening && !props.valve) setCut(viewForValve(props.showOpening.key));
  }, [props.showOpening]);
  const current = useRef(props),
    zoom = useRef((factor: number) => {});
  const [error, setError] = useState(false),
    [ready, setReady] = useState(false),
    [retry, setRetry] = useState(0);
  current.current = props;
  useEffect(() => {
    if (error) {
      current.current.available(false);
      return;
    }
    const el = canvas.current!,
      signal = new AbortController();
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: el,
        alpha: true,
        stencil: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setError(true);
      return;
    }
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(29, 1, 0.1, 2500);
    const orbit = new OrbitControls(camera, el);
    orbit.enablePan = false;
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.14;
    orbit.rotateSpeed = 0.68;
    orbit.zoomSpeed = 0.67;
    const tube = artery();
    const haze = new T.FogExp2(0x410810, 0.335);
    scene.add(tube.group);
    const gl = renderer.getContext(),
      ext = gl.getExtension("WEBGL_debug_renderer_info");
    const lite = ext && /software|swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
    renderer.setPixelRatio(lite ? 1 : Math.min(Math.max(1.35, window.devicePixelRatio), 2));
    const home = new T.Vector3();
    let previous: View | undefined,
      previousAngle: Angle | undefined,
      previousValve: Valve | null = null,
      reset = -1,
      original = 0,
      drag = false;
    let body: Awaited<ReturnType<typeof anatomy>> | undefined,
      loaded = false,
      loadingChest = false,
      chest = false,
      hover = false;
    function frame(view: View) {
      const aspect = camera.aspect;
      const angle = view === "Artery" ? current.current.direction : null;
      scene.fog = angle === "inside" ? haze : null;
      scene.background = angle === "inside" ? haze.color : null;
      camera.fov = angle === "inside" ? 64 : 29;
      camera.near = angle === "inside" ? 0.009 : 0.1;
      camera.updateProjectionMatrix();
      // Move the tissue around a small orbit inside the artery. The full
      // orbit fits even the 80% diameter loss example.
      orbit.minPolarAngle = angle === "inside" ? 0.46 : 0;
      orbit.maxPolarAngle = angle === "inside" ? Math.PI - 0.46 : Math.PI;
      orbit.minAzimuthAngle = angle === "inside" ? -2.89 : -Infinity;
      orbit.maxAzimuthAngle = angle === "inside" ? -0.25 : Infinity;
      if (angle === "cross" || angle === "inside") {
        const inside = angle === "inside";
        const distance = inside ? 0.07 : Math.max(6.7, 6.9 / aspect);
        home.set(inside ? -distance : distance, 0, 0);
        orbit.target.set(0, 0, 0);
        orbit.minDistance = inside ? 0.036 : distance * 0.45;
        orbit.maxDistance = inside ? 0.101 : distance * 1.7;
        camera.position.copy(home);
        original = distance;
        orbit.update();
        return;
      }
      const valve = current.current.valve;
      if (valve && body?.valves) {
        const filling = valve === "mitral" || valve === "tricuspid";
        const radius = filling ? 28 : valve === "pulmonary" ? 23.5 : 20.5;
        camera.fov = 57;
        camera.updateProjectionMatrix();
        const distance = (radius * Math.max(1, 1 / aspect)) / Math.tan((camera.fov * Math.PI) / 360);
        const normal = valveNormal(valve);
        home.copy(normal).multiplyScalar(filling ? -distance : distance);
        orbit.target.copy(valveOrigin(valve)).addScaledVector(normal, filling ? -4 : -1);
        // Lean within the opening. A full orbit would put the viewer
        // outside the cropped ring. Use the section for an exterior view.
        const entry = new T.Spherical().setFromVector3(home);
        orbit.minAzimuthAngle = entry.theta - 0.57;
        orbit.maxAzimuthAngle = entry.theta + 0.57;
        orbit.minPolarAngle = Math.max(0.035, entry.phi - 0.44);
        orbit.maxPolarAngle = Math.min(Math.PI - 0.035, entry.phi + 0.44);
        orbit.minDistance = distance * 0.61;
        orbit.maxDistance = distance * 1.17;
        camera.position.copy(home).add(orbit.target);
        original = distance;
        orbit.update();
        return;
      }
      const distance =
        view === "Chambers"
          ? Math.max(338, 339 / aspect)
          : view === "Heart"
            ? Math.max(385, 365 / aspect)
            : view === "Chest"
              ? Math.max(851, 727 / aspect)
              : Math.max(13.6, 21.5 / aspect);
      const direction =
        view === "Heart" || view === "Chambers"
          ? view === "Chambers"
            ? [0.37, 0.88, 0.39]
            : [0.58, 0.16, 1]
          : view === "Chest"
            ? [0.1, 0.04, 1]
            : [0.74, 0.04, 1];
      home.set(...(direction as [number, number, number])).setLength(distance);
      orbit.minDistance = distance * 0.42;
      orbit.maxDistance = distance * 1.7;
      orbit.target.set(0, view === "Chest" ? -23 : view === "Chambers" ? -12 : 0, 0);
      camera.position.copy(home).add(orbit.target);
      original = distance;
      orbit.update();
    }
    let lastWall = -1;
    const resize = () => {
      const w = Math.max(1, el.clientWidth),
        h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // A change of lens also resizes the canvas. Leave the outgoing
      // camera intact until draw() has saved it. For a pure resize refit
      // the model while keeping the viewer's angle and zoom.
      if (!original) frame(current.current.view);
      else if (previous === current.current.view && previousValve === current.current.valve) {
        const relative = camera.position.clone().sub(orbit.target).divideScalar(original);
        frame(current.current.view);
        camera.position.copy(relative).multiplyScalar(original).add(orbit.target);
        orbit.update();
      }
      lastWall = -1;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    zoom.current = (factor) => {
      if (!factor) frame(current.current.view);
      else camera.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target);
      orbit.update();
    };
    const button = pin.current!;
    button.onmouseenter = () => {
      hover = true;
      dirty = true;
    };
    button.onmouseleave = () => {
      hover = false;
      dirty = true;
    };
    const fail = () => {
      if (!signal.signal.aborted) setError(true);
    };
    el.addEventListener("webglcontextlost", fail);
    anatomy(signal.signal)
      .then((data) => {
        if (signal.signal.aborted) {
          data.dispose();
          return;
        }
        body = data;
        if (body.valves) {
          scene.add(body.valves.group);
          body.valves.group.visible = false;
        }
        current.current.available(!!body.valves);
        scene.add(body.heart, body.ribs, body.cavities);
      })
      .catch(fail);
    const ray = new T.Raycaster();
    const down = new T.Vector2();
    el.addEventListener("pointerdown", (e) => down.set(e.clientX, e.clientY), { signal: signal.signal });
    el.addEventListener(
      "pointerup",
      (e) => {
        if (current.current.view === "Artery" && Math.hypot(down.x - e.clientX, down.y - e.clientY) <= 5) {
          const rect = el.getBoundingClientRect();
          ray.setFromCamera(
            new T.Vector2(
              (2 * (e.clientX - rect.left)) / rect.width - 1,
              1 - (2 * (e.clientY - rect.top)) / rect.height,
            ),
            camera,
          );
          current.current.selectVessel(tube.pick(ray));
          return;
        }
        if (
          !body ||
          current.current.view !== "Chambers" ||
          Math.hypot(down.x - e.clientX, down.y - e.clientY) > 5
        )
          return;
        const rect = el.getBoundingClientRect();
        if (!showCasts.current || current.current.valve) {
          const part = body.pick(
            renderer,
            scene,
            camera,
            (e.clientX - rect.left) / rect.width,
            (e.clientY - rect.top) / rect.height,
          );
          if (current.current.valve) current.current.selectDetail(part);
          else current.current.select(parts[part] ?? null);
          return;
        }
        ray.setFromCamera(
          new T.Vector2(
            (2 * (e.clientX - rect.left)) / rect.width - 1,
            1 - (2 * (e.clientY - rect.top)) / rect.height,
          ),
          camera,
        );
        const first = ray.intersectObjects([...body.blood.values()])[0];
        if (!first) return;
        for (const [id, m] of body.blood) if (first?.object === m) current.current.choose(id);
      },
      { signal: signal.signal },
    );
    const point = new T.Vector3();
    orbit.addEventListener("start", () => {
      drag = true;
      dirty = true;
    });
    orbit.addEventListener("end", () => {
      drag = false;
      dirty = true;
    });
    let last = -1,
      lastDistance = 0,
      dirty = true;
    orbit.addEventListener("change", () => (dirty = true));
    let beforeLens: T.Vector3 | null = null;
    const vesselPoses = new Map<Angle, T.Vector3>();
    const draw = () => {
      const { view, model, clock, cycle } = current.current;
      const valve = current.current.valve;
      const angle = view === "Artery" ? current.current.direction : undefined;
      const changed =
        previousValve !== valve ||
        previous !== view ||
        reset !== current.current.reset ||
        previousAngle !== angle;
      if (changed) {
        if (previous !== view || reset !== current.current.reset) beforeLens = null;
        else if (!previousValve && valve)
          beforeLens = camera.position.clone().sub(orbit.target).divideScalar(original);
        if (
          (previous !== view || previousValve !== valve) &&
          !matchMedia("(prefers-reduced-motion:reduce)").matches
        )
          el.animate(
            [
              { opacity: 0.12, transform: "scale(.92)" },
              { opacity: 1, transform: "scale(1)" },
            ],
            { duration: 450, easing: "ease-out" },
          );
        if (reset !== current.current.reset || view !== "Artery") vesselPoses.clear();
        else if (previousAngle && angle !== previousAngle)
          vesselPoses.set(previousAngle, camera.position.clone().sub(orbit.target).divideScalar(original));
        frame(view);
        const saved = angle && vesselPoses.get(angle);
        if (saved) {
          camera.position.copy(saved).multiplyScalar(original).add(orbit.target);
          orbit.update();
        }
        previousAngle = angle;
        if (!valve && previousValve && beforeLens) {
          camera.position.copy(beforeLens).multiplyScalar(original).add(orbit.target);
          beforeLens = null;
          orbit.update();
        }
        previous = view;
        previousValve = valve;
        reset = current.current.reset;
        dirty = true;
      }
      orbit.update();
      const isTube = view === "Artery",
        isChest = view === "Chest";
      if (body && isChest && !loadingChest) {
        loadingChest = true;
        body
          .loadChest()
          .then(() => {
            chest = true;
            dirty = true;
          })
          .catch(fail);
      }
      const visible = isTube || (!!body && (!isChest || chest));
      if (visible !== loaded) {
        loaded = visible;
        setReady(visible);
        dirty = true;
      }
      if (!loaded) {
        button.hidden = true;
        return;
      }
      const distance = orbit.getDistance();
      if (
        last === clock.phase &&
        (!isTube ||
          (el.dataset.structure === (current.current.vesselPart ?? "") &&
            el.dataset.aperture === String(vesselOpening.current) &&
            el.dataset.tunnel === String(current.current.position))) &&
        lastWall === wall.current &&
        el.dataset.mode === (showCasts.current ? "volumes" : "cut") &&
        el.dataset.detail === String(current.current.detail) &&
        el.dataset.focus === (current.current.focus ?? "") &&
        !dirty &&
        lastDistance === distance &&
        !hover &&
        !drag &&
        el.dataset.case === model.point.name + "-" + model.radius + current.current.room
      )
        return;
      el.dataset.case = model.point.name + "-" + model.radius + current.current.room;
      el.dataset.view = view;
      el.dataset.focus = current.current.focus ?? "";
      el.dataset.detail = String(current.current.detail);
      el.dataset.camera = camera.position
        .toArray()
        .map((v) => v.toFixed(2))
        .join(",");
      last = clock.phase;
      lastWall = wall.current;
      el.dataset.wall = String(lastWall);
      el.dataset.mode = showCasts.current ? "volumes" : "cut";
      lastDistance = distance;
      dirty = false;
      tube.group.visible = isTube;
      if (body) {
        body.heart.visible = !isTube;
        body.cavities.visible = false;
        body.ribs.visible = isChest;
        if (body.valves) body.valves.group.visible = !!valve;
        el.dataset.valve = valve ?? "";
        if (valve && body.valves) {
          body.update(
            model,
            cycle,
            clock.phase,
            clock.breath,
            false,
            true,
            current.current.room,
            100,
            false,
            null,
            valve,
            current.current.detail,
          );
          el.dataset.swing = swing(cycle, valve, clock.phase).toFixed(4);
        } else if (!isTube)
          body.update(
            model,
            cycle,
            clock.phase,
            clock.breath,
            hover,
            view === "Chambers",
            current.current.room,
            wall.current,
            showCasts.current,
            current.current.focus,
          );
      }
      if (isTube) {
        el.dataset.structure = current.current.vesselPart ?? "";
        el.dataset.aperture = String(vesselOpening.current);
        el.dataset.direction = angle;
        el.dataset.tunnel = String(current.current.position);
        if (angle === "inside") {
          camera.fov = (64 * distance) / 0.07;
          camera.updateProjectionMatrix();
        }
        tube.update(
          model,
          clock.travel,
          angle,
          vesselOpening.current,
          current.current.vesselPart,
          current.current.position,
        );
      }
      camera.updateMatrixWorld();
      if (isChest) point.set(14, -26, 45);
      else point.set(34, -36, 41);
      point.project(camera);
      const alignment = camera.position.clone().normalize().dot(home.clone().normalize());
      button.hidden =
        view === "Chambers" ||
        isTube ||
        alignment < 0.89 ||
        distance < original * 0.73 ||
        point.x > 0.62 ||
        drag;
      button.style.left = (point.x + 1) * 50 + "%";
      button.style.top = (1 - point.y) * 50 + "%";
      renderer.render(scene, camera);
    };
    const listeners = current.current.clock.listeners;
    listeners.add(draw);
    return () => {
      signal.abort();
      listeners.delete(draw);
      el.removeEventListener("webglcontextlost", fail);
      observer.disconnect();
      orbit.dispose();
      body?.dispose();
      tube.dispose();
      releasePigment(renderer);
      renderer.dispose();
    };
  }, [retry, error]);
  if (error)
    return (
      <div className={"scene " + props.view} data-ready="diagram">
        <Diagram {...props} />
        <div className="camera">
          <span>2D diagram</span>
          <button
            className="retry"
            onClick={() => {
              setReady(false);
              setError(false);
              setRetry((n) => n + 1);
            }}
          >
            Retry 3D
          </button>
        </div>
      </div>
    );
  return (
    <div className={"scene " + props.view} data-ready={ready}>
      <canvas
        ref={canvas}
        aria-label={"Rotatable 3D " + (props.valve ? props.valve + " valve" : props.view.toLowerCase())}
      />
      <button
        ref={pin}
        className="pin"
        hidden={!ready || props.view === "Artery" || props.view === "Chambers"}
        onClick={() => props.change(props.view === "Chest" ? "Heart" : "Artery")}
      >
        <i />
        <span>
          {props.view === "Chest"
            ? "Heart"
            : props.model.radius < 1
              ? Math.round(100 * (1 - props.model.radius)) + "% narrower"
              : "Coronary artery"}
          <ChevronRight size={13} />
        </span>
      </button>

      {ready && props.view === "Artery" && (
        <>
          <div className="branchMode" role="group" aria-label="Artery viewpoint">
            {(
              [
                ["length", "Along"],
                ["cross", "Cross section"],
                ["inside", "From inside"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                aria-pressed={key === props.direction}
                onClick={() => props.changeDirection(key)}
              >
                {label}
              </button>
            ))}
          </div>
          {props.direction === "inside" && (
            <div className="arteryWall pulseRide">
              <button onClick={() => props.moveInside(0)}>Inlet</button>
              <input
                type="range"
                aria-label="Move through the artery"
                min="0"
                max="100"
                value={props.position}
                onChange={(e) => props.moveInside(Number(e.target.value))}
              />
              <button onClick={() => props.moveInside(100)}>Outlet</button>
              <button aria-pressed={props.position === 60} onClick={() => props.moveInside(60)}>
                {props.model.radius === 1 ? "Middle" : "At gap"}
              </button>
            </div>
          )}
          {props.direction === "length" && (
            <label className="arteryWall">
              Outside
              <input
                type="range"
                aria-label="Open artery wall"
                min="0"
                max="100"
                value={arteryCut}
                onChange={(e) => openArtery(Number(e.target.value))}
              />
              Open
            </label>
          )}
        </>
      )}
      {ready && props.view === "Chambers" && !props.valve && (
        <div className="wallCompare" key={props.reset}>
          {!volumes && (
            <label>
              Open
              <input
                type="range"
                aria-label="Reveal heart wall"
                min="0"
                max="100"
                value={cut}
                aria-valuetext={
                  cut > 85
                    ? "Outer wall"
                    : cut > 45
                      ? "Great vessels"
                      : cut > 31
                        ? "Pulmonary outlet"
                        : cut > 13
                          ? "Aortic outlet"
                          : "Filling valves"
                }
                onChange={(e) => {
                  setCut(+e.target.value);
                }}
              />
              Closed
            </label>
          )}
          <button
            onClick={() => {
              props.select(null);
              setVolumes(!volumes);
            }}
            aria-pressed={volumes}
          >
            {volumes ? "Back to section" : "Blood volumes"}
          </button>
        </div>
      )}
      {!ready && !error && <div className="waiting">Loading anatomy…</div>}

      <div className="camera">
        <span>
          <Rotate3D size={17} />
          Drag to rotate
        </span>
        <button title="Zoom out" onClick={() => zoom.current(1.18)}>
          <Minus />
        </button>
        <button title="Reset camera" onClick={() => zoom.current(0)}>
          <Crosshair />
        </button>
        <button title="Zoom in" onClick={() => zoom.current(0.85)}>
          <Plus />
        </button>
      </div>
    </div>
  );
}
