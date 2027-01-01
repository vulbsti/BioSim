import * as T from "three";
import { X, ChevronRight } from "lucide-react";
import type { BodyMeshes } from "./anatomy";
import { type Detail, picked } from "./explore";
import { muscleAction } from "./muscleActions";
import { quantityLabel, display, type Frame, type Series } from "./model";

export type EffortReading = "muscleFlow" | "muscleUse";

// The keys cover the largest built-in exercise (90%). Keep the same
// denominator at rest, in recovery and when a second effort appears.
export function effortScale(f: Frame, metric: EffortReading) {
  return Math.max(0, Math.min(1, f[metric] / (metric === "muscleFlow" ? 14 : 1400)));
}

export function effortResult(f: Frame, other: Frame, metric: EffortReading) {
  // A visitor should be able to subtract the two printed values.
  const a = Number(display(f, metric)),
    b = Number(display(other, metric));
  const unit = metric === "muscleFlow" ? " L/min" : " mL/min";
  const by = Math.abs(a - b).toFixed(metric === "muscleFlow" ? 2 : 0);
  return Number(by) === 0 ? "Same at this minute" : by + unit + (a > b ? " more" : " less");
}

export function EffortPair({
  series,
  base,
  frame,
  metric,
  part,
  clear,
  inspect,
}: {
  series: Series;
  base: Frame;
  frame: Frame;
  metric: EffortReading;
  part?: Detail;
  clear: () => void;
  inspect: () => void;
}) {
  const blood = metric === "muscleFlow";
  const label = (dose: number) =>
    frame.time === 0
      ? "Before " + dose + "%"
      : frame.exercise > 0
        ? dose + "% effort"
        : "After " + dose + "%";
  const action = part && muscleAction(part.name)?.[3];
  return (
    <section
      className="effortPair"
      data-reading={metric}
      data-muscle={part?.id}
      aria-label="Muscles at the same minute"
    >
      <div className="effortHeading">
        <b>{blood ? "Blood to all muscles" : "Oxygen used by all muscles"}</b>
        <span>{blood ? "Brighter red means more flow" : "Brighter gold means more oxygen used"}</span>
      </div>
      <div className="effortAmounts">
        {[base, frame].map((f, i) => (
          <div key={i} data-current={!!i}>
            <span>
              {i
                ? label(series.dose)
                : typeof series.trial === "number"
                  ? label(series.trial)
                  : "Resting level"}
            </span>
            <b>{quantityLabel(f, metric)}</b>
            <i aria-hidden="true">
              <i style={{ width: effortScale(f, metric) * 100 + "%" }} />
            </i>
          </div>
        ))}
      </div>
      <div className="effortResult">
        {part ? (
          <>
            <button
              className="partOfPair"
              type="button"
              onClick={inspect}
              aria-label={"Inspect " + part.name}
            >
              <b>
                <span>{part.name}</span>
                <ChevronRight size={14} />
              </b>
              <span>{action ?? "Inspect this muscle"} · Total for all muscles</span>
            </button>
            <button type="button" aria-label="Clear matched muscle" onClick={clear}>
              <X size={15} />
            </button>
          </>
        ) : (
          <>
            <b>
              {label(series.dose)} · {effortResult(frame, base, metric)}
            </b>
            <span>
              {frame.exercise === 0 &&
              frame.time > 0 &&
              Math.abs(frame.muscleUse - base.muscleUse) < 0.5 &&
              Math.abs(frame.muscleFlow - base.muscleFlow) > 0.05
                ? blood
                  ? "Oxygen use has already matched"
                  : "Compare blood flow at this same minute"
                : "Matched pose · Tap a muscle on either figure"}
            </span>
          </>
        )}
      </div>
    </section>
  );
}

