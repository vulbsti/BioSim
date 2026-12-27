import * as T from "three";
import {
  deliverySeconds,
  sampleAtSite,
  sampleStage,
  finalSite,
  recruitment,
  glucoseSamples,
} from "./recruitment";
import type { Frame, Metric } from "./model";
import type { InteriorScene } from "./tissue";
import { metabolicStudy } from "./metabolism";
import { uptakeStudy } from "./uptakeStudy";

export type Sample = "islet" | "reserve" | "uptake";
export function pairedStudy(kind: Sample, target = "") {
  return kind === "uptake"
    ? uptakeStudy("reserve~inside", target)
    : metabolicStudy(kind, "meal", kind === "reserve" ? "inside" : "", target);
}

// The same named structure in two illustrative sections. Only accept
// positions and sites offered by the corresponding full study.
export function matchTissue(key: string, membrane: boolean) {
  const [kind, id, extra] = key.split(".");
  if (!id || extra !== undefined || (kind !== "islet" && kind !== (membrane ? "uptake" : "reserve"))) return;
  const study = pairedStudy(kind, id);
  if (study.target !== id) return;
  return { kind, id, key, title: study.title, note: study.note };
}
export type TissueMatch = NonNullable<ReturnType<typeof matchTissue>>;
export type TissuePicker = (slot: HTMLElement, x: number, y: number) => string;

// Offer a site at which the two illustrative responses actually differ, if
// possible. An explicit selection always wins, even if both cells agree.
export function pairedRing(usual: Frame, half: Frame, match?: TissueMatch) {
  const a = recruitment(usual, 1),
    b = recruitment(half, 1);
  if (!a.sugar || !b.sugar) return;
  const selected = match?.kind === "uptake" ? sampleAtSite(match.id) : undefined;
  return selected ?? glucoseSamples[a.recruited === b.recruited ? 0 : Math.min(a.recruited, b.recruited)];
}

function frameSample(lens: T.PerspectiveCamera, kind: Sample, width: number, height: number, site = "") {
  const islet = kind === "islet",
    transport = kind === "uptake";
  lens.aspect = width / height;
  const ring = transport && sampleAtSite(site);
  if (ring) {
    // This address is fixed in the membrane, independent of recruitment.
    const { x, z } = finalSite(ring);
    const span = Math.max(23.8, 11 / lens.aspect);
    lens.position.set(x, -1.8, z + span / (2 * Math.tan((lens.fov * Math.PI) / 360)));
    lens.updateProjectionMatrix();
    return;
  }
  const span = islet ? 87 : transport ? Math.max(82, 98 / lens.aspect) : Math.max(118, 215 / lens.aspect);
  lens.position.set(0, islet ? 0 : transport ? -15 : -6, span / (2 * Math.tan((lens.fov * Math.PI) / 360)));
  lens.updateProjectionMatrix();
}

// Two runs of the same meal. Reuse the existing scenes, camera and GL
// context. Advance each scene's local movement once per rendered frame,
// not once per panel. The metabolic state comes from each run separately.
export function drawPairedMeal(
  renderer: T.WebGLRenderer,
  canvas: HTMLCanvasElement,
  board: HTMLElement,
  lens: T.PerspectiveCamera,
  usual: Frame,
  half: Frame,
  dt: number,
  metric: Metric,
  get: (kind: Sample) => InteriorScene,
  phase: number,
  match?: TissueMatch,
  site = "",
): TissuePicker {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const bounds = canvas.getBoundingClientRect();
  const auto = renderer.autoClear;
  renderer.autoClear = false;
  // Direct links can start paused before the first normal scene draw.
  renderer.setClearColor(0, 0);
  renderer.clear();
  renderer.setScissorTest(true);
  const slots = board.querySelectorAll<HTMLElement>("[data-tissue-slot]");
  try {
    for (const slot of slots) {
      const islet = slot.dataset.tissueSlot === "islet",
        second = slot.dataset.half === "true";
      const transport = slot.dataset.tissueSlot === "uptake";
      const kind = islet ? "islet" : transport ? "uptake" : "reserve";
      const detail = get(kind);
      const area = slot.getBoundingClientRect();
      const width = Math.round(area.width),
        height = Math.round(area.height);
      if (width <= 0 || height <= 0) continue;
      const left = Math.round(area.left - bounds.left),
        bottom = h - Math.round(area.bottom - bounds.top);
      renderer.setScissor(left, bottom, width, height);
      renderer.setViewport(left, bottom, width, height);
      frameSample(lens, kind, width, height, site);
      if (transport && site) {
        const readout = slot.querySelector("strong");
        const stage = sampleStage(second ? half : usual, phase, site);
        if (readout && readout.textContent !== stage) readout.textContent = stage;
      }
      const visible = detail.group.visible;
      detail.group.visible = true;
      const highlight = islet
        ? metric === "release"
          ? "insulin"
          : ""
        : metric === "action"
          ? "action"
          : metric === "mealMuscle"
            ? "glycogen"
            : "";
      detail.update(
        second ? half : usual,
        second ? 0 : dt,
        0,
        match ? (match.kind === kind ? match.id : "") : transport ? "" : highlight,
        1,
        transport ? phase * deliverySeconds : undefined,
      );
      renderer.render(detail.group, lens);
      detail.group.visible = visible;
    }
  } finally {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
    renderer.autoClear = auto;
  }
  // Rendering reuses each scene for the second row. Reconstruct the
  // clicked row at the displayed phase without advancing any clocks.
  return (slot, x, y) => {
    const kind = slot.dataset.tissueSlot;
    if (kind !== "islet" && kind !== "uptake" && kind !== "reserve") return "";
    const area = slot.getBoundingClientRect();
    const detail = get(kind),
      record = slot.dataset.half === "true" ? half : usual;
    frameSample(lens, kind, Math.round(area.width), Math.round(area.height), site);
    lens.updateMatrixWorld();
    detail.update(
      record,
      0,
      0,
      match?.kind === kind ? match.id : "",
      1,
      kind === "uptake" ? phase * deliverySeconds : undefined,
    );
    detail.group.updateMatrixWorld(true);
    const point = new T.Vector2(
      ((x - area.left) * 2) / area.width - 1,
      1 - ((y - area.top) * 2) / area.height,
    );
    const ray = new T.Raycaster();
    ray.setFromCamera(point, lens);
    const hit = detail.pick(ray);
    return hit ? kind + "." + hit : "";
  };
}
