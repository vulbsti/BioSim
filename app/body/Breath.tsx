import { LungSignals, signalView } from "./LungSignals";
import { ribView, layerNumber, intercostals } from "./chestWall";
import { type RefObject, useLayoutEffect, useState, useRef } from "react";

import { lobes } from "./bronchialRoutes";
import { branchCue } from "./LungGuide";
import type { Detail } from "./explore";
import type { Breath } from "./breathing";
export function breathingView(target: string) {
  return target ? "activity~" + target : "activity";
}
export function updateBreath(control: HTMLDivElement | null, b: Breath) {
  if (!control) return;
  const range = control.querySelector("input")!;
  const state = Math.round(b.air) + " mL";
  const label = b.label + " · " + state;
  if (range.getAttribute("aria-valuetext") !== label) {
    range.setAttribute("aria-valuetext", label);
    control.querySelector("strong")!.textContent = b.label;
    control.querySelector("output")!.textContent = state;
  }
  control.dataset.phase = String(b.phase);
  control.dataset.direction = b.flow < 0 ? "out" : "in";
  const percent = String(Math.round(100 * b.phase));
  range.value = percent;
  if (range.style.getPropertyValue("--at") !== percent + "%") range.style.setProperty("--at", percent + "%");
}
type PatchChoice = { count: number; index: number; choose: (n: number) => void };

// Keep a branch selected when moving between the samples it supplies.
// A segment can have over a hundred tips. Give them their own control.
function TissuePicker({ choice }: { choice: PatchChoice }) {
  return (
    <select
      className="tipChoice"
      aria-label="Choose tissue on this branch"
      value={choice.index}
      onChange={(e) => choice.choose(Number(e.target.value))}
    >
      <option value={-1}>Pick tip</option>

      {Array.from({ length: choice.count }, (_, i) => (
        <option key={i} value={i}>
          Patch {i + 1}
        </option>
      ))}
    </select>
  );
}

function AirwayOptions({ parts }: { parts: Detail[] }) {
  const choices = new Map(parts.map((p) => [p.id, p.name]));
  const main = parts.filter((p) => !branchCue(p.id));
  return (
    <>
      {main.map((p) => (
        <option key={p.id} value={p.id} title={p.name}>
          {p.id === "FJ2541" ? "Windpipe" : p.id === "FJ2539" ? "Right main bronchus" : p.name}
        </option>
      ))}
      {lobes.map(([code, lobe, numbers]) => {
        const segments = numbers.map((n) => "FJ" + n).filter((id) => choices.has(id));
        if (!segments.length) return null;
        return (
          <optgroup key={code} label={lobe + " lobe"}>
            <option value={"tree-" + code}>{lobe} · All</option>
            {segments.map((id) => {
              const region = branchCue(id)!.region;
              return (
                <option key={id} value={id} title={choices.get(id)} aria-label={lobe + " · " + region}>
                  {lobe.replace("Right ", "R ").replace("Left ", "L ") + " · " + region}
                </option>
              );
            })}
          </optgroup>
        );
      })}
    </>
  );
}
export function BreathControls({
  wall,
  showEnds,
  compare,
  tips,
  patches,
  panel,
  target,
  parts,
  onChoose,
  onInput,
}: {
  panel: RefObject<HTMLDivElement | null>;
  compare?: { view: string; choose: (view: string) => void };
  wall?: "surface" | "section";
  showEnds?: boolean;
  tips?: (() => void) | true;
  patches?: PatchChoice;
  target: string;
  parts: Detail[];
  onChoose: (id: string) => void;
  onInput: (phase: number) => void;
}) {
  const reading = compare && signalView(compare.view);
  return (
    <div ref={panel} className="airControl">
      {reading && compare ? (
        <LungSignals reading={reading} choose={compare.choose} hold={onInput} />
      ) : (
        wall !== "surface" &&
        tips !== true && (
          <>
            <select
              aria-label="Inspect breathing structure"
              value={target}
              onChange={(e) => onChoose(e.target.value)}
            >
              <option value="">All airways</option>
              {!wall && <option value="diaphragm">Diaphragm</option>}
              <AirwayOptions parts={parts} />
            </select>
            {patches && <TissuePicker choice={patches} />}
            {tips ? (
              <button
                type="button"
                className="openBranchEnds"
                aria-label="Branch tips ›"
                onClick={tips}
                title="See tissue at the ends of the illustrated branches"
              >
                {patches ? "Tips ›" : "Branch tips ›"}
              </button>
            ) : compare ? (
              <button
                type="button"
                aria-label="Compare sides"
                className="openBranchEnds"
                onClick={() => compare.choose("activity~belt")}
              >
                Compare sides ›
              </button>
            ) : (
              <small>{showEnds ? "Tap a pink tip" : "Fine branches illustrated"}</small>
            )}
          </>
        )
      )}
      <BreathRange onInput={onInput} />
    </div>
  );
}
export function BreathRange({ onInput }: { onInput: (phase: number) => void }) {
  return (
    <label>
      <strong>Inhale</strong>
      <input
        aria-label="Scrub one breath"
        type="range"
        min="0"
        max="100"
        onInput={(e) => onInput(Number(e.currentTarget.value) / 100)}
      />
      <output title="Volume above the end of a normal exhalation">0 mL</output>
    </label>
  );
}
export function LungVolume({
  patches,
  panel,
  onInput,
  compare,
}: {
  patches?: PatchChoice;
  compare?: { view: string; choose: (view: string) => void };
  panel: RefObject<HTMLDivElement | null>;
  onInput: (phase: number) => void;
}) {
  const reading = compare && signalView(compare.view);
  return (
    <div ref={panel} className="lungPhase">
      {reading && compare ? (
        <LungSignals reading={reading} choose={compare.choose} hold={onInput} />
      ) : (
        <>
          <small>Both lungs</small>
          {patches && <TissuePicker choice={patches} />}
        </>
      )}
      <BreathRange onInput={onInput} />
    </div>
  );
}
/** Switch between a lobe and its conducting airways in body coordinates. */
export function LungsInPlace({
  patches,
  panel,
  view,
  branches,
  wall,
  ribs,
  target,
  parts,
  other,
  choose,
  onInput,
  leave,
}: {
  panel?: RefObject<HTMLDivElement | null>;
  patches?: PatchChoice;
  view: string;
  branches: boolean;
  wall?: string;
  ribs: Detail[];
  target: string;
  parts: Detail[];
  other: string;
  choose: (id: string) => void;
  onInput: (phase: number) => void;
  leave: () => void;
}) {
  const sheet = layerNumber(wall);
  return (
    <div className="lungWindow" role="group" aria-label="Lungs in the body">
      <div className="mealSwitch muscleChoice">
        <select
          aria-label={
            sheet
              ? "Choose a rib muscle"
              : wall !== undefined
                ? "Choose a chest structure"
                : branches
                  ? "Choose an airway"
                  : "Lobes & windpipe"
          }
          value={signalView(view) ? "belt" : (wall ?? target)}
          onChange={(e) =>
            choose(
              e.target.value === "belt"
                ? "activity~belt"
                : wall !== undefined
                  ? ribView(e.target.value)
                  : branches
                    ? breathingView(e.target.value)
                    : e.target.value,
            )
          }
        >
          {sheet ? (
            intercostals.map((layer) => (
              <option key={layer.id} value={layer.id}>
                {layer.label}
              </option>
            ))
          ) : (
            <option value="">
              {wall !== undefined ? "Ribs & cartilage" : branches ? "All airways" : "Lobes & windpipe"}
            </option>
          )}
          {wall === undefined && panel && <option value="belt">Compare sides</option>}
          {branches && <option value="diaphragm">Diaphragm</option>}
          {branches && wall === undefined ? (
            <AirwayOptions parts={parts} />
          ) : (
            (wall !== undefined ? ribs : parts).map((part) => (
              <option key={part.id} value={part.id}>
                {part.name}
              </option>
            ))
          )}
        </select>
        {wall !== undefined && (
          <button
            className="ribMuscles"
            aria-label={sheet ? "Show ribs" : "Rib muscles"}
            onClick={() => choose(ribView(sheet ? "" : "outer"))}
          >
            {sheet ? "Ribs" : "Muscles"}
          </button>
        )}
        <button onClick={() => choose(wall !== undefined ? "" : ribView(""))}>
          {wall !== undefined ? "Lobes" : "Ribs"}
        </button>
        <button onClick={() => choose(other)}>
          {branches ? (other ? "Show lobe" : "Surface") : "Branches"}
        </button>
        <button aria-label="Full body" title="Full body" onClick={leave}>
          Full body
        </button>
      </div>
      {panel && <LungVolume patches={patches} panel={panel} onInput={onInput} compare={{ view, choose }} />}
    </div>
  );
}

