import { captions, throat, type Angle, type ArteryPart } from "./coronary";
import type { Circulation } from "./model";

export function ArteryPanel({
  part,
  select,
  model,
  mode,
  branch,
}: {
  branch?: string;
  part: ArteryPart | null;
  select: (key: ArteryPart) => void;
  model: Circulation;
  mode: Angle;
}) {
  const open = model.radius === 1;
  const { area, speedRatio } = throat(model);
  return (
    <>
      <h1>{part ? captions[part][1] : (branch ?? "Coronary artery")}</h1>
      <p>
        {part
          ? captions[part][2]
          : open
            ? "This branch feeds the heart muscle. Choose a layer or use the narrowing slider to add a hypothetical plaque."
            : mode === "inside"
              ? "Look toward the narrowed opening. Cells pass faster at the tightest point even when the total supply falls."
              : mode === "cross"
                ? "A slice at the tightest point. The same diameter loss leaves a smaller fraction of the opening’s area."
                : "Open the wall to inspect the plaque beneath the lining. Switch to Cross section to check the remaining opening."}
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
          <small>Area left</small>
          <strong>{Number((100 * area).toFixed(1))}%</strong>
        </div>
        <div>
          <small>Local speed</small>
          <strong>{Number(speedRatio.toFixed(2))}×</strong>
        </div>
      </div>
      <small className="speedNote">
        {branch
          ? (part ? branch + " · " : "") + "Straight section. Speed vs inlet at equal flow. Cells enlarged."
          : "Mean speed vs the wider inlet at the same flow. Cells and wall layers enlarged."}
      </small>
    </>
  );
}
