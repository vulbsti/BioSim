import * as T from "three";
import { arteriole, bedParts, type BedPart } from "./arteriole";
import { muscleBed } from "./heartMuscleFlow";
export type PairPart = ArteryPart | BedPart;
export function isBedPart(part: PairPart | null): part is BedPart {
  return !!part && Object.hasOwn(bedParts, part);
}
import { artery } from "../pulse/artery";
import { lumenView, type ArteryPart } from "../pulse/coronary";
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

// Equal representative capillary areas and lengths. Over the same
// interval, distance scales with supplied volume flow, not throat speed.
export function capillaryPosition(moment: number, flow: number, reference: number) {
  return reference > 0 ? Math.min(1, Math.max(0, (moment * flow) / reference)) : 0;
}
export type PairClock = { value: number; playing: boolean };
// A longitudinal cut and the narrowest transverse section of each model
// use the same population of enlarged cells and the same volume clock.
// One GL context, four views. A missing scan has no corresponding panel.
export function branchPanels() {
  const views = new Map<
    string,
    {
      model: ReturnType<typeof artery> | ReturnType<typeof muscleBed> | ReturnType<typeof arteriole>;
      camera: T.PerspectiveCamera;
    }
  >();
  const travel = { open: 0, finding: 0 };
  const crosshair = new T.Vector3();
  const lumen = new T.Scene();
  lumen.fog = new T.FogExp2(0x410f17, 0.32);
  lumen.background = lumen.fog.color;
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
      return (panel.model.pick(ray) ?? null) as PairPart | null;
    },
    draw(
      renderer: T.WebGLRenderer,
      canvas: HTMLCanvasElement,
      board: HTMLElement,
      f: Frame,
      trial: ArteryExample,
      selection: PairPart | null,
      dt: number,
      phase: number,
      moment?: number,
      lumenAt?: number,
    ) {
      const pair = branchPair(f, trial);
      const bounds = canvas.getBoundingClientRect();
      const h = canvas.clientHeight,
        w = canvas.clientWidth;
      const auto = renderer.autoClear;
      // A common illustrative pulse. Compare flow in units of resting
      // supply, not the much higher local speed inside a narrow opening.
      const step =
        (moment === undefined ? dt : 0) * 1.65 * (1 + 0.48 * Math.cos(2 * Math.PI * (phase - 0.61)));
      travel.open += step * pair.open.supply;
      if (pair.finding) travel.finding += step * pair.finding.supply;
      renderer.autoClear = false;
      renderer.setClearAlpha(0);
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
          const distal = key.includes("-bed-");
          let panel = views.get(key);
          if (!panel) {
            panel = {
              model: distal ? (cross ? arteriole() : muscleBed()) : artery(),
              camera: new T.PerspectiveCamera(24, 1, 0.1, 100),
            };
            views.set(key, panel);
          }
          const { model, camera } = panel;
          camera.aspect = width / height;
          if ("focus" in model) {
            const progress =
              moment === undefined ? undefined : capillaryPosition(moment, value.supply, pair.open.supply);
            model.pose(
              value,
              progress === undefined ? travel[row] : progress * 6,
              progress === undefined ? phase : 0.64,
              selection ?? "",
              progress,
            );
            const span = cross ? Math.max(3.22, 3.22 / camera.aspect) : Math.max(7.8, 20.4 / camera.aspect);
            camera.position.set(0, 0, span / (2 * Math.tan((camera.fov * Math.PI) / 360)));
            camera.lookAt(0, 0, 0);
            camera.updateProjectionMatrix();
            renderer.render(model.group, camera);
            continue;
          }
          const selected =
            isBedPart(selection) || (row === "open" && (selection === "plaque" || selection === "cap"))
              ? null
              : selection;
          // A matched station is a location on the two axes, not the
          // distance a cell travels in a given time. Keep the local
          // pulse, cell population and supply of each sample intact.
          const look = cross && lumenAt !== undefined;
          model.update(
            value,
            travel[row],
            look ? "inside" : cross ? "cross" : "length",
            100,
            selected,
            lumenAt,
          );
          if (look) {
            camera.fov = (2 * Math.atan(0.86 / Math.max(1, camera.aspect * 0.76)) * 180) / Math.PI;
            camera.position.set(0, 0, 0);
            camera.lookAt(1, 0, 0);
            camera.updateProjectionMatrix();
            lumen.add(model.group);
            renderer.render(lumen, camera);
            lumen.remove(model.group);
            continue;
          }
          camera.fov = 24;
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
          if (lumenAt !== undefined && !cross) {
            const { x, y } = lumenView(lumenAt, value.radius);
            crosshair.set(x, y, 0).applyMatrix4(model.group.matrixWorld).project(camera);
            const dot = slot.firstElementChild as HTMLElement | null;
            if (dot) {
              dot.style.left = 50 + 50 * crosshair.x + "%";
              dot.style.top = 50 - 50 * crosshair.y + "%";
            }
          }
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