// The comparison uses one rig and one camera. The panels share the same
// instant, stride phase, magnification and color scale. Only whole-muscle
// demand or supply varies. A local selection never gains a fictitious rate.
export function effortLens() {
  const lens = new T.PerspectiveCamera();
  const viewport = new T.Vector4(),
    clip = new T.Vector4();
  const pointer = new T.Vector2();
  let w = 0,
    h = 0,
    top = 0;
  function pick(ray: T.Raycaster, pieces: BodyMeshes, x: number, y: number) {
    if (!w || !h || y < top || y > top + h || x < 0 || x >= w * 2) return;
    const m = pieces.get("muscle");
    if (!m) return;
    ray.setFromCamera(pointer.set((2 * (x % w)) / w - 1, 1 - (2 * (y - top)) / h), lens);
    const hit = ray
      .intersectObject(m, false)
      .find((c) => c.face && m.geometry.getAttribute("position").getY(c.face.a) < 1480);
    return hit ? picked(m.geometry, hit.faceIndex ?? -1) : undefined;
  }
  function draw(
    renderer: T.WebGLRenderer,
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    canvas: HTMLCanvasElement,
    pieces: BodyMeshes,
    frame: Frame,
    reference: Frame,
    metric: EffortReading,
    chosen?: Detail,
  ) {
    const root = canvas.parentElement?.querySelector<HTMLElement>(".effortPair");
    const muscle = pieces.get("muscle");
    if (!muscle || !root) return;
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    Object.assign(root.style, {
      left: canvas.offsetLeft + "px",
      top: canvas.offsetTop + "px",
      width: width + "px",
      height: height + "px",
    });
    const small = width < 710;
    const landscape = !small && height < 345;
    w = width / 2;
    top = small ? 37 : landscape ? 0 : width > 1110 ? 48 : 8;
    h = Math.max(10, height - top - (small ? 100 : landscape ? 25 : 76));
    lens.copy(camera);
    lens.aspect = w / h;
    const f = Math.max(1890, 1040 / camera.aspect);
    lens.zoom = (camera.zoom * f) / Math.max(1890, 762 / lens.aspect);
    lens.updateProjectionMatrix();
    lens.updateMatrixWorld();
    const hidden: T.Object3D[] = [];
    for (const [key, mesh] of pieces) {
      if (
        mesh.visible &&
        key !== "muscle" &&
        key !== "skin" &&
        key !== "face" &&
        (key !== "bones" || !!chosen)
      ) {
        hidden.push(mesh);
        mesh.visible = false;
      }
    }
    const uniform = muscle.material.uniforms;
    const before = uniform.workload.value,
      depth = muscle.material.depthTest;
    const tone = uniform.effortTone.value as T.Vector2;
    const { start, count } = muscle.geometry.drawRange;
    const prevClip = renderer.getScissorTest();
    renderer.getViewport(viewport);
    renderer.getScissor(clip);
    const auto = renderer.autoClear;
    const previousAlpha = renderer.getClearAlpha();
    try {
      renderer.setScissorTest(false);
      renderer.setClearAlpha(0);
      renderer.clear();
      renderer.setScissorTest(true);
      for (let i = 0; i < 2; i++) {
        renderer.setViewport(i * w, height - top - h, w, h);
        renderer.setScissor(i * w, height - top - h, w, h);
        uniform.workload.value = Math.max(0.001, (i ? frame : reference).muscleFlow);
        tone.set(metric === "muscleFlow" ? 1 : 2, effortScale(i ? frame : reference, metric));
        if (chosen) tone.x *= -1;
        renderer.render(scene, lens);
        if (chosen) {
          renderer.autoClear = false;
          const old = muscle.material.depthWrite;
          muscle.geometry.setDrawRange(chosen.start, chosen.count);
          muscle.material.depthTest = false;
          muscle.material.depthWrite = false;
          tone.x *= -1;
          try {
            renderer.render(muscle, lens);
          } finally {
            muscle.material.depthTest = depth;
            muscle.material.depthWrite = old;
            muscle.geometry.setDrawRange(start, count);
            renderer.autoClear = auto;
          }
        }
      }
    } finally {
      for (const mesh of hidden) mesh.visible = true;
      uniform.workload.value = before;
      tone.set(0, 0);
      renderer.setViewport(viewport);
      renderer.setScissor(clip);
      renderer.setScissorTest(prevClip);
      renderer.setClearAlpha(previousAlpha);
    }
  }
  return { draw, pick };
}
