import * as T from "three";
import { artery } from "../pulse/artery";
import type { ArteryPart } from "../pulse/coronary";
import { circulation } from "../pulse/model";
import { coronaryFinding } from "../simulation/prepared";
import type { Frame } from "./model";

export type ArteryExample = "scan" | "ldl";
export function branchPair(f: Frame, trial: ArteryExample) {
  const loss = coronaryFinding(trial)?.loss;
  const snapshot = {
    name: "Body",
    heartRate: f.heartRate,
    strokeVolume: f.strokeVolume,
    map: f.map,
    sympathetic: f.sympathetic,
    breaths: f.breaths,
    output: f.output,
  };
  const at = (narrowing: number) => circulation({ effort: 0, narrowing }, snapshot);
  return { open: at(0), finding: loss == null ? undefined : at(loss), loss };
}

// A longitudinal cut and the narrowest transverse section of each model
// use the same population of enlarged cells and the same volume clock.
// One GL context, four views. A missing scan has no corresponding panel.
export function branchPanels() {
  const views = new Map<string, { model: ReturnType<typeof artery>; camera: T.PerspectiveCamera }>();
  const travel = { open: 0, finding: 0 };
  return {
    pick(slot: HTMLElement, clientX: number, clientY: number) {
      const panel = views.get(slot.dataset.branchSlot!);
      if (!panel) return null;
      const { left, top, width, height } = slot.getBoundingClientRect();
      const ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2((2 * (clientX - left)) / width - 1, 1 - (2 * (clientY - top)) / height),
        panel.camera,
      );
      return panel.model.pick(ray);
    },
    draw(
      renderer: T.WebGLRenderer,
      canvas: HTMLCanvasElement,
      board: HTMLElement,
      f: Frame,
      trial: ArteryExample,
      selection: ArteryPart | null,
      dt: number,
      phase: number,
    ) {
      const pair = branchPair(f, trial);
      const bounds = canvas.getBoundingClientRect();
      const h = canvas.clientHeight,
        w = canvas.clientWidth;
      const auto = renderer.autoClear;
      // A common illustrative pulse. Compare flow in units of resting
      // supply, not the much higher local speed inside a narrow opening.
      const step = dt * 1.65 * (1 + 0.48 * Math.cos(2 * Math.PI * (phase - 0.61)));
      travel.open += step * pair.open.supply;
      if (pair.finding) travel.finding += step * pair.finding.supply;
      renderer.autoClear = false;
      renderer.clear();
      renderer.setScissorTest(true);
      try {
        for (const slot of board.querySelectorAll<HTMLElement>("[data-branch-slot]")) {
          const key = slot.dataset.branchSlot!;
          const row = key.startsWith("open") ? "open" : "finding";
          const value = pair[row];
          if (!value) continue;
          const cross = key.endsWith("cross");
          const rect = slot.getBoundingClientRect();
          const width = Math.round(rect.width),
            height = Math.round(rect.height);
          if (!width || !height) continue;
          const left = Math.round(rect.left - bounds.left),
            bottom = h - Math.round(rect.bottom - bounds.top);
          renderer.setScissor(left, bottom, width, height);
          renderer.setViewport(left, bottom, width, height);
          let panel = views.get(key);
          if (!panel) {
            panel = { model: artery(), camera: new T.PerspectiveCamera(24, 1, 0.1, 100) };
            views.set(key, panel);
          }
          const { model, camera } = panel;
          const selected =
            row === "open" && (selection === "plaque" || selection === "cap") ? null : selection;
          model.update(value, travel[row], cross ? "cross" : "length", 100, selected);
          camera.aspect = width / height;
          const span = cross ? Math.max(3.1, 3.1 / camera.aspect) : Math.max(3.63, 9.83 / camera.aspect);
          const distance = span / (2 * Math.tan((camera.fov * Math.PI) / 360));
          if (cross) {
            camera.position.set(distance, 0, 0);
            camera.lookAt(0, 0, 0);
          } else {
            model.group.rotation.z = -0.018;
            camera.position
              .set(-0.06, 0.06, 1)
              .setLength(distance)
              .add(new T.Vector3(-0.46, 0.03, 0));
            camera.lookAt(-0.46, 0.03, 0);
          }
          camera.updateProjectionMatrix();
          renderer.render(model.group, camera);
        }
      } finally {
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, w, h);
        renderer.autoClear = auto;
      }
    },
    dispose() {
      for (const { model } of views.values()) model.dispose();
      views.clear();
    },
  };
}
