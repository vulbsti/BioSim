import * as T from "three";
import type { Study } from "./depth";
import type { Frame } from "./model";
import { mixingSeconds } from "./mixingStudy";
import type { InteriorScene } from "./tissue";
import { oilPhase } from "./oil";

// Keep one interactive camera and one mesh. Move the lens with the oil
// instead of letting the drop leave a narrow comparison panel.
function frameDrop(
  lens: T.PerspectiveCamera,
  camera: T.PerspectiveCamera,
  aspect: number,
  frame: Frame,
  t: number,
) {
  lens.copy(camera);
  const drop = oilPhase(frame, t);
  const span = Math.max(82, 89 / aspect);
  const ratio = span / Math.max(145, 202 / camera.aspect);
  lens.aspect = aspect;
  lens.position.multiplyScalar(ratio);
  lens.position.add(new T.Vector3(drop.x, drop.y, 23 + 2 * Math.sin(6 * t)));
  lens.translateY(span * 0.085);
  lens.updateProjectionMatrix();
  lens.updateMatrixWorld();
}
export function alignPairLabels(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const labels = canvas.parentElement?.querySelector<HTMLElement>(".dropLabels");
  if (labels) {
    const root = canvas.parentElement!.getBoundingClientRect(),
      box = canvas.getBoundingClientRect();
    const position =
      "left:" +
      (box.left - root.left) +
      "px;top:" +
      (box.top - root.top) +
      "px;width:" +
      w +
      "px;height:" +
      h +
      "px";
    if (labels.dataset.bounds !== position) {
      labels.dataset.bounds = position;
      labels.style.cssText = position;
    }
  }
}
export function drawDrops(
  renderer: T.WebGLRenderer,
  canvas: HTMLCanvasElement,
  scene: T.Scene,
  detail: InteriorScene,
  camera: T.PerspectiveCamera,
  lens: T.PerspectiveCamera,
  study: Study,
  usual: Frame,
  half: Frame,
  t: number,
) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    cut = Math.floor(w / 2);
  if (cut < 1 || h < 1) return;
  alignPairLabels(canvas);
  renderer.setScissorTest(true);
  try {
    // The normal scene update has already prepared the half-activity run.
    for (const lowered of [true, false]) {
      const left = lowered ? cut : 0,
        width = lowered ? w - cut : cut;
      if (!lowered) detail.update(usual, 0, 0, study.target, 1, t * mixingSeconds, false, study);
      frameDrop(lens, camera, width / h, lowered ? half : usual, t);
      renderer.setScissor(left, 0, width, h);
      renderer.setViewport(left, 0, width, h);
      renderer.render(scene, lens);
    }
  } finally {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
  }
}
// Use the surface at the tapped activity, including the different
// amount of fat remaining. Both sides select the same structure.
export function hitDrop(
  ray: T.Raycaster,
  x: number,
  y: number,
  w: number,
  h: number,
  detail: InteriorScene,
  camera: T.PerspectiveCamera,
  lens: T.PerspectiveCamera,
  study: Study,
  usual: Frame,
  half: Frame,
  t: number,
) {
  const cut = Math.floor(w / 2),
    lowered = x >= cut,
    width = lowered ? w - cut : cut;
  const frame = lowered ? half : usual;
  detail.update(frame, 0, 0, study.target, 1, t * mixingSeconds, false, study);
  detail.group.updateMatrixWorld(true);
  frameDrop(lens, camera, width / h, frame, t);
  ray.setFromCamera(new T.Vector2((2 * (x - (lowered ? cut : 0))) / width - 1, 1 - (2 * y) / h), lens);
  return detail.pick(ray);
}
