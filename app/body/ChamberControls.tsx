import type { RefObject } from "react";
import type { HeartCycle } from "../simulation/heart";
import type { Study } from "./depth";
import { address } from "./depth";
import { outflowAt } from "./arterialCycle";
import { localHeartReading } from "./chamberSection";

export function updateChamberControl(
  label: HTMLDivElement | null,
  cycle: HeartCycle,
  phase: number,
  key: string,
) {
  if (!label) return;
  label.dataset.phase = String(phase);
  const slider = label.querySelector("input")!;
  const flow = label.querySelector(".flowRates");
  if (flow || label.hasAttribute("data-supply")) {
    const x = outflowAt(cycle, phase);
    const a = Math.round(x.valve.flux),
      b = Math.round(x.beds.flux),
      p = Math.round(x.pressure);
    const status = !flow
      ? x.state + " · " + p + " mmHg"
      : x.state + " · " + p + " mmHg · Valve " + a + " mL/s · To tissues " + b + " mL/s";
    if (slider.getAttribute("aria-valuetext") !== status) {
      slider.setAttribute("aria-valuetext", status);
      label.dataset.stage = x.state;
      label.querySelector("strong")!.textContent = x.state === "Stretching" ? "Stretch" : "Recoil";
      label.querySelector("output")!.textContent = p + " mmHg";
      if (flow) flow.querySelector("b")!.textContent = a + "";
      if (flow) flow.querySelectorAll("b")[1].textContent = b + "";
    }
    slider.value = String(Math.round(phase * 1000));
    return;
  }
  const { label: name, stage, detail, amount } = localHeartReading(cycle, phase, key);
  const status = name + " · " + stage + " · " + amount + " · " + detail;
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
  entryName = "Enter",
}: {
  panel: RefObject<HTMLDivElement | null>;
  depth: Study;
  change: (view: string) => void;
  seek: (phase: number) => void;
  enter?: () => void;
  entryName?: string;
}) {
  return (
    <div className="chamberDial" data-supply={depth.kind === "head-supply" ? true : undefined} ref={panel}>
      {depth.kind === "aorta" && (
        <div className="flowRates">
          <span>
            <i>Valve</i> <b>—</b> mL/s
          </span>
          <span>
            <i>To tissues</i> <b>—</b> mL/s
          </span>
        </div>
      )}
      <div className="roomMenu">
        <select
          value={depth.target}
          onChange={(e) => change(address(depth.kind, depth.parent, e.target.value))}
          aria-label={
            depth.kind === "aorta"
              ? "Inspect the aorta"
              : depth.kind === "head-supply"
                ? "Inspect head and arm supply"
                : depth.kind === "caval-return"
                  ? "Inspect venous return"
                  : "Inspect a heart structure"
          }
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
            {entryName}
          </button>
        )}
      </div>
      <label>
        <small>
          {depth.kind === "aorta" || depth.kind === "head-supply"
            ? "Arterial pressure"
            : depth.kind === "caval-return"
              ? "Right atrium"
              : "Left ventricle"}
        </small>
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
