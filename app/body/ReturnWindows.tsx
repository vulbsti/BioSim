import type * as T from "three";
import { useSyncExternalStore } from "react";
import { type Study, targetAddress } from "./depth";
import { returnWindow } from "./insulinReturnStudy";
import type { SceneClock } from "./SceneReplay";

export function ReturnWindows({
  clock,
  view,
  change,
}: {
  clock: SceneClock;
  view: Study;
  change: (view: string) => void;
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  return (
    <>
      {(["pancreas", "thigh"] as const).map((source) => {
        const { id, label } = returnWindow(clock.current, source === "pancreas");
        return (
          <div
            key={source}
            data-loupe={"source-" + source}
            className={
              "liveTissue sampleGlass originGlass" +
              (view.target === id ? " focused" : "") +
              (view.target && view.target !== id ? " muted" : "")
            }
          >
            <i />
            <button
              className="glass"
              type="button"
              aria-label={"Inspect " + label.toLowerCase()}
              aria-pressed={view.target === id}
              onClick={() =>
                change(targetAddress(view, returnWindow(clock.current, source === "pancreas").id))
              }
            >
              <span>{label}</span>
            </button>
          </div>
        );
      })}
    </>
  );
}
// A narrow superficial vessel can overlap a much larger deep vein on
// the screen. Inside the visible ring select its sample first.
export function originAtMarker(
  section: T.Group,
  camera: T.Camera,
  box: DOMRect,
  x: number,
  y: number,
  t: number,
) {
  let best = 11,
    id: string | undefined;
  for (const left of [true, false]) {
    const pin: T.Vector3 | undefined = left ? section.userData.gland : section.userData.skin;
    if (!pin) continue;
    const p = pin.clone().project(camera);
    if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1 || p.z < 0) continue;
    const d = Math.hypot(
      x - box.left - (p.x + 1) * box.width * 0.5,
      y - box.top - (1 - p.y) * box.height * 0.5,
    );
    if (d < best) {
      best = d;
      id = returnWindow(t, left).id;
    }
  }
  return id;
}
