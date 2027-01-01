import { emptyingWindows } from "./mealWindows";
import type { Portion } from "./balance";
import { display, type Frame } from "./model";
import { Play, Pause } from "lucide-react";
import type { RefObject } from "react";
import { mixSpan } from "./intestine";
import { squeezeSeconds } from "./gastric";
import { contractionAt, releaseAt } from "./gastricPits";
import {
  releasePhase,
  portionSeconds,
  stops,
  portionStage,
  describePortion,
  elapsedPart,
  endPhase,
  type WallWave,
} from "./outletPortion";

// Held replays run on the same contraction and portion clocks as the
// scrubbers. Only presentation speed changes. The held outlet is the
// crest that the visitor meets again in the first bend.
export const mealScenes = {
  cutaway: { label: "Watch mixing", start: 0.08 * squeezeSeconds, end: 0.96 * squeezeSeconds, speed: 0.83 },
  antrum: {
    label: "Watch the ring open",
    start: 0.33 * squeezeSeconds,
    end: releasePhase * squeezeSeconds,
    speed: 0.41,
  },
  bend: { label: "Ride to the folds", start: releasePhase * squeezeSeconds, end: portionSeconds, speed: 1 },
  // Stop shy of the wrap. The current keeps its own clock at this scale.
  tunnel: { label: "Watch the current", start: 0, end: mixSpan * 0.96, speed: 0.79 },
};
export type MealScene = keyof typeof mealScenes;
export function mealCue(scene: MealScene, t: number, water = false) {
  if (scene === "tunnel") return t < mixSpan * 0.5 ? "Along the folds" : "Where liquid meets tissue";
  if (scene === "bend")
    return {
      stomach: "Toward the ring",
      outlet: "Through the ring",
      bend: "Into the intestine",
      ducts: "Past the duct opening",
      folds: "Toward the folds",
    }[portionStage(t)];
  const u = t / squeezeSeconds;
  if (scene === "antrum")
    return u < 0.46
      ? "The ring is closed"
      : u < 0.62
        ? "The ring opens"
        : water
          ? "Water slips through"
          : "Fine food slips through";
  return u < 0.46 ? "The wall squeezes" : u < 0.77 ? "Toward the outlet" : "The ring closes";
}

const sortingSteps = [
  ["Approach", 39, "Both pieces approach the outlet"],
  ["Through", 68, "The small flake crosses the outlet"],
  ["Return", 92, "The coarse piece rolls back"],
] as const;
// This short replay uses the existing wave clock. Hold while both
// pieces are still visible and the visitor can choose either path.
export const startSorting = (sortingSteps[0][1] / 100) * squeezeSeconds;
export const endSorting = (sortingSteps[2][1] / 100) * squeezeSeconds;
export const startSplit = 0.05 * squeezeSeconds;
export const endSplit = 0.29 * squeezeSeconds;
export const advanceSplit = (time: number, dt: number) => Math.min(endSplit, time + dt * 0.33);
const tearingSteps = [
  ["Joined", 7, "The pale flake sits on the soft edge"],
  ["Tear", 22, "The flake tears away from the coarse piece"],
  sortingSteps[1],
  sortingSteps[2],
] as const;
const steps = [
  ["Squeeze", 39, "The wall squeezes toward the outlet"],
  ["Open", 68, "The outlet opens"],
  ["Close", 92, "The outlet closes"],
] as const;

export function locateSqueeze(bar: HTMLDivElement, seconds: number) {
  const pit = Number(bar.dataset.pit ?? 0);
  const position = releaseAt(pit, seconds / squeezeSeconds) * 100;
  const phase =
    bar.dataset.tearing === "true"
      ? position < 14
        ? 0
        : position < 59
          ? 1
          : position < 77
            ? 2
            : 3
      : bar.dataset.sorting === "true"
        ? position < 61
          ? 0
          : position < 77
            ? 1
            : 2
        : pit
          ? position < 23
            ? 0
            : position < 62
              ? 1
              : 2
          : position < 46
            ? 0
            : position < 79
              ? 1
              : 2;
  const input = bar.querySelector("input")!;
  const integer = String(Math.min(99, Math.round(position)));
  if (input.value !== integer) input.value = integer;
  if (bar.dataset.step !== String(phase)) {
    bar.dataset.step = String(phase);
    const label = bar.querySelectorAll("[data-seek]")[phase].getAttribute("aria-label");
    if (label) input.setAttribute("aria-valuetext", label);
    for (const [i, button] of Array.from(bar.querySelectorAll("[data-seek]")).entries()) {
      button.setAttribute("aria-pressed", String(i === phase));
    }
  }
}
export function locateWallWave(bar: HTMLDivElement, wave: WallWave, seconds: number) {
  const slider = bar.querySelector("input")!;
  const value = Math.round(wave.progress(seconds) * 1000);
  if (slider.value !== String(value)) slider.value = String(value);
  const stage = value < 250 ? 0 : value < 810 ? 1 : 2;
  if (bar.dataset.step !== String(stage)) {
    bar.dataset.step = String(stage);
    bar
      .querySelectorAll("[data-seek]")
      .forEach((b, i) => b.setAttribute("aria-pressed", String(i === stage)));
  }
}

