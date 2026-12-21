import type { RefObject } from "react";
import { calfPhase } from "./calf";
import { Pause, Play } from "lucide-react";
import { measure, phaseLabel, signalMax, strideProfile, type Pace, type Signal } from "./walking";
import { type Study, targetAddress } from "./depth";

export function walkRead(el: HTMLDivElement | null, pace: Pace, t: number, active: boolean) {
  if (!el) return;
  const label = el.closest(".legVeins")
    ? calfPhase(pace, t, active).title
    : active
      ? phaseLabel(pace, t)
      : "At rest";
  const input = el.querySelector("input")!;
  const pct = String(Math.round(t * 100));
  el.dataset.phase = pct;
  input.value = pct;
  if (input.getAttribute("aria-valuetext") !== label) {
    input.setAttribute("aria-valuetext", label);
    el.querySelector("output")!.textContent = label;
  }
  const group = el.closest(".walking")!;
  const m = measure(pace, t);
  for (const b of group.querySelectorAll<HTMLElement>("[data-signal]")) {
    const k = b.dataset.signal as Signal;
    b.style.setProperty("--at", 100 * t + "%");
    b.style.setProperty("--level", String(active ? m[k] / signalMax[k] : 0));
  }
}
export function WalkControl({
  left = false,
  active,
  control,
  playing,
  toggle,
  seek,
}: {
  left?: boolean;
  active: boolean;
  control: RefObject<HTMLDivElement | null>;
  playing: boolean;
  toggle: () => void;
  seek: (t: number) => void;
}) {
  return (
    <div className="stepControl" ref={control}>
      <button
        disabled={!active}
        onClick={toggle}
        aria-label={active && playing ? "Pause walking" : "Play walking"}
      >
        {active && playing ? <Pause /> : <Play />}
      </button>
      <span>{left ? "Left leg" : "Right leg"}</span>
      <input
        disabled={!active}
        aria-label="Scrub one stride"
        type="range"
        min={0}
        max={100}
        step={1}
        defaultValue={8}
        onInput={(e) => seek(+e.currentTarget.value / 100)}
      />
      <output aria-live="off" />
    </div>
  );
}

export function Signals({
  study,
  open,
  active,
}: {
  study: Study;
  open: (s: string) => void;
  active: boolean;
}) {
  if (study.veins)
    return (
      <>
        {study.sites.map((s, i) => (
          <button
            key={s.id}
            title={s.note}
            onClick={() => open(targetAddress(study, s.id))}
            aria-pressed={s.id === study.target}
          >
            <span aria-hidden="true">{i + 1}</span>
            {s.name}
          </button>
        ))}
      </>
    );
  const profile = strideProfile(study.pace!);
  return (
    <>
      {study.sites.map((s) => {
        const k = s.id as Signal;
        return (
          <button
            title={s.note}
            key={k}
            data-signal={k}
            aria-pressed={k === study.target}
            onClick={() => open(targetAddress(study, k))}
          >
            <span>{s.name}</span>
            <div className="activation">
              <svg viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true">
                <polyline
                  points={
                    profile[k].map((v, i) => i + "," + (21 - (v * 19) / signalMax[k]).toFixed(2)).join(" ") +
                    " 100," +
                    (21 - (profile[k][0] * 19) / signalMax[k]).toFixed(2)
                  }
                />
              </svg>
              {active && <i />}
            </div>
          </button>
        );
      })}
    </>
  );
}
