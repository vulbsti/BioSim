import { captions, throat } from "../pulse/coronary";
import { bedParts } from "./arteriole";
import { branchPair, type PairPart, isBedPart, type ArteryExample } from "./arteryComparison";
import type { Frame } from "./model";
import type { MouseEvent } from "react";
export function ArteryComparisonPanel({
  frame,
  trial,
  part,
  muscle,
  pick,
  choose,
}: {
  frame: Frame;
  trial: ArteryExample;
  part: PairPart | null;
  muscle: boolean;
  pick: (event: MouseEvent<HTMLButtonElement>) => void;
  choose: (key: PairPart) => void;
}) {
  const pair = branchPair(frame, trial);
  const hint = isBedPart(part)
    ? bedParts[part][1]
    : muscle
      ? "Watch cells cross between beating fibres. The ring shows how far a small artery widens in this model."
      : part
        ? captions[part][2]
        : pair.finding
          ? "Watch cells cross the narrow opening. Compare supply at rest and during effort."
          : "LDL gives context. Add the example scan to compare two openings.";
  return (
    <section
      className="branchPair"
      aria-label="Same effort in two coronary models"
      data-stage={muscle ? "muscle" : "artery"}
    >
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
              <span>
                {muscle
                  ? model.capacity > model.supply
                    ? "Room to widen"
                    : "Fully widened"
                  : Number((100 * area).toFixed(1)) + "% area left"}
              </span>
              <strong>{supply}% of need</strong>
            </div>
            <div className="branchWindows">
              <button
                aria-label={name + (muscle ? " heart muscle" : " along the artery")}
                data-branch-slot={key + (muscle ? "-bed-length" : "-length")}
                onClick={pick}
              />
              <button
                aria-label={name + (muscle ? " small artery" : " across the artery")}
                data-branch-slot={key + (muscle ? "-bed-cross" : "-cross")}
                onClick={pick}
              />
            </div>
          </div>
        );
      })}
      <div className="branchTools">
        <div role="group" aria-label={muscle ? "Inspect the muscle bed" : "Identify a layer"}>
          {(muscle
            ? (Object.keys(bedParts) as PairPart[])
            : (["blood", "lining", "cap", "plaque", "muscle", "outer"] as const)
          ).map((key) => (
            <button
              key={key}
              disabled={!pair.finding && (key === "cap" || key === "plaque")}
              aria-pressed={part === key}
              onClick={() => choose(key)}
            >
              {isBedPart(key) ? bedParts[key][0] : captions[key][0]}
            </button>
          ))}
        </div>
        <p aria-live="polite">{hint}</p>
      </div>
    </section>
  );
}
