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
