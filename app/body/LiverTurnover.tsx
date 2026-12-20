import type { Frame } from "./model";
import { mg } from "./hepaticFuel";

export function LiverTurnover({
  frame,
  frames,
  selection,
  inspect,
  seek,
}: {
  frame: Frame;
  frames: Frame[];
  selection: string;
  inspect: (id: string) => void;
  seek: (i: number) => void;
}) {
  const f = frame.liverFuel;
  const scale = Math.max(f?.made ?? 0, f?.split ?? 0, 1e-7);
  // Find a clearly visible example in this run. Smaller meals and exercise
  // need not exhibit both states, and their timing can change.
  let both = -1,
    gain = -1,
    opposed = 0.0001,
    rising = 0.0001;
  frames.forEach((x, i) => {
    const fuel = x.liverFuel;
    if (!fuel || x.liverChange <= 0) return;
    const opposite = Math.min(fuel.made, -fuel.net);
    if (opposite > opposed) {
      opposed = opposite;
      both = i;
    }
    if (fuel.net > rising) {
      rising = fuel.net;
      gain = i;
    }
  });
  const losing = !!f && f.made > 0 && f.net < 0;
  const jump = losing ? gain : both;
  const key = (id: string, label: string, n?: number) => (
    <button
      type="button"
      aria-label={"Inspect " + label.toLowerCase()}
      aria-pressed={selection === id}
      className={id}
      onClick={() => inspect(id)}
    >
      <span>{label} ↗</span>
      <b>{n === undefined ? "—" : mg(n)}</b>
      <i aria-hidden="true">
        <i style={{ width: (100 * (n ?? 0)) / scale + "%" }} />
      </i>
    </button>
  );
  return (
    <section className="liverTurnover" aria-label="Liver glycogen turnover">
      <strong>
        {f ? "Glycogen · last " + Number(f.seconds.toFixed(1)) + " s" : "Glycogen · start of run"}
      </strong>
      <div>
        {key("making", "Stored", f?.made)}
        {key("breaking", "Broken down", f?.split)}
      </div>
      <div className="netFuel">
        <span>
          {f
            ? Math.abs(f.net) < 0.00005
              ? "No net change"
              : mg(Math.abs(f.net)) + (f.net > 0 ? " gained" : " lost")
            : "Move the clock ahead"}
        </span>
        {jump >= 0 && (
          <button
            type="button"
            onClick={() => {
              if (selection === "making" || selection === "breaking") inspect(selection);
              seek(jump);
            }}
          >
            {losing ? "See a net gain" : "See both at once"} →
          </button>
        )}
      </div>
    </section>
  );
}
