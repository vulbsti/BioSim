import { micro } from "./micro";
import { trails } from "./trails";
import { gasLabel } from "./oxygen";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Minus, Plus, Crosshair, Rotate3D } from "lucide-react";
import { loadBody, paint, region, type BodyMeshes, type Piece } from "./anatomy";
import { organs, regions, type Region } from "./organs";
import { type Frame, type Case, type Metric, display, readings } from "./model";
import { flowLayer } from "./flow";
const highlights: Record<Case, Partial<Record<Region, Metric>>> = {
  run: { heart: "heartRate", muscle: "muscleFlow", lungs: "breaths" },
  meal: { stomach: "stomach", gut: "gut", liver: "stored" },
  drink: { stomach: "water", kidneys: "urine", bladder: "bladder" },
  heat: { heart: "heartRate", skin: "sweat", kidneys: "urine" },
};
type Props = {
  id: Case;
  frame: Frame;
  rest: Frame;
  focus: Region | null;
  select: (id: Region | null) => void;
  moving: boolean;
  stage: number;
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
];
export function BodyView(props: Props) {
  const ref = useRef<HTMLCanvasElement>(null),
    root = useRef<HTMLDivElement>(null),
    zoom = useRef((n: number) => {}),
    live = useRef(props);
  live.current = props;
  const [state, set] = useState("loading");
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
    let meshes: BodyMeshes | undefined,
      was: Region | null | undefined,
      oldStage = -2,
      last = 0,
      phase = 0,
      resp = 0,
      distance = 0,
      dirty = true;
    const center = new T.Vector3(),
      arr = Array.from(board.querySelectorAll<HTMLButtonElement>(".tag"));
    function frame(focus: Region | null) {
      center.set(0, 855, 0);
      let size = Math.max(1890, 1040 / camera.aspect);
      if (focus && meshes) {
        const box = new T.Box3();
        for (const [k, m] of meshes) if (region(k) === focus) box.expandByObject(m);
        box.getCenter(center);
        const v = box.getSize(new T.Vector3());
        size = Math.max(v.y, v.x / camera.aspect, v.z) * 1.34;
        if (focus === "bladder") {
          size *= 1.7;
          center.y += 15;
        }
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
          size = Math.max(182, 197 / camera.aspect);
          center.set(18, 1320, 20);
        }
      }
      camera.updateProjectionMatrix();
      distance = size / (2 * Math.tan((27 * Math.PI) / 360));
      orbit.minDistance = distance * 0.25;
      orbit.maxDistance = distance * 1.7;
      camera.position
        .set(stage === 2 ? 0.55 : stage >= 0 ? 0 : focus ? 0.32 : 0, 0.015, 1)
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
      frame(live.current.focus);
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
        if (!meshes || live.current.focus || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
        const b = canvas.getBoundingClientRect();
        ray.setFromCamera(
          new T.Vector2(((e.clientX - b.left) * 2) / b.width - 1, 1 - ((e.clientY - b.top) * 2) / b.height),
          camera,
        );
        const hit = ray.intersectObjects(
          [...meshes.values()].filter((m) => m.visible && !m.material.transparent),
        )[0];
        if (hit) live.current.select(region(hit.object.name as Piece));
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
    loadBody(ctl.signal)
      .then((data) => {
        if (ctl.signal.aborted) {
          data.forEach((m) => {
            m.geometry.dispose();
            m.material.dispose();
          });
          return;
        }
        meshes = data;
        for (const m of data.values()) scene.add(m);
        set("ready");
      })
      .catch(fail);
    let previous: Frame | undefined;
    const p = new T.Vector3();
    renderer.setAnimationLoop((now) => {
      const { frame: f, rest, focus, moving, stage } = live.current;
      const dt = last ? Math.min(0.1, (now - last) * 0.001) : 0;
      last = now;
      if (!meshes) return;
      if (was !== focus || oldStage !== stage) {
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
        frame(focus);
        was = focus;
      }
      orbit.update();
      if (!moving && !dirty && previous === f) return;
      if (moving) {
        phase = (phase + (dt * f.heartRate) / 60) % 1;
        resp = (resp + (dt * f.breaths) / 60) % 1;
      }
      const breath = (1 - Math.cos(Math.PI * 2 * resp)) / 2;
      const beat = Math.sin(Math.PI * Math.min(1, phase / 0.5)) ** 2;
      tracks.update(stage, f, moving ? dt : 0, breath, beat);
      if (stage === 1 || stage === 4) {
        meshes.forEach((obj) => (obj.visible = false));
        details.get(stage)!.update(f, moving ? dt : 0, breath);
      } else paint(meshes, focus, f, rest, beat, breath, stage);
      if (flow) {
        flow.points.visible = focus === null || (focus === "vessels" && stage !== 3);
        if (flow.points.visible)
          flow.draw(f, moving ? dt : 0, Math.sin(Math.PI * Math.min(1, phase / 0.5)) ** 2, !!focus);
        board.dataset.flow = String(flow.points.geometry.drawRange.count);
      }
      renderer.render(scene, camera);
      if (dirty) {
        arr.forEach((button, i) => {
          const [k, dir, y] = pins[i],
            mesh = meshes!.get(k);
          button.hidden =
            !!focus || !mesh || camera.position.z < distance * 0.82 || orbit.getDistance() > distance * 1.1;
          if (button.hidden || !mesh) return;
          p.copy(mesh.geometry.boundingSphere!.center);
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
          button.style.top = ty + "px";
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
      flow?.dispose();
      tracks.dispose();
      details.forEach((d) => d.dispose());
      meshes?.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      renderer.dispose();
    };
  }, []);
  return (
    <div className="bodyScene" ref={root} data-state={state}>
      <canvas ref={ref} aria-label="Rotate and explore the body" />
      {pins.map(([k, dir]) => (
        <button
          key={k}
          aria-label={organs[k][0]}
          className={"tag " + (dir < 0 ? "left" : "right")}
          hidden
          onClick={() => props.select(k)}
        >
          <i />
          {organs[k][0]}
          {highlights[props.id][k] && (
            <small>
              {display(props.frame, highlights[props.id][k]!)} {readings[highlights[props.id][k]!][1]}
            </small>
          )}
        </button>
      ))}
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
      {state === "loading" && <div className="waiting">Loading anatomy…</div>}
      {state === "error" ? (
        <div className="listOnly">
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
        </div>
      )}
    </div>
  );
}
