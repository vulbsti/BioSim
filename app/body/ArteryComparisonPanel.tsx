import { captions, lumenView, throat } from "../pulse/coronary";
import { bedParts } from "./arteriole";
import { branchPair, type PairPart, isBedPart, type ArteryExample } from "./arteryComparison";
import type { Frame } from "./model";
import { useEffect, useReducer, type MouseEvent } from "react";
import { Play, Pause, RotateCcw, X } from "lucide-react";
import { capillaryPosition, type PairClock } from "./arteryComparison";
export function ArteryComparisonPanel({
  frame,
  trial,
  part,
  muscle,
  lumenAt,
  look,
  clock,
  toggleCells,
  inspectWall,
  pick,
  choose,
}: {
  frame: Frame;
  trial: ArteryExample;
  part: PairPart | null;
  muscle: boolean;
  lumenAt?: number;
  look: (at: number | undefined) => void;
  clock?: PairClock;
  toggleCells: (active: boolean) => void;
  inspectWall: () => void;
  pick: (event: MouseEvent<HTMLButtonElement>) => void;
  choose: (key: PairPart) => void;
}) {
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const running = clock?.playing;
  useEffect(() => {
    if (!clock || !running) return;
    let frame = 0;
    const start = performance.now() - 6800 * clock.value;
    function tick(now: number) {
      if (!clock) return;
      if (clock.playing) clock.value = Math.min(1, Math.max(0, (now - start) / 6800));
      if (clock.value >= 1) clock.playing = false;
      if (clock.playing) frame = requestAnimationFrame(tick);
      redraw();
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [clock, running]);
  const pair = branchPair(frame, trial);
  const Icon = running ? Pause : clock?.value === 1 ? RotateCcw : Play;
  const same = pair.finding && Math.abs(pair.finding.supply - pair.open.supply) < 0.00001;
  const inside = lumenAt !== undefined;
  const hint = isBedPart(part)
    ? bedParts[part][1]
    : muscle
      ? "Watch cells cross between beating fibres. The ring shows how far a small artery widens in this model."
      : part
        ? captions[part][2]
        : pair.finding
          ? "Watch flow at rest and during effort."
          : "LDL gives context. Add the example scan to compare two openings.";
  return (
    <section
      className="branchPair"
      aria-label="Same effort in two coronary models"
      data-stage={muscle ? "muscle" : inside ? "lumen" : "artery"}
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
        const area = inside ? lumenView(lumenAt, model.radius).width ** 2 : throat(model).area;
        const name = key === "open" ? "Open reference" : pair.loss + "% narrower";
        const supply = Math.round(100 * model.met);
        return (
          <div className={"branchRow branch-" + key} key={key}>
            <div className="branchTitle">
              <b>{name}</b>
              <span>
                {clock
                  ? Math.round(100 * capillaryPosition(clock.value, model.supply, pair.open.supply)) +
                    "% across"
                  : muscle
                    ? model.capacity > model.supply
                      ? "Room to widen"
                      : "Fully widened"
                    : inside
                      ? "Area here " + Number((100 * area).toFixed(1)) + "%"
                      : Number((100 * area).toFixed(1)) + "% area left"}
              </span>
              <strong>{supply}% of need</strong>
            </div>
            <div className="branchWindows">
              <button
                aria-label={name + (muscle ? " heart muscle" : " along the artery")}
                data-branch-slot={key + (muscle ? "-bed-length" : "-length")}
                onClick={pick}
              >
                {inside && <i aria-hidden="true" className="lumenEye" />}
              </button>
              <button
                aria-label={
                  name + (muscle ? " small artery" : inside ? " from inside" : " across the artery")
                }
                data-branch-slot={key + (muscle ? "-bed-cross" : "-cross")}
                onClick={pick}
              />
            </div>
          </div>
        );
      })}
      <div className="branchTools">
        {inside ? (
          <div className="measurePassage" role="group" aria-label="Compare the same position">
            <button onClick={() => look(0)}>Inlet</button>
            <input
              type="range"
              aria-label="Move through both arteries"
              min={0}
              max={100}
              value={lumenAt}
              aria-valuetext={
                lumenAt === 60
                  ? "Narrowest point"
                  : lumenAt < 60
                    ? "Approaching the narrowing, " + lumenAt + "%"
                    : "Past the narrowing, " + lumenAt + "%"
              }
              onChange={(e) => look(Number(e.currentTarget.value))}
            />
            <button onClick={() => look(60)}>Tight spot</button>
            <button onClick={() => look(100)}>Outlet</button>
            <button aria-label="Return to cross sections" onClick={() => look(undefined)}>
              <X size={14} />
            </button>
          </div>
        ) : clock ? (
          <div className="measurePassage" role="group" aria-label="Compare cell passage">
            <button
              aria-label={running ? "Pause paired cells" : "Play paired cells"}
              onClick={() => {
                if (clock.value >= 1) clock.value = 0;
                clock.playing = !clock.playing;
                redraw();
              }}
            >
              <Icon size={14} />
            </button>
            <input
              type="range"
              aria-label="Same interval"
              aria-valuetext={Math.round(100 * clock.value) + "% of reference crossing"}
              min="0"
              max="100"
              value={Math.round(100 * clock.value)}
              onChange={(e) => {
                clock.playing = false;
                clock.value = Number(e.target.value) / 100;
                redraw();
              }}
            />
            <button aria-label="Finish tracing" onClick={() => toggleCells(false)}>
              <X size={14} />
            </button>
          </div>
        ) : (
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
        )}
        <p aria-live="polite">
          {!muscle &&
            pair.finding &&
            !inside &&
            (part === "cap" || part === "plaque" ? (
              <button className="traceCells" onClick={inspectWall}>
                Inside plaque
              </button>
            ) : (
              <button className="traceCells" onClick={() => look(18)}>
                Compare inside
              </button>
            ))}
          {inside && part && !isBedPart(part) ? (
            <>
              <strong>{captions[part][1]}</strong> · {hint}
            </>
          ) : inside ? (
            "Rings locate each view. Tap an enlarged cell or the lining."
          ) : clock && !part ? (
            same ? (
              "Over the same interval, both marked cells keep pace. Increase effort to compare."
            ) : (
              "The rings follow one cell per sample over the same interval. Shift to rest to see them keep pace."
            )
          ) : muscle && pair.finding && !part ? (
            <>
              <button className="traceCells" onClick={() => toggleCells(true)}>
                Trace cells
              </button>{" "}
              The ring shows small artery widening in the model.
            </>
          ) : (
            hint
          )}
        </p>
      </div>
    </section>
  );
}
