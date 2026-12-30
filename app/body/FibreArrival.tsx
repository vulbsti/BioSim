import type { Camera, Group, Vector3 } from "three";
import { mealStoreLabel, type Frame } from "./model";
import { type Study, targetAddress } from "./depth";
import { fibreOutcome, glucoseSamples, type GlucoseSample } from "./recruitment";
import { carrierSite } from "./muscleFuel";
import { arrivalSite, muscleMoment } from "./FoodJourney";

export function fibreOrigin(usual: Frame, clock: number) {
  const sample = arrivalSite(usual);
  const phase = muscleMoment(clock, sample);
  return phase === undefined ? undefined : { index: sample.index, phase };
}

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
  const site = carrierSite(index).applyMatrix4(group.matrixWorld);
  const p = site.clone().project(camera);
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

  const pane = board.querySelector<HTMLElement>('[data-loupe="fibre-entry"]');
  if (!pane) return;
  const top = board.querySelector<HTMLElement>(".depthTop");
  const above = top ? Math.max(0, top.offsetTop + top.offsetHeight - canvas.offsetTop) : 0;
  const slot = fibreSlot(
    w,
    h,
    above,
    p.x,
    p.y,
    board.classList.contains("maximized") || window.innerWidth <= 960 ? 12 : 40,
  );
  if (!slot) return;
  return {
    pane,
    slot,
    point: site.toArray(),
    sample: glucoseSamples[index],
    phase: group.userData.fibrePhases[index] as number,
  };
}

export function fibreCutaway(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: Camera,
  group: Group,
  power: number,
) {
  const centre = (power ? group.userData.powerSites?.[power - 1] : group.userData.stripePoint) as
    Vector3 | undefined;
  if (!centre) return;
  const site = centre.clone().applyMatrix4(group.matrixWorld);
  const p = site.clone().project(camera);
  if (Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1) return;
  const controls = board.querySelector<HTMLElement>(".depthTop");
  const above = controls ? Math.max(0, controls.offsetTop + controls.offsetHeight - canvas.offsetTop) : 0;
  const slot = fibreSlot(
    canvas.clientWidth,
    canvas.clientHeight,
    above,
    p.x,
    p.y,
    board.classList.contains("maximized") || window.innerWidth <= 960 ? 12 : 40,
  );
  if (!slot) return;
  if (power)
    return {
      key: "fibre-energy",
      kind: "mitochondrion",
      point: site.toArray(),
      slot,
      scale: 12.6,
      direction: [0.03, 0.12, 1],
      posed: true,
    } as const;
  return {
    key: "fibre-band",
    kind: "sarcomere",
    point: site.toArray(),
    slot,
    scale: 34,
    offset: [0, 0, -0.72],
    direction: [0.14, 0.184, 1],
    posed: true,
  } as const;
}
// Use the gutter beside the fibre on wide screens, and the free space
// above it in portrait. The same site can still be entered from the
// toolbar when a close crop or short screen leaves no room for a lens.
export function fibreSlot(w: number, h: number, above: number, x: number, y: number, inset = 12) {
  const beside = w > 1.95 * h;
  const room = beside ? (w - 1.5 * h) / 2 - inset : h * 0.5 - w * 0.23 - above - 17;
  const side = Math.floor(
    Math.min(
      219,
      h - above - 73,
      h * 0.54,
      w * 0.425,
      Math.max(room, Math.min(Math.max(86, w * 0.256), h * 0.36, 137)),
    ),
  );
  if (side < 83) return;
  const pad = side / 2 + inset;
  const cy = beside ? Math.max(above + side / 2 + 6, h * 0.42) : above + side / 2 + 6;
  const ax = (w * (1 + x)) / 2,
    ay = (h * (1 - y)) / 2;
  let cx = x < 0 ? pad : w - pad;
  // Never cover the actual site, even as it approaches the corner on a turn.
  const overlaps = (c: number) => Math.hypot(ax - c, ay - cy) < side / 2 + 34;
  if (overlaps(cx)) cx = w - cx;
  if (cy + side / 2 + 14 > h - 43 || overlaps(cx)) return;
  return { cx, cy, side };
}
