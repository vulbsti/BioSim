import { reach, localLoss } from "./coronaryProfile";
import { variant, type Study } from "./depth";

export function CoronaryExample({
  d,
  output,
  change,
}: {
  d: Study;
  output: number;
  change: (s: string) => void;
}) {
  const narrow = !!d.coronaryExample;
  const rate = reach(output, narrow);
  const toggle = () =>
    change(
      variant(d, narrow ? "" : "narrow", narrow && ["cap", "plaque"].includes(d.target) ? "" : d.target),
    );
  return (
    <div className="branchExample" role="group" aria-label="Local narrowing example">
      <button aria-pressed={narrow} onClick={toggle}>
        <span>What if</span> {localLoss}% narrower
      </button>
      <div>
        <b>{Math.round(100 * rate.radius ** 2)}%</b> area left
      </div>
      <div>
        <b>{Math.round(100 * rate.met)}%</b> of need
      </div>
    </div>
  );
}
