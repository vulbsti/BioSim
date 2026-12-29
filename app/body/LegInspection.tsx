import * as T from "three";
import { ArrowDown, ArrowUp, ChevronRight } from "lucide-react";
import type { Frame } from "./model";
import { pulmonaryBranch } from "./pulmonaryBranches";
import { pumpSteps, type routeBeat } from "./beat";
import { legWalls, legWall, heartEnd, lungEnd, pulmonaryWalls, type LegTrace } from "./legTrace";

// The two bars compare equal blood volumes across muscle during the same
// interval. At the start only resting concentrations are available.
export function LegChoice({
  frame,
  paired,
  trace,
  follow,
  enter,
}: {
  frame: Frame;
  paired: boolean;
  trace?: LegTrace;
  follow: (trace: LegTrace) => void;
  enter: () => void;
}) {
  const { muscleInlet: before, muscleOutlet: after, passage } = frame;
  const scale = Math.max(1, before, after);
  const delta = before > 0 ? Math.round((100 * (before - after)) / before) : 0;
  const change = delta > 0 ? delta + "% less" : delta < 0 ? -delta + "% more" : "Unchanged";
  const when = passage ? "last " + passage.seconds + " seconds" : "resting sample";
  const summary = "Oxygen per litre of blood · " + when + ". " + change + " after muscle.";
  return (
    <div
      className={"legChoice" + (paired ? " withExchange" : "")}
      role="group"
      aria-label="Follow blood in the legs"
    >
      {(["supply", "return"] as const).map((direction) => {
        const out = direction === "supply";
        const Icon = out ? ArrowDown : ArrowUp;
        const label = out ? "To legs" : "To heart";
        const where = out ? "Before" : "After";
        const amount = out ? before : after;
        return (
          <button
            key={direction}
            aria-label={label}
            aria-pressed={trace === direction}
            aria-description={
              paired
                ? where + " muscle, " + Math.round(amount) + " mL of oxygen per litre of blood"
                : undefined
            }
            title={
              out
                ? "Oxygen arriving at leg muscle · follow arteries from the heart"
                : "Oxygen leaving leg muscle · follow veins back to the heart"
            }
            onClick={() => follow(direction)}
          >
            <Icon size={15} aria-hidden />
            {label}
            {paired && (
              <>
                <span>{where}</span>
                <b>{Math.round(amount)}</b>
                <em>mL/L</em>
                <i aria-hidden>
                  <i style={{ width: (100 * amount) / scale + "%" }} />
                </i>
              </>
            )}
          </button>
        );
      })}
      {paired && (
        <button
          className="tripStart"
          aria-label="Follow O₂"
          aria-description={"Lung to thigh and back. " + summary}
          title={"Follow oxygen from lung to thigh and back. " + summary}
          onClick={enter}
        >
          <span>
            Follow O₂ <ChevronRight size={14} aria-hidden />
          </span>
          <small>
            <strong>{change}</strong> after muscle
          </small>
        </button>
      )}
      {trace && !paired && <small>{trace === "supply" ? "Arteries" : "Veins"} enlarged</small>}
    </div>
  );
}

export function LegInspection({
  returning,
  trace,
  site,
  pick,
  close,
}: {
  returning?: boolean;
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
        <button onClick={close}>{returning ? "Back to vessel" : "Done"}</button>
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
