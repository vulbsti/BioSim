import { useEffect, useRef, type RefObject } from "react";
import type { Frame } from "./model";
import type { HeartCycle } from "../simulation/heart";
import { pumpKeys, pumpSteps, pumpReading, type PumpPick } from "./beat";

// Off the rendering thread. During a fast scrub keep only the latest
// pending body frame rather than solving every intermediate beat.
export function useCycle(active: boolean, f: Frame) {
  const next = useRef<Frame | null>(null);
  const calculate = useRef<(() => void) | null>(null);
  const cycle = useRef<HeartCycle | null>(null);
  useEffect(() => {
    if (!active) return;
    const worker = new Worker(new URL("./beat.worker.ts", import.meta.url), { type: "module" });
    let busy = false;
    const request = () => {
      const frame = next.current;
      if (busy || !frame) return;
      busy = true;
      next.current = null;
      worker.postMessage({
        heartRate: Math.round(frame.heartRate),
        strokeVolume: frame.strokeVolume,
        map: frame.map,
        sympathetic: frame.sympathetic,
      });
    };
    calculate.current = request;
    worker.onmessage = ({ data }: MessageEvent<HeartCycle>) => {
      busy = false;
      cycle.current = data;
      request();
    };
    return () => {
      worker.terminate();
      calculate.current = null;
      next.current = null;
      cycle.current = null;
    };
  }, [active]);
  useEffect(() => {
    if (active) {
      next.current = f;
      calculate.current?.();
    }
  }, [active, f]);
  return cycle;
}
export function readBeat(el: HTMLDivElement | null, c: HeartCycle, phase: number, key?: PumpPick) {
  if (!el) return;
  const bar = el.querySelector("input")!;
  const { label, state, detail, value } = pumpReading(c, phase, key);
  const amount = Math.round(value) + " mL";
  const name = label + " · " + state + " · " + amount + " · " + detail;
  if (bar.getAttribute("aria-valuetext") !== name) {
    el.querySelector("strong")!.textContent = state;
    el.querySelector("output")!.textContent = amount;
    el.querySelector("small")!.textContent = label + " · " + detail;
    bar.setAttribute("aria-valuetext", name);
  }
  el.dataset.phase = String(phase);
  el.dataset.stage = state;
  el.dataset.part = key ?? "";
  el.dataset.rate = String(c.point.heartRate);
  bar.value = String(Math.round(phase * 100));
}
export function Heartbeat({
  control,
  target,
  choose,
  seek,
  flip,
}: {
  control: RefObject<HTMLDivElement | null>;
  target?: PumpPick;
  choose: (k: string) => void;
  seek: (v: number) => void;
  flip: () => void;
}) {
  return (
    <div ref={control} className="airControl beatControl">
      <div className="pumpMenu">
        <select
          aria-label="Inspect circulation"
          value={target ?? ""}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Both pumps</option>
          {pumpKeys.map((k) => (
            <option key={k} value={k}>
              {pumpSteps[k].name}
            </option>
          ))}
        </select>
        <button type="button" onClick={flip} title="See the opposite side" aria-label="Turn heart around">
          Turn
        </button>
      </div>
      <span>Slow beat</span>
      <small>Left ventricle</small>
      <label>
        <strong>Filling</strong>
        <input
          type="range"
          min="0"
          max="100"
          aria-label="Scrub one heartbeat"
          onInput={(e) => seek(+e.currentTarget.value / 100)}
        />
        <output>— mL</output>
      </label>
    </div>
  );
}
