import type { Valve } from "../simulation/heart";
import { across } from "./valveTiming";

import { valveParts } from "./valveParts";
const lining = "Lining",
  support = "Cords",
  muscle = "Muscle";
export function ValveDetails({
  valve,
  part,
  select,
}: {
  valve: Valve;
  part: number;
  select: (id: number) => void;
}) {
  const inlet = valve === "mitral" || valve === "tricuspid";
  const [, , from, to] = across[valve];
  const pump = inlet ? to : from;
  const names: string[] = valveParts[valve].map(([, label]) => label);
  const label = names[part - 1];
  const where = valve === "mitral" || valve === "aortic" ? "left" : "right";
  const name = valve[0].toUpperCase() + valve.slice(1) + " valve";
  const statement = () => {
    if (part === 4)
      return "The cords link the leaflets to muscle. They keep the edges from turning back into the atrium during contraction.";
    if (part === 5)
      return inlet
        ? "The leaflets hinge at this rim where the atrium meets the ventricle. Watch their inner edges swing away from it."
        : "Each pocket attaches to the root of the artery. Its free edge swings inward when the valve closes.";
    if (part === 6)
      return (
        "The " +
        where +
        " ventricle is behind the opening. Its ridges draw together during ejection, then spread as blood returns."
      );
    if (label && inlet)
      return (
        "The " +
        label.toLowerCase() +
        " leaflet swings toward the " +
        where +
        " ventricle during filling. Its edge meets " +
        (valve === "mitral" ? "its partner" : "the other two") +
        " as pressure reverses."
      );
    if (label)
      return (
        "The " +
        label.toLowerCase() +
        " cusp folds back as blood leaves the " +
        where +
        " ventricle. The three pockets meet to prevent return."
      );
    return inlet
      ? "Look from the " +
          from.toLowerCase() +
          " into the " +
          pump.toLowerCase() +
          ". Tap a leaflet or a cord, then scrub the beat."
      : "Look back from the " +
          to.toLowerCase() +
          " into the " +
          pump.toLowerCase() +
          ". Tap a cusp, then scrub the beat.";
  };
  if (valve === "mitral") names.push("");
  names.push(inlet ? support : "", lining, muscle);
  return (
    <div className="valveIntro">
      <h1>{name}</h1>
      <p aria-live="polite">{statement()}</p>
      <div className="heartParts leafPicks" role="group" aria-label={"Parts of the " + valve + " valve"}>
        {names.map(
          (label, n) =>
            label && (
              <button key={n} onClick={() => select(n + 1)} aria-pressed={part === n + 1}>
                {label}
              </button>
            ),
        )}
      </div>
    </div>
  );
}
