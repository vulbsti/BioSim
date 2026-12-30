import type { RefObject } from "react";
import type { Breath } from "./breathing";
import type { Airway } from "../simulation/smallAirway";
import { regionAt } from "../simulation/smallAirway";

// A patch is an illustration within this tree only. Keep the path through
// the parent lobe, cut, segment and patch on the way to the small airway.
export const branchParent = (view: string) => view.replace(/~tips(?:-\d+)?$/, "");
export function selectedPatch(view: string, count: number) {
  const match = /~tips(?:-(\d+))?$/.exec(view);
  if (!match || !count) return;
  const n = Number(match[1]);
  return n > 0 && n <= count ? n - 1 : -1;
}
// Keep a pick made before travelling closer. Entering the tips adds a
// level to this address, so returning restores the original marker.
export function pinnedPatch(view: string, count: number) {
  const n = Number(/~spot-([1-9]\d*)$/.exec(view)?.[1]);
  return n <= count ? n - 1 : -1;
}
export function spotView(view: string, patch: number) {
  return view.replace(/~spot-\d+$/, "") + (patch < 0 ? "" : "~spot-" + (patch + 1));
}
export function patchView(view: string, patch = -1) {
  return branchParent(view) + "~tips" + (patch >= 0 ? "-" + (patch + 1) : "");
}

export function filling(panel: HTMLDivElement | null, cycle: Breath, unit?: Airway) {
  const sample = unit ? regionAt(unit, cycle.phase) : { fill: cycle.full, flow: cycle.flow };
  if (panel) {
    const flow = Math.abs(sample.flow) < 0.001 ? "Still" : sample.flow > 0 ? "Filling" : "Emptying";
    const reading = flow + " · " + Math.round(100 * sample.fill) + "%";
    const text = panel.querySelector("output");
    if (text && text.textContent !== reading) text.textContent = reading;
    if (panel.dataset.flow !== flow) panel.dataset.flow = flow;
  }
  return sample;
}

export function BranchEnds({
  panel,
  count,
  patch,
  select,
  back,
  narrow,
  restore = 40,
  change,
  delay,
}: {
  panel: RefObject<HTMLDivElement | null>;
  count: number;
  patch: number;
  select: (n: number) => void;
  back: () => void;
  narrow: number;
  restore?: number;
  change: (n: number) => void;
  delay: () => void;
}) {
  return (
    <div className="branchEnds" role="group" aria-label="Tissue at the branch tips" ref={panel}>
      <div>
        <button aria-label="Return to lungs" onClick={back}>
          ‹ Lungs
        </button>
        <select aria-label="Inspect a tissue patch" value={patch} onChange={(e) => select(+e.target.value)}>
          <option value={-1}>Pick tissue</option>
          {Array.from({ length: count }, (_, i) => (
            <option key={i} value={i}>
              Patch {i + 1}
            </option>
          ))}
        </select>
        {patch < 0 ? (
          <button title="Hold a breath while a narrowed branch still fills" onClick={delay}>
            See delay
          </button>
        ) : (
          <button onClick={() => change(narrow ? 0 : restore)}>
            {narrow ? "Reopen" : "Narrow " + restore + "%"}
          </button>
        )}
      </div>
      <div>
        {patch < 0 ? (
          <span>Tap a pink cluster to see it fill</span>
        ) : (
          <>
            <span>{narrow ? narrow + "% narrower" : "Open airway"}</span>
            <output title="Filling relative to the change in volume with the airway open" />
          </>
        )}
      </div>
    </div>
  );
}
