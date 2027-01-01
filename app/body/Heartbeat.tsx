import { useEffect, useRef, type RefObject } from "react";
import type { Detail } from "./explore";
import type { BodyVessel } from "./heartPaths";
import type { Frame } from "./model";
import type { outflowAt } from "./arterialCycle";
import { localHeartReading } from "./chamberSection";
import type { HeartCycle } from "../simulation/heart";
import { pumpKeys, pumpSteps, pumpReading, type PumpPick } from "./beat";

// Off the rendering thread. During a fast scrub keep only the latest
// pending body frame rather than solving every intermediate beat.
export type CycleResult = { source: Frame; cycle: HeartCycle };
export function useCycle(
  active: boolean,
  f: Frame,
  ready?: (result: CycleResult) => void,
  failed?: () => void,
) {
  const next = useRef<Frame | null>(null);
  const calculate = useRef<(() => void) | null>(null);
  const cycle = useRef<HeartCycle | null>(null);
  useEffect(() => {
    if (!active) return;
    const worker = new Worker(new URL("./beat.worker.ts", import.meta.url), { type: "module" });
    if (failed) worker.onerror = failed;
    let requested: Frame | null = null;
    const request = () => {
      const frame = next.current;
      if (requested || !frame) return;
      requested = frame;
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
      cycle.current = data;
      if (requested) ready?.({ cycle: data, source: requested });
      requested = null;
      request();
    };
    return () => {
      worker.terminate();
      calculate.current = null;
      next.current = null;
      cycle.current = null;
    };
  }, [active, ready, failed]);
  useEffect(() => {
    if (active) {
      next.current = f;
      calculate.current?.();
    }
  }, [active, f]);
  return cycle;
}
function outsideReading(c: HeartCycle, phase: number, key?: PumpPick, arch?: ReturnType<typeof outflowAt>) {
  const { label, state, detail, value } = arch
    ? {
        label: "Valve " + Math.round(arch.valve.flux),
        detail: "Tissues " + Math.round(arch.beds.flux) + " mL/s",
        state: arch.state === "Stretching" ? "Stretch" : "Recoil",
        value: arch.pressure,
      }
    : pumpReading(c, phase, key);
  const amount = Math.round(value) + (arch ? " mmHg" : " mL");
  return { label, stage: state, amount, detail };
}
export function readBeat(
  el: HTMLDivElement | null,
  c: HeartCycle,
  phase: number,
  key?: PumpPick,
  arch?: ReturnType<typeof outflowAt>,
  section?: string,
) {
  if (!el) return;
  const bar = el.querySelector("input")!;
  const {
    label,
    stage: state,
    amount,
    detail,
  } = section ? localHeartReading(c, phase, section) : outsideReading(c, phase, key, arch);
  const name = label + " · " + state + " · " + amount + " · " + detail;
  if (bar.getAttribute("aria-valuetext") !== name) {
    el.querySelector("strong")!.textContent = state;
    el.querySelector("output")!.textContent = amount;
    const gap = section && amount.endsWith(" mmHg");
    el.querySelector("small")!.textContent = gap
      ? label.replace(/ valve$/, "") + " · pressure gap"
      : label + " · " + detail;
    el.title = name;
    bar.setAttribute("aria-valuetext", name);
  }
  el.dataset.phase = String(phase);
  el.dataset.stage = state;
  el.dataset.part = section || key || "";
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
export function HeartInPlace({
  panel,
  flow,
  parts,
  selected,
  walls,
  wall,
  follow,
  wallNote,
  switchView,
  compare,
  leave,
  choose,
  seek,
}: {
  panel: RefObject<HTMLDivElement | null>;
  flow: boolean;
  parts: Detail[];
  selected: string;
  walls: Map<string, BodyVessel>;
  wall?: BodyVessel;
  wallNote: RefObject<HTMLDivElement | null>;
  follow: (id: string) => void;
  switchView: () => void;
  compare?: (recoil: boolean) => void;
  leave: () => void;
  choose: (next: string) => void;
  seek: (phase: number) => void;
}) {
  return (
    <div className="lungWindow heartWindow" role="group" aria-label="Heart in the body">
      <div className="mealSwitch muscleChoice">
        <select
          aria-label={flow ? "Inspect circulation" : "Inspect heart surface"}
          value={wall?.id ?? selected}
          onChange={(e) => (walls.has(e.target.value) ? follow(e.target.value) : choose(e.target.value))}
        >
          <option value="">{flow ? "Both pumps" : "Heart surface"}</option>
          {flow
            ? pumpKeys.map((k) => (
                <option key={k} value={k}>
                  {pumpSteps[k].name}
                </option>
              ))
            : parts.map((part) => (
                <option key={part.id} value={part.id}>
                  {part.name}
                </option>
              ))}
          {[false, true].map((back) => (
            <optgroup key={String(back)} label={back ? "Body veins" : "Body arteries"}>
              {Array.from(walls.values())
                .filter((w) => w.returning === back)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <button onClick={switchView}>{flow ? "Surface" : "Flow"}</button>
        <button onClick={leave}>Full body</button>
      </div>
      {wall && (
        <div
          ref={wallNote}
          className="branchDetail"
          role="group"
          aria-label="Selected vessel"
          data-wall={wall.id}
          data-return={wall.returning}
        >
          <button className="branchClear" aria-label="Clear vessel" onClick={() => follow("")}>
            ×
          </button>
          <b>{wall.name}</b>
          <div>{wall.role}</div>
          <i aria-hidden="true" />
          {(
            [
              ["From", wall.before],
              ["To", wall.after],
            ] as const
          ).map(([label, ids]) => {
            if (!ids.length) return null;
            const name = walls.get(ids[0])!.name;
            return ids.length === 1 ? (
              <button
                key={label}
                className="branchNext"
                aria-label={label + " " + name}
                onClick={() => follow(ids[0])}
              >
                <span>{label}</span>
                {name}
              </button>
            ) : (
              <select
                key={label}
                value=""
                aria-label={label + " connected vessel"}
                onChange={(e) => follow(e.target.value)}
              >
                <option value="" disabled>
                  {label} {ids.length} branches
                </option>
                {ids.map((id) => (
                  <option key={id} value={id}>
                    {walls.get(id)!.name}
                  </option>
                ))}
              </select>
            );
          })}
        </div>
      )}
      <div ref={panel} className="lungPhase pulsePhase">
        {compare && (
          <div className="archMoments" role="group" aria-label="Hold the arch">
            <button onClick={() => compare(false)}>Ejection</button>
            <button onClick={() => compare(true)}>Recoil</button>
          </div>
        )}
        <small>Left ventricle</small>
        <label>
          <strong>Slow beat</strong>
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
    </div>
  );
}
