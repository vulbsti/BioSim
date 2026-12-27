import * as T from "three";
import { pulmonaryBranch } from "./pulmonaryBranches";
import { pumpSteps, type routeBeat } from "./beat";
import { legWalls, legWall, heartEnd, lungEnd, pulmonaryWalls, type LegTrace } from "./legTrace";

export function LegInspection({
  trace,
  site,
  pick,
  close,
}: {
  trace: LegTrace;
  site: string;
  pick: (id: string) => void;
  close: () => void;
}) {
  const wall = legWall(trace, site);
  return (
    <>
      <div className="mealSwitch legInspection">
        <select
          aria-label="Inspect a leg vessel"
          value={wall?.id ?? ""}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">{trace === "supply" ? "Pick an artery" : "Pick a vein"} · enlarged</option>
          {(["", "right", "left"] as const).map((side) => (
            <optgroup
              key={side}
              label={side === "right" ? "Right leg" : side === "left" ? "Left leg" : "Trunk"}
            >
              {legWalls[trace]
                .filter((w) => w.side === side)
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
            </optgroup>
          ))}
          <optgroup label={trace === "supply" ? "From the lungs" : "To the lungs"}>
            {pulmonaryWalls[trace].map((w) => (
              <option value={w.id} key={w.id}>
                {w.name}
              </option>
            ))}
          </optgroup>
        </select>
        {!wall && <button onClick={() => pick(lungEnd[trace])}>At lungs</button>}
        {wall ? (
          <button onClick={() => pick("")}>Clear</button>
        ) : (
          <button onClick={() => pick(heartEnd[trace])}>At heart</button>
        )}
        <button onClick={close}>Done</button>
      </div>
      {wall && (
        <div className="legExplanation" aria-live="polite">
          <b className="legSiteName">{wall.name}</b>
          <b className="legWay">
            {wall.lung
              ? trace === "supply"
                ? "From lungs"
                : "To lungs"
              : trace === "supply"
                ? "From heart"
                : "Toward heart"}
          </b>
          <span>{wall.note}</span>
        </div>
      )}
    </>
  );
}

export function LegTissue({
  pump,
  junction,
  open,
  bar,
  seek,
}: {
  pump: boolean;
  junction?: LegTrace;
  open: () => void;
  bar: React.RefObject<HTMLInputElement | null>;
  seek: (phase: number) => void;
}) {
  const label = junction
    ? junction === "supply"
      ? "Artery split"
      : "Vein join"
    : pump
      ? "Calf pump"
      : "O₂ exchange";
  return (
    <div className="liveTissue legGlass" data-loupe="leg-tissue" data-junction={junction}>
      <i aria-hidden />
      <button className="glass" type="button" onClick={open} aria-label={"Enter · " + label} />
      <div>
        <button type="button" onClick={open} aria-label={"Open " + label}>
          {label} <span aria-hidden>›</span>
          <small>{junction ? "Inside pelvis" : pump ? "Example vein" : "Example fibre"}</small>
        </button>
        <input
          type="range"
          aria-label={
            junction
              ? "Move through the junction"
              : pump
                ? "Step through calf compression"
                : "Follow oxygen into a muscle"
          }
          min={0}
          step={1}
          max={100}
          ref={bar}
          onChange={(e) => seek(e.currentTarget.valueAsNumber / 100)}
        />
        <output aria-live="off" />
      </div>
    </div>
  );
}

export function showPumpWindow(
  bar: HTMLInputElement | null,
  t: number,
  reading: ReturnType<typeof routeBeat>,
  supply: boolean,
) {
  if (!bar) return;
  bar.value = String(Math.round(t * 1000));
  bar.style.setProperty("--at", 100 * t + "%");
  const volume = Math.round(reading.amount) + " mL";
  const rate = (supply ? "To aorta " : "From body ") + Math.round(reading.rate) + " mL/s";
  const label = volume + " · " + rate;
  if (bar.getAttribute("aria-valuetext") === label) return;
  bar.setAttribute("aria-valuetext", label);
  bar.parentElement!.querySelector("small")!.textContent = volume;
  bar.nextElementSibling!.textContent = rate;
}

export function PumpWindow({
  room,
  isolated,
  toggle,
  open,
  bar,
  seek,
}: {
  room: "lv" | "ra";
  isolated: boolean;
  toggle: () => void;
  open: () => void;
  bar: React.RefObject<HTMLInputElement | null>;
  seek: (phase: number) => void;
}) {
  const title = pumpSteps[room].name;
  return (
    <div className="liveTissue legGlass pumpGlass" data-loupe="leg-tissue">
      <i aria-hidden />
      <button
        className="glass"
        type="button"
        onClick={toggle}
        aria-label={"Isolate " + title.toLowerCase()}
        aria-pressed={isolated}
      />
      <div>
        <button type="button" onClick={open} aria-label={"Open " + title.toLowerCase()}>
          {title} <span aria-hidden>›</span>
          <small>One beat</small>
        </button>
        <input
          type="range"
          aria-label="Scrub heartbeat on the blood route"
          min={0}
          max={999}
          ref={bar}
          onInput={(e) => seek(e.currentTarget.valueAsNumber / 1000)}
        />
        <output aria-live="off" />
      </div>
    </div>
  );
}

export function showLungWindow(bar: HTMLInputElement | null, phase: number, rate: number) {
  if (!bar) return;
  bar.value = String(Math.round(phase * 1000));
  bar.style.setProperty("--at", 100 * phase + "%");
  const label = Math.round(rate) + " mL/s";
  if (bar.nextElementSibling!.textContent !== label) {
    bar.setAttribute("aria-valuetext", "Both lungs · " + label);
    bar.nextElementSibling!.textContent = label;
  }
}

export function LungWindow({
  open,
  bar,
  seek,
}: {
  open: () => void;
  bar: React.RefObject<HTMLInputElement | null>;
  seek: (phase: number) => void;
}) {
  return (
    <div className="liveTissue legGlass lungGlass" data-loupe="leg-tissue">
      <i aria-hidden />
      <button className="glass" type="button" onClick={open} aria-label="Inspect lung vessel" />
      <div>
        <button type="button" onClick={open} aria-label="Open pulmonary circulation">
          Lung vessels <span aria-hidden>›</span>
          <small>Both lungs</small>
        </button>
        <input
          type="range"
          aria-label="Scrub heartbeat at the lungs"
          min={0}
          max={999}
          ref={bar}
          onInput={(e) => seek(e.currentTarget.valueAsNumber / 1000)}
        />
        <output aria-live="off" />
      </div>
    </div>
  );
}

export function chestLens(structures: Map<string, T.BufferGeometry>, id: string, returning: boolean) {
  const region = new T.Box3();
  for (const piece of pulmonaryBranch(id)!.parts) {
    const g = structures.get(piece)!;
    if (!g.boundingBox) g.computeBoundingBox();
    region.union(g.boundingBox!);
  }
  const point = region.getCenter(new T.Vector3()).toArray();
  const span = region.getSize(new T.Vector3()).length();
  return {
    key: "leg-tissue",
    kind: "lung-loop" as const,
    point,
    scale: Math.max(139, span * 1.27 + 40),
    offset: point,
    direction: returning ? [-0.23, 0.19, -1] : [0.18, 0.25, 1],
    posed: true,
  };
}
