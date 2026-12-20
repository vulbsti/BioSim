import * as T from "three";
import { deliverySeconds } from "./recruitment";
import type { Frame, Metric } from "./model";
import type { InteriorScene } from "./tissue";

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
  get: (kind: "reserve" | "islet" | "uptake") => InteriorScene,
  phase: number,
) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const bounds = canvas.getBoundingClientRect();
  const auto = renderer.autoClear;
  renderer.autoClear = false;
  renderer.clear();
  renderer.setScissorTest(true);
  const slots = board.querySelectorAll<HTMLElement>("[data-tissue-slot]");
  try {
    for (const slot of slots) {
      const islet = slot.dataset.tissueSlot === "islet",
        second = slot.dataset.half === "true";
      const transport = slot.dataset.tissueSlot === "uptake";
      const detail = get(islet ? "islet" : transport ? "uptake" : "reserve");
      const area = slot.getBoundingClientRect();
      const width = Math.round(area.width),
        height = Math.round(area.height);
      if (width <= 0 || height <= 0) continue;
      const left = Math.round(area.left - bounds.left),
        bottom = h - Math.round(area.bottom - bounds.top);
      renderer.setScissor(left, bottom, width, height);
      renderer.setViewport(left, bottom, width, height);
      lens.aspect = width / height;
      const span = islet ? 87 : transport ? Math.max(82, 98 / lens.aspect) : Math.max(118, 215 / lens.aspect);
      lens.position.set(
        0,
        islet ? 0 : transport ? -15 : -6,
        span / (2 * Math.tan((lens.fov * Math.PI) / 360)),
      );
      lens.updateProjectionMatrix();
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
        transport ? "" : highlight,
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
}
