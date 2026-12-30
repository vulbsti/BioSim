import * as T from "three";
import { inhaleShare, inspiration, regionAt, type Airway } from "../simulation/smallAirway";
import type { Study } from "./depth";
import type { Frame } from "./model";
import type { InteriorScene } from "./tissue";
import { breathAt } from "./breathing";

// A legend describes ventilation. It must not imply a reversal of
// oxygen transfer when the direction of the air changes.
export function fillingAt(unit: Airway, phase: number, changed: boolean) {
  const local = regionAt(unit, phase);
  const ref = !changed || !unit.narrow;
  const fill = ref ? inspiration(phase) : local.fill;
  const flow = ref
    ? phase === 0 || phase === 1 || phase === inhaleShare
      ? 0
      : phase < inhaleShare
        ? 1
        : -1
    : local.flow;
  return { fill, action: Math.abs(flow) < 0.0001 ? "Turning" : flow > 0 ? "Filling" : "Emptying" };
}

export function betweenPeaks(unit: Airway) {
  return (inhaleShare + unit.peak) * 0.5;
}

function panel(w: number, h: number, second: boolean) {
  const vertical = h > w * 0.86;
  const width = vertical ? w : Math.floor(w / 2),
    height = vertical ? Math.floor(h / 2) : h;
  return {
    vertical,
    x: !vertical && second ? w - width : 0,
    y: vertical && second ? h - height : 0,
    width,
    height,
  };
}
type Box = ReturnType<typeof panel>;
function place(camera: T.PerspectiveCamera, lens: T.PerspectiveCamera, box: Box) {
  lens.copy(camera);
  lens.aspect = box.width / box.height;
  const span = Math.max(10.85, 11.65 / lens.aspect);
  // Share orbit, zoom and centre. The top margin belongs to the labels.
  const center = new T.Vector3(0, 0.47, 0);
  lens.position
    .sub(center)
    .multiplyScalar(span / Math.max(8.7, 11.5 / camera.aspect))
    .add(center);
  lens.translateY(0.087 * span);
  lens.updateProjectionMatrix();
  lens.updateMatrixWorld();
}
function show(detail: InteriorScene, depth: Study, f: Frame, phase: number, second: boolean) {
  const { fill, action } = fillingAt(depth.branch!, phase, second);
  detail.update(f, 0, fill, depth.target, 1, 0, false, { ...depth, pairedFilling: true }, breathAt(f, phase));
  return { action, fill };
}
export function drawFilling(
  renderer: T.WebGLRenderer,
  canvas: HTMLCanvasElement,
  scene: T.Scene,
  detail: InteriorScene,
  camera: T.PerspectiveCamera,
  lens: T.PerspectiveCamera,
  depth: Study,
  f: Frame,
  phase: number,
) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (w < 2 || h < 2) return;
  const root = canvas.parentElement!;
  const labels = root.querySelector<HTMLElement>(".fillingLabels");
  if (labels) {
    const frame = root.getBoundingClientRect(),
      box = canvas.getBoundingClientRect();
    const bounds =
      "left:" +
      (box.left - frame.left) +
      "px;top:" +
      (box.top - frame.top) +
      "px;width:" +
      w +
      "px;height:" +
      h +
      "px";
    if (labels.dataset.bounds !== bounds) {
      labels.style.cssText = bounds;
      labels.dataset.bounds = bounds;
      labels.classList.toggle("stack", panel(w, h, false).vertical);
    }
  }
  renderer.setScissorTest(true);
  try {
    for (const second of [false, true]) {
      const box = panel(w, h, second);
      const { action, fill } = show(detail, depth, f, phase, second);
      const group = labels?.children[+second];
      const label = group?.querySelector("b");
      const level = group?.querySelector("output");
      const percent = Math.round(fill * 100) + "%";
      if (level && level.textContent !== percent) level.textContent = percent;
      if (label && label.textContent !== action) {
        label.textContent = action;
        label.dataset.action = action;
      }
      place(camera, lens, box);
      const y = h - box.y - box.height;
      renderer.setScissor(box.x, y, box.width, box.height);
      renderer.setViewport(box.x, y, box.width, box.height);
      renderer.render(scene, lens);
    }
  } finally {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
  }
}
export function hitFilling(
  ray: T.Raycaster,
  x: number,
  y: number,
  w: number,
  h: number,
  detail: InteriorScene,
  camera: T.PerspectiveCamera,
  lens: T.PerspectiveCamera,
  depth: Study,
  f: Frame,
  phase: number,
) {
  const second = panel(w, h, false).vertical ? y >= h / 2 : x >= w / 2;
  const box = panel(w, h, second);
  show(detail, depth, f, phase, second);
  detail.group.updateMatrixWorld(true);
  place(camera, lens, box);
  ray.setFromCamera(
    new T.Vector2((2 * (x - box.x)) / box.width - 1, 1 - (2 * (y - box.y)) / box.height),
    lens,
  );
  return detail.pick(ray);
}
