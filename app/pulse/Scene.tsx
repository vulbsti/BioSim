import { viewForValve, type HeartPart } from "./section";
import { axes } from "./leaflets";

import { Diagram } from "./Diagram";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Crosshair, Minus, Plus, ChevronRight, Rotate3D } from "lucide-react";
import { anatomy } from "./anatomy";
import { artery } from "./artery";
import { type Circulation, type View } from "./model";
import type { HeartCycle, Chamber, Valve } from "../simulation/heart";

export type Clock = { phase: number; travel: number; breath: number; listeners: Set<() => void> };
type Props = {
  valve: Valve | null;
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
    scene.add(tube.group);
    const gl = renderer.getContext(),
      ext = gl.getExtension("WEBGL_debug_renderer_info");
    const lite = ext && /software|swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
    renderer.setPixelRatio(lite ? 1 : Math.min(Math.max(1.35, window.devicePixelRatio), 2));
    const home = new T.Vector3();
    let previous: View | undefined,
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
      const valve = current.current.valve;
      if (valve && body?.valves) {
        const set = body.valves.sets.get(valve)!;
        // Fit the two endpoint poses in camera space. A world-aligned box
        // would pad the thin, obliquely oriented mitral leaflets excessively.
        home.fromArray(axes[valve]).normalize();
        const basis = new T.Matrix4().lookAt(home, new T.Vector3(), camera.up);
        const inverse = basis.clone().transpose();
        const box = new T.Box3(),
          point = new T.Vector3();
        for (const m of set.children as T.Mesh[]) {
          for (const name of ["position", "opened"]) {
            const attr = m.geometry.attributes[name];
            for (let i = 0; i < attr.count; i++)
              box.expandByPoint(point.fromBufferAttribute(attr, i).applyMatrix4(inverse));
          }
        }
        const size = box.getSize(new T.Vector3());
        const distance =
          Math.max(size.y, size.x / aspect) / (1.6 * Math.tan((camera.fov * Math.PI) / 360)) + size.z / 2;
        home.setLength(distance);
        orbit.minDistance = distance * 0.4;
        orbit.maxDistance = distance * 1.6;
        box.getCenter(orbit.target).applyMatrix4(basis);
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
        if (
          !body ||
          !!current.current.valve ||
          current.current.view !== "Chambers" ||
          Math.hypot(down.x - e.clientX, down.y - e.clientY) > 5
        )
          return;
        const rect = el.getBoundingClientRect();
        if (!showCasts.current) {
          const part = body.pick(
            renderer,
            scene,
            camera,
            (e.clientX - rect.left) / rect.width,
            (e.clientY - rect.top) / rect.height,
          );
          current.current.select(part);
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
    const draw = () => {
      const { view, model, clock, cycle } = current.current;
      const valve = current.current.valve;
      const changed = previousValve !== valve || previous !== view || reset !== current.current.reset;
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
        frame(view);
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
        lastWall === wall.current &&
        el.dataset.mode === (showCasts.current ? "volumes" : "cut") &&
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
        body.heart.visible = !isTube && !valve;
        body.cavities.visible = false;
        body.ribs.visible = isChest;
        if (body.valves) body.valves.group.visible = !!valve;
        el.dataset.valve = valve ?? "";
        if (valve && body.valves) el.dataset.swing = body.valves.update(valve, cycle, clock.phase).toFixed(4);
        else if (!isTube)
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
      if (isTube) tube.update(model, clock.travel);
      camera.updateMatrixWorld();
      if (isChest) point.set(14, -26, 45);
      else point.set(34, -36, 41);
      point.project(camera);
      const angle = camera.position.clone().normalize().dot(home.clone().normalize());
      button.hidden =
        view === "Chambers" || isTube || angle < 0.89 || distance < original * 0.73 || point.x > 0.62 || drag;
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
