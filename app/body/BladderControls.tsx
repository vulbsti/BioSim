import type { RefObject } from "react";
import { Pause, Play } from "lucide-react";
import { bladderSeats, type BladderSeat } from "./bladderRoom";
import { address, type Study } from "./depth";
export function BladderControls({
  depth,
  view,
  study,
  opening,
  cut,
  zoom,
  near,
  empty,
}: {
  depth: Study;
  view: string;
  study: (next: string) => void;
  opening: number;
  cut: (value: number) => void;
  zoom: () => void;
  near: boolean;
  empty: { disabled: boolean; title: string; trigger: () => void };
}) {
  const selected = depth.target;
  const change = (name: "surface" | "activity") => study(name + (selected ? "~" + selected : ""));
  if (depth.bladderView)
    return (
      <>
        <button
          className="depthBack"
          aria-pressed={depth.bladderView === "surface"}
          onClick={() => change("surface")}
        >
          Surface
        </button>
        <button
          className="depthBack"
          aria-pressed={depth.bladderView === "activity"}
          onClick={() => change("activity")}
        >
          Activity
        </button>
        <button className="depthBack" onClick={() => study("inside")}>
          Connections
        </button>
        <button
          className="depthBack"
          onClick={() => {
            cut(opening || 100);
            study(address("reservoir", view, selected));
          }}
        >
          Filling
        </button>
      </>
    );
  return (
    <>
      <button className="depthBack" aria-label={near ? "Full organ" : "At inlets"} onClick={zoom}>
        {near ? "Full organ" : "Inlets"}
      </button>
      <button
        className="depthBack"
        aria-label="Outlet replay"
        onClick={() => study(address("voiding", view))}
      >
        Outlet<span> replay</span>
      </button>
      <button className="depthBack" aria-label="Female pelvis" onClick={() => study(address("pelvis", view))}>
        Pelvis
      </button>
      <button
        className="depthBack voidAction"
        aria-label={empty.title}
        disabled={empty.disabled}
        onClick={empty.trigger}
      >
        {empty.title === "Empty now" ? (
          <>
            Empty<span> now</span>
          </>
        ) : (
          <>
            Undo<span>{empty.title.slice(4)}</span>
          </>
        )}
      </button>
    </>
  );
}

// The amount in the bladder belongs to the experiment, while this bar
// only moves between alternating pulses at that same body instant.
export function showInletPhase(bar: HTMLInputElement | null, phase: number) {
  if (!bar) return;
  const value = Math.round(phase * 100);
  bar.value = String(value);
  const beat =
    value === 25
      ? "Right jet"
      : value === 75
        ? "Left jet"
        : value < 25 || value > 75
          ? "Approaching right inlet"
          : "Approaching left inlet";
  bar.setAttribute("aria-valuetext", beat + " · " + value + "%");
  if (bar.parentElement) bar.parentElement.dataset.peak = value === 25 ? "right" : value === 75 ? "left" : "";
}

export function InletReplay({
  bar,
  phase,
  moving,
  toggle,
  seek,
  volume,
  rate,
  opening,
  reveal,
  inside,
  travel,
}: {
  bar: RefObject<HTMLInputElement | null>;
  phase: number;
  moving: boolean;
  toggle: () => void;
  seek: (phase: number, match?: boolean) => void;
  volume: number;
  rate: number;
  opening: number;
  reveal: () => void;
  inside: boolean;
  travel: () => void;
}) {
  return (
    <div className="inletReplay" role="group" aria-label="Compare bladder inlets">
      <button
        className="enterBladder"
        type="button"
        onClick={travel}
        aria-label={inside ? "Back to bladder section" : "Step inside bladder"}
      >
        {inside ? "Section" : "Inside"}
      </button>
      {volume <= 6 ? (
        <span>This view shows jets above 6 mL</span>
      ) : rate <= 0 ? (
        <span>No urine entering at this moment</span>
      ) : !inside && opening < 53 ? (
        <button onClick={reveal}>Open wall to see inflow</button>
      ) : (
        <>
          <button
            aria-label={moving ? "Pause inflow" : "Play inflow"}
            onClick={toggle}
            title={moving ? "Pause inlet motion" : "Replay alternating inlets"}
          >
            {moving ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button onClick={() => seek(0.25, true)} data-side="right">
            Right jet
          </button>
          <input
            aria-label="Compare inlet pulses"
            type="range"
            ref={bar}
            min={0}
            max={100}
            defaultValue={Math.round(phase * 100)}
            onInput={(e) => seek(+e.currentTarget.value / 100)}
          />
          <button onClick={() => seek(0.75, true)} data-side="left">
            Left jet
          </button>
        </>
      )}
    </div>
  );
}

export function BladderBearings({ view, move }: { view: BladderSeat; move: (d: BladderSeat) => void }) {
  return (
    <div role="group" aria-label="Look around the bladder" className="opening bearings">
      {bladderSeats.map((key, i) => (
        <button
          type="button"
          key={key}
          aria-pressed={view === key}
          onClick={() => move(key)}
          aria-label={
            "Look at " + ["both openings", "the right opening", "the left opening", "the bladder neck"][i]
          }
        >
          {["Both", "Right", "Left", "Neck"][i]}
        </button>
      ))}
    </div>
  );
}
