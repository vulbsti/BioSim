import type { Camera, Group } from "three";
import { mealStoreLabel, type Frame } from "./model";
import { type Study, targetAddress } from "./depth";
import { fibreOutcome, glucoseSamples, type GlucoseSample } from "./recruitment";
import { carrierSite } from "./muscleFuel";

// These readings come from the same frame as the blood map. The example
// in the middle is one numbered site, not a measurement of transporter density.
export function FibreArrival({
  sample,
  frame,
  depth,
  study,
}: {
  sample: GlucoseSample;
  frame: Frame;
  depth: Study;
  study: (view: string) => void;
}) {
  const state = fibreOutcome(frame, sample);
  const value = frame.taggedMuscle;
  return (
    <div
      className="fibreArrival"
      data-fibre-site={sample.index}
      role="group"
      aria-label="Meal glucose at the muscle"
    >
      <button
        type="button"
        title="Glucose from this meal in muscle blood"
        aria-pressed={depth.target === "blood"}
        onClick={() => study(targetAddress(depth, "blood"))}
      >
        Meal in blood <b>{value > 0 && value < 0.05 ? "<0.1" : value.toFixed(1)} mg/dL</b>
      </button>
      <label data-crosses={state.crossing} data-sample={state.present}>
        <i aria-hidden="true" />
        <select
          aria-label="Inspect glucose at the fibre"
          value={sample.id}
          onChange={(e) => study(targetAddress(depth, e.currentTarget.value))}
        >
          {glucoseSamples.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <b>{state.label}</b>
      </label>
      <button
        type="button"
        title="Glucose from this meal stored across all skeletal muscles"
        aria-pressed={depth.target === "glycogen"}
        onClick={() => study(targetAddress(depth, "glycogen"))}
      >
        All muscles <b>{mealStoreLabel(frame.mealMuscle)} stored</b>
      </button>
    </div>
  );
}

export function alignFibreSite(board: HTMLElement, canvas: HTMLCanvasElement, camera: Camera, group: Group) {
  const bar = board.querySelector<HTMLElement>("[data-fibre-site]");
  if (!bar) return;
  const index = Number(bar.dataset.fibreSite);
  const p = carrierSite(index).applyMatrix4(group.matrixWorld).project(camera);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const leader = bar.querySelector<HTMLElement>("i")!;
  const center = canvas.offsetLeft + w * 0.5;
  const bottom = canvas.offsetTop + h - 2;
  bar.style.left = center + "px";
  bar.style.top = bottom + "px";
  const tipX = w * 0.5 * p.x;
  const tipY = h * 0.5 * (1 - p.y) + canvas.offsetTop - bottom + bar.offsetHeight;
  leader.hidden =
    Math.abs(p.x) > 0.985 ||
    Math.abs(p.z) > 1 ||
    p.y > 0.97 ||
    tipY > -7 ||
    camera.matrixWorld.elements[10] < 0.2;
  if (leader.hidden) return;
  leader.style.width = Math.hypot(tipX, tipY) + "px";
  leader.style.transform = "rotate(" + Math.atan2(tipY, tipX) + "rad)";
}
