import { captions, throat, type ArteryPart } from "../pulse/coronary";
import { branchPair, type ArteryExample } from "./arteryComparison";
import type { Frame } from "./model";
import type { MouseEvent } from "react";
export function ArteryComparisonPanel({
  frame,
  trial,
  part,
  pick,
  choose,
}: {
  frame: Frame;
  trial: ArteryExample;
  part: ArteryPart | null;
  pick: (event: MouseEvent<HTMLButtonElement>) => void;
  choose: (key: ArteryPart) => void;
}) {
  const pair = branchPair(frame, trial);
  const hint = part
    ? captions[part][2]
    : pair.finding
      ? "Watch cells cross the narrow opening. Compare supply at rest and during effort."
      : "LDL gives context. Add the example scan to compare two openings.";
  return (
    <section className="branchPair" aria-label="Same effort in two coronary models">
      {(["open", "finding"] as const).map((key) => {
        const model = pair[key];
        if (!model)
          return (
            <div className="unknownBranch" key={key}>
              <span>LDL only</span>
              <strong>Opening unknown</strong>
              <p>A blood sample gives no image of this branch.</p>
            </div>
          );
        const { area } = throat(model);
        const name = key === "open" ? "Open reference" : pair.loss + "% narrower";
        const supply = Math.round(100 * model.met);
        return (
          <div className={"branchRow branch-" + key} key={key}>
            <div className="branchTitle">
              <b>{name}</b>
              <span>{Number((100 * area).toFixed(1))}% area left</span>
              <strong>{supply}% of need</strong>
            </div>
            <div className="branchWindows">
              <button
                aria-label={name + " along the artery"}
                data-branch-slot={key + "-length"}
                onClick={pick}
              />
              <button
                aria-label={name + " across the artery"}
                data-branch-slot={key + "-cross"}
                onClick={pick}
              />
            </div>
          </div>
        );
      })}
      <div className="branchTools">
        <div role="group" aria-label="Identify a layer">
          {(["blood", "lining", "cap", "plaque", "muscle", "outer"] as const).map((key) => (
            <button
              key={key}
              disabled={!pair.finding && (key === "cap" || key === "plaque")}
              aria-pressed={part === key}
              onClick={() => choose(key)}
            >
              {captions[key][0]}
            </button>
          ))}
        </div>
        <p aria-live="polite">{hint}</p>
      </div>
    </section>
  );
}
