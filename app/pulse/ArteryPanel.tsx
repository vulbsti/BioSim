import { captions, lumenView, throat, type Angle, type ArteryPart } from "./coronary";
import type { Circulation } from "./model";

export function ArteryPanel({
  part,
  select,
  model,
  mode,
  position,
  branch,
}: {
  branch?: string;
  position: number;
  part: ArteryPart | null;
  select: (key: ArteryPart) => void;
  model: Circulation;
  mode: Angle;
}) {
  const open = model.radius === 1;
  const { area, speedRatio } = throat(model);
  const here = lumenView(position, model.radius).width ** 2;
  const riding = mode === "inside";
  return (
    <>
      <h1>{part ? captions[part][1] : (branch ?? "Coronary artery")}</h1>
      <p>
        {part ? (
          captions[part][2]
        ) : riding ? (
          <>
            <b className="stationSpeed">
              Here · {Number((here * 100).toFixed(1))}% area · {Number((1 / here).toFixed(2))}× speed
            </b>
            {open
              ? "Try a narrowing, then move through the passage."
              : position === 60
                ? "Blood moves fastest here, even when less gets through."
                : position < 60
                  ? "Go to the gap. Watch the cells speed up."
                  : "Past the gap, the stream spreads and slows."}
          </>
        ) : open ? (
          "This branch feeds heart muscle. Try a narrowing to add an example plaque."
        ) : mode === "cross" ? (
          "Look across the gap. Area falls faster than diameter as plaque grows."
        ) : (
          "Open the wall to see the plaque. Try Cross section to check the gap."
        )}
      </p>
      <div className="arteryParts" role="group" aria-label="Choose an artery structure">
        {(Object.keys(captions) as ArteryPart[]).map((name) => (
          <button
            key={name}
            aria-pressed={name === part}
            disabled={open && (name === "cap" || name === "plaque")}
            onClick={() => select(name)}
          >
            {captions[name][0]}
          </button>
        ))}
      </div>
      <div className="branchNumbers">
        <div>
          <small>{riding && !open ? "Gap area" : "Area left"}</small>
          <strong>{Number((100 * area).toFixed(1))}%</strong>
        </div>
        <div>
          <small>{riding && !open ? "Gap speed" : "Local speed"}</small>
          <strong>{Number(speedRatio.toFixed(2))}×</strong>
        </div>
      </div>
      <small className="speedNote">
        {branch
          ? branch + " · Straight model · Speed vs inlet · Cells enlarged"
          : "Mean speed vs the wider inlet at the same flow. Cells and wall layers enlarged."}
      </small>
    </>
  );
}
