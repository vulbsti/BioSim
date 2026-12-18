import { type RefObject } from "react";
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
  range.value = String(Math.round(100 * b.phase));
}
export function BreathControls({
  panel,
  target,
  parts,
  onChoose,
  onInput,
}: {
  panel: RefObject<HTMLDivElement | null>;
  target: string;
  parts: Detail[];
  onChoose: (id: string) => void;
  onInput: (phase: number) => void;
}) {
  return (
    <div ref={panel} className="airControl">
      <select
        aria-label="Inspect breathing structure"
        value={target}
        onChange={(e) => onChoose(e.target.value)}
      >
        <option value="">All airways</option>
        <option value="diaphragm">Diaphragm</option>
        {parts.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <small>Fine branches illustrated</small>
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
    </div>
  );
}
