import type { RefObject } from "react";
import type { HeartCycle } from "../simulation/heart";
import type { Study } from "./depth";
import { address } from "./depth";
import { localHeartReading } from "./chamberSection";

export function updateChamberControl(
  label: HTMLDivElement | null,
  cycle: HeartCycle,
  phase: number,
  key: string,
) {
  if (!label) return;
  const slider = label.querySelector("input")!;
  const { label: name, stage, detail, amount } = localHeartReading(cycle, phase, key);
  const status = name + " · " + stage + " · " + amount + " · " + detail;
  label.dataset.phase = String(phase);
  if (slider.getAttribute("aria-valuetext") !== status) {
    label.dataset.stage = stage;
    label.querySelector("small")!.textContent = amount.includes("mmHg") ? "Pressure difference" : name;
    label.querySelector("strong")!.textContent = stage;
    const value = label.querySelector("output")!;
    value.textContent = amount;
    value.title = name + " · " + detail;
    slider.setAttribute("aria-valuetext", status);
  }
  slider.value = String(Math.round(phase * 1000));
}
export function ChamberControls({
  panel,
  depth,
  change,
  seek,
  enter,
}: {
  panel: RefObject<HTMLDivElement | null>;
  depth: Study;
  change: (view: string) => void;
  seek: (phase: number) => void;
  enter?: () => void;
}) {
  return (
    <div className="chamberDial" ref={panel}>
      <div className="roomMenu">
        <select
          value={depth.target}
          onChange={(e) => change(address(depth.kind, depth.parent, e.target.value))}
          aria-label={depth.kind === "caval-return" ? "Inspect venous return" : "Inspect a heart structure"}
        >
          <option value="">All structures</option>
          {depth.sites.map((part) => (
            <option key={part.id} value={part.id}>
              {part.name}
            </option>
          ))}
        </select>
        {enter && (
          <button type="button" className="depthBack" onClick={enter}>
            Enter
          </button>
        )}
      </div>
      <label>
        <small>{depth.kind === "caval-return" ? "Right atrium" : "Left ventricle"}</small>
        <strong>One beat</strong>
        <input
          type="range"
          aria-label="Scrub one heartbeat"
          min={0}
          max={1000}
          onInput={(e) => seek(Math.min(0.999, +e.currentTarget.value / 1000))}
        />
        <output>— mL</output>
      </label>
    </div>
  );
}
