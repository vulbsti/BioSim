import type { RefObject } from "react";
import type { Frame } from "./model";
import { lungProtein, sampleOxygen, boundSites, type BloodSample } from "./bloodStudy";
import { progressOfCell } from "./oxygenCarrier";

// Keep the diagram and its three readings on the same animation frame.
// No independent molecular clock runs while the passage is held.
export function paintPassage(root: HTMLDivElement | null, f: Frame, cell: number, phase: number) {
  const value = lungProtein(f, cell, phase);
  if (root) {
    const step = Math.round(100 * progressOfCell(cell, phase));
    const oxygen = Math.round(value.content) + " mL/L";
    const sites = value.sites + " of 4 sites";
    const saturation = Math.round(value.saturation) + "%";
    const bar = root.querySelector("input")!;
    const key = [step, oxygen, sites, saturation].join("-");
    if (key !== root.dataset.reading) {
      root.dataset.reading = key;
      root.querySelector("strong")!.textContent = oxygen;
      root.querySelector("b")!.textContent = sites;
      root.querySelector("em")!.textContent = saturation;
      root.querySelector("output")!.textContent = step + "%";
      bar.value = String(step);
      bar.setAttribute(
        "aria-valuetext",
        step + "% of passage, " + oxygen + " of oxygen, " + sites + " shown occupied",
      );
    }
  }
  return value.sites;
}

export function ProteinPassage({
  control,
  seek,
  moving,
  toggle,
  compare,
  frame,
  restore,
}: {
  compare?: BloodSample;
  frame: Frame;
  restore: () => void;
  control: RefObject<HTMLDivElement | null>;
  seek: (p: number) => void;
  moving: boolean;
  toggle: () => void;
}) {
  if (compare) {
    const { content, saturation } = sampleOxygen(frame, compare);
    const incoming = compare === "venous";
    return (
      <div
        className="proteinPassage"
        role="group"
        aria-label={incoming ? "Oxygen entering lungs" : "Oxygen leaving lungs"}
      >
        <div>
          <span>
            O₂ {incoming ? "in" : "out"} <strong>{Math.round(content)} mL/L</strong>
          </span>
          <span>
            Sample <em>{Math.round(saturation)}%</em> full
          </span>
          <b>{boundSites(frame, compare)} of 4 sites</b>
        </div>
        <span>{incoming ? "Entering the lungs" : "Leaving the lungs"}</span>
        <button type="button" onClick={restore}>
          Back to cell
        </button>
      </div>
    );
  }
  return (
    <div className="proteinPassage" ref={control} role="group" aria-label="Oxygen on this cell">
      <div>
        <span>
          O₂ here <strong />
        </span>
        <span>
          Sample <em /> full
        </span>
        <b title="Occupied sites on one example protein" />
      </div>
      <label>
        Passage
        <input
          type="range"
          min="0"
          max="100"
          aria-label="Red cell passage"
          onChange={(e) => seek(Number(e.currentTarget.value) / 100)}
        />
        <output aria-live="off" />
      </label>
      <button type="button" onClick={toggle}>
        {moving ? "Hold" : "Play"}
      </button>
    </div>
  );
}
