import { Play, Pause } from "lucide-react";
import type { RefObject } from "react";
import { squeezeSeconds } from "./gastric";

const steps = [
  ["Squeeze", 39, "The wall squeezes toward the outlet"],
  ["Open", 68, "The outlet opens"],
  ["Close", 92, "The outlet closes"],
] as const;

export function locateSqueeze(bar: HTMLDivElement, seconds: number) {
  const position = ((seconds / squeezeSeconds) % 1) * 100;
  const phase = position < 46 ? 0 : position < 79 ? 1 : 2;
  const input = bar.querySelector("input")!;
  const integer = String(Math.min(99, Math.round(position)));
  if (input.value !== integer) input.value = integer;
  if (bar.dataset.step !== String(phase)) {
    bar.dataset.step = String(phase);
    input.setAttribute("aria-valuetext", steps[phase][2]);
    for (const [i, button] of Array.from(bar.querySelectorAll("[data-seek]")).entries()) {
      button.setAttribute("aria-pressed", String(i === phase));
    }
  }
}
export function GastricCycle({
  bar,
  seek,
  playing,
  toggle,
}: {
  bar: RefObject<HTMLDivElement | null>;
  seek: (n: number) => void;
  playing: boolean;
  toggle: () => void;
}) {
  return (
    <div ref={bar} className="gastricCycle" role="group" aria-label="One stomach contraction">
      <button
        type="button"
        className="wavePlay"
        onClick={toggle}
        aria-label={playing ? "Pause contraction" : "Play contraction"}
      >
        {playing ? <Pause size={13} /> : <Play size={13} />}One wave
      </button>
      <div className="waveRoute">
        {steps.map(([label, at, title]) => (
          <button
            key={at}
            type="button"
            onClick={() => seek(at)}
            title={title}
            aria-label={title}
            data-seek={at}
          >
            {label}
          </button>
        ))}
        <input
          type="range"
          min={0}
          max={99}
          aria-label="Scrub stomach contraction"
          defaultValue={0}
          onInput={(e) => seek(Number(e.currentTarget.value))}
        />
      </div>
    </div>
  );
}
