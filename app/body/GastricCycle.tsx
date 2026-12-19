import { emptyingWindows } from "./mealWindows";
import type { Portion } from "./balance";
import { display, type Frame } from "./model";
import { Play, Pause } from "lucide-react";
import type { RefObject } from "react";
import { squeezeSeconds } from "./gastric";
import { stops, describePortion, elapsedPart, endPhase } from "./outletPortion";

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
export function locatePortion(bar: HTMLDivElement, seconds: number) {
  const p = elapsedPart(seconds);
  const slider = bar.querySelector("input")!;
  const value = String(Math.round(1000 * p));
  if (value !== slider.value) slider.value = value;
  const label = describePortion(seconds);
  if (slider.getAttribute("aria-valuetext") === label) return;
  slider.setAttribute("aria-valuetext", label);
  bar.dataset.step = String(
    p * endPhase >= stops[1].at + 0.21 ? 2 : p * endPhase >= stops[1].at - 0.16 ? 1 : 0,
  );
  bar
    .querySelectorAll("button[data-seek]")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(Number(bar.dataset.step) === i)));
}

export function PortionCycle({
  bar,
  playing,
  water,
  toggle,
  seek,
}: {
  bar: RefObject<HTMLDivElement | null>;
  playing: boolean;
  water: boolean;
  toggle: () => void;
  seek: (part: number) => void;
}) {
  return (
    <div ref={bar} className="gastricCycle" role="group" aria-label="One trip through the bend">
      <button
        type="button"
        className="wavePlay"
        aria-label={playing ? "Pause portion" : "Play portion"}
        onClick={toggle}
      >
        {playing ? <Pause size={13} /> : <Play size={13} />}
        {water ? "Water" : "Food"}
      </button>
      <div className="waveRoute">
        {stops.map((s) => (
          <button
            key={s.name}
            type="button"
            data-seek={s.at}
            title={s.label}
            aria-label={s.label}
            onClick={() => seek(s.at / endPhase)}
          >
            {s.name}
          </button>
        ))}
        <input
          aria-label="Follow one portion"
          type="range"
          min={0}
          max={1000}
          defaultValue={0}
          onInput={(e) => seek(+e.currentTarget.value / 1000)}
        />
      </div>
    </div>
  );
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

export function emptyingTarget(view: string) {
  const key = view.split("~")[1];
  return key === "antrum" || key === "bend" ? key : "";
}

export function emptyingNote(view: string, water: boolean) {
  const selected = emptyingTarget(view);
  if (selected === "antrum")
    return {
      name: "Stomach outlet",
      text: water
        ? "The wave presses water toward the muscular ring. Choose Open and Close to compare the passage."
        : "Watch larger pieces turn back as the ring shuts. Open the ring and look for fine food slipping into the first bend.",
    };
  if (selected === "bend")
    return {
      name: "First bend",
      text: "The small intestine starts here. Watch what arrives through the ring, then follow the bend around the pancreas. The amount sums the small intestine.",
    };
  return {
    name: water ? "Where does the water go?" : "What gets through?",
    text: "Watch one squeeze from both sides. Open the ring, then close it. Tap either window to locate it. The amounts cover each organ.",
  };
}

export function transferReading(frame: Frame, nutrient: Portion, water: boolean, stomach: boolean) {
  if (water) return display(frame, stomach ? "water" : "intestinalWater") + " mL";
  const key =
    nutrient === "Fat"
      ? stomach
        ? "stomachFat"
        : "gutFat"
      : nutrient === "Protein"
        ? stomach
          ? "stomachProtein"
          : "gutProtein"
        : stomach
          ? "stomach"
          : "gut";
  return display(frame, key) + " g " + nutrient.toLowerCase();
}

export function OutletWindows({
  frame,
  water,
  nutrient,
  view,
  onPick,
  enter,
}: {
  frame: Frame;
  water: boolean;
  nutrient: Portion;
  view: string;
  onPick: (name: string) => void;
  enter: (name: "antrum" | "bend") => void;
}) {
  const selected = emptyingTarget(view);
  return (
    <>
      {emptyingWindows.map(({ key, name }) => {
        const here = selected === key;
        const reading = transferReading(frame, nutrient, water, key === "antrum");
        return (
          <div
            className={"liveTissue " + (here ? "focused" : selected ? "muted" : "")}
            data-loupe={key}
            key={key}
          >
            <i aria-hidden="true" />
            <button
              className="glass"
              aria-label={key === "antrum" ? "Select outlet" : "Select first bend"}
              aria-pressed={here}
              onClick={() => onPick(here ? "activity" : "activity~" + key)}
            />
            <button
              className="insideGlass"
              aria-label={key === "antrum" ? "Enter stomach outlet" : "Enter first bend"}
              onClick={() => enter(key)}
            >
              <span>{name} ↗</span>
              <b>{reading}</b>
            </button>
          </div>
        );
      })}
    </>
  );
}