// One slow camera journey. A rail position determines which part of the
// illustrated inhalation to show, never the flight time of an air parcel.
// Manual camera and breath controls are independent again on interruption.
export type AirRide = "ready" | "running" | "paused" | "fork" | "tip";

export function useBreathRide(
  enabled: boolean,
  inside: boolean,
  branch: boolean,
  ready: boolean,
  at: number,
  move: (t: number, begin: boolean, outward: boolean) => void,
  report: (value: AirRide) => void,
  reverse = false,
) {
  const [direction, run] = useState<-1 | 0 | 1>(0);
  const running = direction !== 0;
  const live = useRef({ at, move });
  useLayoutEffect(() => {
    live.current = { at, move };
  });
  const state: AirRide = !enabled
    ? "ready"
    : running
      ? "running"
      : !inside || at <= 3
        ? "ready"
        : at >= 100
          ? branch
            ? "tip"
            : "fork"
          : "paused";
  useLayoutEffect(() => report(state), [state, report]);
  useLayoutEffect(() => {
    if (!enabled) {
      run(0);
      return;
    }
    if (!running) return;
    // Wait for the real cutaway and bronchial tree. Travelling during
    // loading would skip the turn behind the nose on a cold visit.
    let frame = 0;
    let position = live.current.at;
    let last = performance.now();
    const pause = () => run(0);
    const advance = (now: number) => {
      const step = (branch ? 0.012 : 0.009) * Math.max(0, Math.min(100, now - last));
      position = Math.max(0, Math.min(100, position + step * direction));
      last = now;
      live.current.move(Math.round(position * 100) / 100, false, direction < 0);
      if (direction < 0 ? position <= 0 : position >= 100) pause();
      else frame = requestAnimationFrame(advance);
    };
    if (ready && inside) frame = requestAnimationFrame(advance);
    const interrupt = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-air-ride]")) return;
      pause();
    };
    window.addEventListener("pointerdown", interrupt, true);
    window.addEventListener("keydown", interrupt, true);
    window.addEventListener("wheel", pause, true);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointerdown", interrupt, true);
      window.removeEventListener("keydown", interrupt, true);
      window.removeEventListener("wheel", pause, true);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [enabled, inside, branch, ready, direction, running]);
  const toggle = (enter?: () => void) => {
    if (!enabled) return;
    if (!running) {
      if (enter) enter();
      else move(inside && (reverse || at < 100) ? at : branch ? 0 : 3, true, reverse);
    }
    run(running ? 0 : reverse ? -1 : 1);
  };
  return { toggle, running };
}
