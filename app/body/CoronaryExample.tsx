import { reach, localLoss } from "./coronaryProfile";
import { coronaryAddress, type Study } from "./depth";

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
  const toggle = () => change(coronaryAddress(d, !!d.lumen, !narrow));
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
