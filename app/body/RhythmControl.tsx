import type { RefObject } from "react";
import { atEvent, moments, rhythmAt } from "./rhythm";
import type { HeartCycle } from "../simulation/heart";

export function showRhythm(el: HTMLDivElement | null, c: HeartCycle, phase: number) {
  const r = rhythmAt(c, phase);
  if (!el) return r;
  const bar = el.querySelector("input")!;
  const select = el.querySelector("select")!;
  const out = el.querySelector("output")!;
  const ms = r.ms + " ms";
  const desc = moments[r.event].name + " · " + ms + " · Left ventricle " + r.left + " mL";
  if (bar.getAttribute("aria-valuetext") !== desc) {
    bar.setAttribute("aria-valuetext", desc);
    select.value = String(r.event);
    out.textContent = ms;
    el.dataset.left = String(r.left);
    el.dataset.phase = String(phase);
    el.dataset.bpm = String(r.bpm);
    bar.value = String(Math.round(r.since * 1000));
  }
  return r;
}
export function RhythmControl({
  control,
  rate,
  seek,
}: {
  control: RefObject<HTMLDivElement | null>;
  rate: number;
  seek: (since: number) => void;
}) {
  return (
    <div className="opening rhythmControl" ref={control}>
      <select
        className="microscope"
        aria-label="Show heartbeat event"
        onChange={(e) => seek(atEvent(+e.currentTarget.value, rate))}
      >
        {moments.map(({ name }, i) => (
          <option key={i} value={i}>
            {name}
          </option>
        ))}
      </select>
      <input
        aria-label="Time from pacemaker firing"
        type="range"
        min={0}
        max={999}
        defaultValue={0}
        onInput={(e) => seek(+e.currentTarget.value / 1000)}
      />
      <output>0 ms</output>
    </div>
  );
}
