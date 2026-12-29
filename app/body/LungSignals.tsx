import { exampleBelt, type BeltSample, type beltAt } from "../simulation/regionalBreath";

type Side = keyof BeltSample;

export function signalView(view: string) {
  switch (view) {
    case "activity~breath-total":
      return { sample: undefined, side: undefined };
    case "activity~belt":
      return { sample: exampleBelt, side: undefined };
    case "activity~belt-right":
      return { sample: exampleBelt, side: "right" as const };
    case "activity~belt-left":
      return { sample: exampleBelt, side: "left" as const };
  }
}
export function sideView(side: Side, selected?: Side) {
  return "activity~belt" + (side === selected ? "" : "-" + side);
}

export function signalNote(view: string) {
  const reading = signalView(view);
  if (!reading) return;
  if (!reading.sample)
    return "The volume in mL covers both lungs. It can’t tell you which side fills first. Add the two readings to see the difference.";
  const lead =
    reading.side === "left"
      ? "The left trace peaks later in this breath. "
      : reading.side === "right"
        ? "The right trace peaks earlier in this breath. "
        : "Tap either lung. Brightness follows each side’s signal relative to its own peak. ";
  return (
    lead +
    "A fictional chest belt (EIT) samples one level. It can show a timing difference, but can’t identify its cause or measure a branch’s width."
  );
}

function tracePoints(trace: readonly number[]) {
  return trace.map((height, i) => [(i * 100) / (trace.length - 1), 27 - 24 * height].join(",")).join(" ");
}

type SignalView = NonNullable<ReturnType<typeof signalView>>;
export function LungSignals({
  reading,
  choose,
  hold,
}: {
  reading: SignalView;
  choose: (view: string) => void;
  hold: (phase: number) => void;
}) {
  const { sample, side } = reading;
  function traceAt(e: React.PointerEvent<SVGSVGElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    const phase = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
    hold(Math.round(phase * 100) / 100);
  }
  const label = (key: Side, title: string) => (
    <button
      type="button"
      className={key}
      aria-label={title + " lung signal"}
      aria-pressed={side === key}
      onClick={() => choose(sideView(key, side))}
    >
      {title}
      <span data-signal={key} />
    </button>
  );
  return (
    <div className="lungSignals" role="group" aria-label="Compare lung timing">
      {sample ? (
        <div className="traces">
          {label("right", "Right")}
          <div>
            <span>Chest belt · % of own peak</span>
            <svg
              viewBox="0 0 100 30"
              preserveAspectRatio="none"
              aria-label="Right peaks first, then left"
              role="img"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                traceAt(e);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) traceAt(e);
              }}
            >
              <polyline className="right" points={tracePoints(sample.right)} />
              <polyline className="left" points={tracePoints(sample.left)} />
              <line y1="0" y2="30" />
            </svg>
          </div>
          {label("left", "Left")}
        </div>
      ) : (
        <p>Both lungs combined · No side readings</p>
      )}
      <div className="beltActions">
        <button type="button" onClick={() => choose("activity")}>
          ‹ Airways
        </button>
        {sample && (
          <button type="button" onClick={() => hold(0.42)}>
            Catch the lag
          </button>
        )}
        <button type="button" onClick={() => choose(sample ? "activity~breath-total" : "activity~belt")}>
          {sample ? "Whole only" : "Add belt"}
        </button>
      </div>
    </div>
  );
}

export function showSignals(
  control: HTMLDivElement | null,
  values: ReturnType<typeof beltAt>,
  phase: number,
) {
  if (!control || !values) return;
  const cursor = control.querySelector("line");
  if (!cursor) return;
  cursor.setAttribute("transform", "translate(" + phase * 100 + " 0)");
  for (const key of ["right", "left"] as const) {
    const entry = control.querySelector('[data-signal="' + key + '"]')!;
    const { trend, height } = values[key];
    const label = (trend > 0 ? "↗ " : trend < 0 ? "↘ " : "– ") + Math.round(height * 100) + "%";
    if (entry.textContent !== label) entry.textContent = label;
  }
}
