import * as T from "three";
import { packedSurface } from "../body/packedSurface";
let muscle: typeof import("./ventricularMuscle.json") | undefined;
let pending: Promise<void> | undefined;

export const ridgesReady = () => !!muscle;
export function prepareRidges() {
  return (pending ??= import("./ventricularMuscle.json").then((m) => {
    muscle = m.default;
  }));
}

// The atlas casts have smooth linings. These are representative
// ridges and bridges fitted to them by scripts/surfaces/ventricles.py.
// Each side stays closed so the same cut plane works in Body and Pulse.
export function trabeculae(side: "lv" | "rv") {
  if (!muscle) throw new Error("Ventricular muscle has not loaded");
  const { mesh, rise, exposure } = muscle[side];
  const g = packedSurface(mesh, 0);
  const weight = (data: string) =>
    new T.BufferAttribute(
      Float32Array.from(atob(data), (char) => char.charCodeAt(0) / 255),
      1,
    );
  g.setAttribute("kind", new T.BufferAttribute(new Uint8Array(g.attributes.position.count), 1));
  g.setAttribute("attachment", weight(rise));
  g.setAttribute("exposure", weight(exposure));
  return g;
}
