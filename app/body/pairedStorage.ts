import * as T from "three";
import type { Study } from "./depth";
import type { Frame } from "./model";
import type { InteriorScene } from "./tissue";
import { hepaticWindow } from "./liverPlates";
import { alignPairLabels } from "./pairedDrops";

// Keep both halves on the same camera and local clock. The rows above
// them report whole-liver amounts, independent of which part is selected.
const extents = new Map<string, { width: number; height: number }>();
function pane(canvas: HTMLCanvasElement, camera: T.PerspectiveCamera, lens: T.PerspectiveCamera, id: string) {
  const width = Math.floor(canvas.clientWidth / 2);
  const space = canvas.clientHeight;
  const height = Math.max(1, space - Math.min(73, Math.floor(space * 0.25)));
  const granules = canvas.dataset.extent === id + "-granules";
  const key = granules ? id + "-granules" : id;
  if (!extents.has(key)) extents.set(key, hepaticWindow(id, granules));
  const { width: w, height: h } = extents.get(key)!;
  lens.copy(camera);
  lens.aspect = width / height;
  lens.zoom *= Math.max(h, w / camera.aspect) / Math.max(h, w / lens.aspect);
  lens.updateProjectionMatrix();
  lens.updateMatrixWorld();
  return { width, height };
}

export function drawStoragePair(
  renderer: T.WebGLRenderer,
  canvas: HTMLCanvasElement,
  scene: T.Scene,
  detail: InteriorScene,
  camera: T.PerspectiveCamera,
  lens: T.PerspectiveCamera,
  study: Study,
  usual: Frame,
  half: Frame,
) {
  if (!study.hepatocyte || canvas.clientWidth < 2) return;
  const { width, height } = pane(canvas, camera, lens, study.hepatocyte);
  alignPairLabels(canvas);
  // The shared texture still contains the previous view in the label area.
  renderer.clear();
  renderer.setScissorTest(true);
  try {
    for (const [i, f] of [usual, half].entries()) {
      detail.update(f, 0, 0, study.target, 1, 0, false, study);
      const left = i * (canvas.clientWidth - width);
      renderer.setViewport(left, 0, width, height);
      renderer.setScissor(left, 0, width, height);
      renderer.render(scene, lens);
    }
  } finally {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, canvas.clientWidth, canvas.clientHeight);
  }
}

export function hitStoragePair(
  ray: T.Raycaster,
  canvas: HTMLCanvasElement,
  x: number,
  y: number,
  detail: InteriorScene,
  camera: T.PerspectiveCamera,
  lens: T.PerspectiveCamera,
  study: Study,
  usual: Frame,
  half: Frame,
) {
  if (!study.hepatocyte || canvas.clientWidth < 2) return;
  const { width, height } = pane(canvas, camera, lens, study.hepatocyte);
  const second = x >= width;
  const top = canvas.clientHeight - height;
  if (y < top) return;
  detail.update(second ? half : usual, 0, 0, study.target, 1, 0, false, study);
  detail.group.updateMatrixWorld(true);
  const left = second ? canvas.clientWidth - width : 0;
  ray.setFromCamera(new T.Vector2(((x - left) * 2) / width - 1, 1 - ((y - top) * 2) / height), lens);
  return detail.pick(ray);
}