export function WallCycle({
  bar,
  wave,
  time,
  playing,
  toggle,
  seek,
}: {
  bar: RefObject<HTMLDivElement | null>;
  wave: WallWave;
  time: number;
  playing: boolean;
  toggle: () => void;
  seek: (time: number) => void;
}) {
  const progress = wave.progress(time);
  return (
    <div ref={bar} className="gastricCycle villusWave" role="group" aria-label="Slow wave at this villus">
      <button
        type="button"
        className="wavePlay"
        aria-label={playing ? "Pause wave" : "Play wave"}
        onClick={toggle}
      >
        {playing ? <Pause size={13} /> : <Play size={13} />}
        {playing ? "Pause" : "Play"}
      </button>
      <div className="waveRoute">
        {(
          [
            ["Start", 0],
            ["Rise", 0.56],
            ["End", 1],
          ] as const
        ).map(([name, u]) => (
          <button
            type="button"
            key={name}
            data-seek={u}
            aria-label={"Wave · " + name}
            onClick={() => seek(wave.at(u))}
          >
            {name}
          </button>
        ))}
        <input
          aria-label="Scrub wave at wall"
          type="range"
          min={0}
          max={1000}
          defaultValue={Math.round(progress * 1000)}
          onInput={(e) => seek(wave.at(+e.currentTarget.value / 1000))}
        />
      </div>
    </div>
  );
}

export function locatePortion(bar: HTMLDivElement, seconds: number) {
  const p = elapsedPart(seconds);
  const slider = bar.querySelector("input")!;
  const value = String(Math.round(1000 * p));
  if (value !== slider.value) slider.value = value;
  const label = describePortion(seconds);
  if (slider.getAttribute("aria-valuetext") === label) return;
  slider.setAttribute("aria-valuetext", label);
  const stage = portionStage(seconds);
  bar.dataset.step = String(stage === "outlet" ? 0 : stage === "ducts" ? 1 : stage === "folds" ? 2 : -1);
  bar
    .querySelectorAll("button[data-seek]")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(Number(bar.dataset.step) === i)));
}

export function PortionCycle({
  initial,
  bar,
  playing,
  water,
  toggle,
  seek,
}: {
  bar: RefObject<HTMLDivElement | null>;
  playing: boolean;
  water: boolean;
  initial: number;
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
          defaultValue={Math.round(1000 * initial)}
          onInput={(e) => seek(+e.currentTarget.value / 1000)}
        />
      </div>
    </div>
  );
}

export function GastricCycle({
  sorting = false,
  tearing = false,
  initialSeconds,
  pit = 0,
  following = false,
  into,
  bar,
  seek,
  playing,
  toggle,
}: {
  sorting?: boolean;
  tearing?: boolean;
  initialSeconds: number;
  pit?: number;
  following?: boolean;
  into?: "meal" | "water";
  bar: RefObject<HTMLDivElement | null>;
  seek: (n: number) => void;
  playing: boolean;
  toggle: () => void;
}) {
  const stops = pit
    ? ([
        ["At pit", 12, "Juice at the pit"],
        ["Fold", 42, "Juice on the fold"],
        [
          into === "meal" ? "In meal" : into === "water" ? "In water" : "Film",
          76,
          into ? "Juice reaches the " + into : "Juice wets the lining",
        ],
      ] as const)
    : tearing
      ? tearingSteps
      : sorting
        ? sortingSteps
        : steps;
  const select = (n: number) => seek(pit ? contractionAt(pit, n / 100) * 100 : n);
  return (
    <div
      ref={bar}
      key={pit + "-" + (into ?? "") + sorting + tearing}
      data-tearing={tearing}
      data-sorting={sorting}
      data-pit={pit}
      className="gastricCycle"
      role="group"
      aria-label={pit ? "One release of gastric juice" : "One stomach contraction"}
    >
      <button
        type="button"
        className="wavePlay"
        onClick={toggle}
        aria-label={
          pit
            ? playing
              ? "Pause secretion"
              : "Play secretion"
            : playing
              ? "Pause contraction"
              : "Play contraction"
        }
      >
        {playing ? <Pause size={13} /> : <Play size={13} />}
        {following ? "Pit " + pit : pit ? "One pit" : "One wave"}
      </button>
      <div className="waveRoute">
        {stops.map(([label, at, title]) => (
          <button
            key={at}
            type="button"
            onClick={() => select(at)}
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
          aria-label={pit ? "Scrub gastric secretion" : "Scrub stomach contraction"}
          defaultValue={Math.min(99, Math.round(100 * releaseAt(pit, initialSeconds / squeezeSeconds)))}
          onInput={(e) => select(Number(e.currentTarget.value))}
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
