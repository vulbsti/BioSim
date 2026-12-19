import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { eveningAt, readTime, type Evening } from "../simulation/evening";
import { HistoryLine } from "./ThyroidTrace";

const signals = [
  ["light", "Eye light", "Light", "#83daf6"],
  ["relay", "Nerve", "Nerve", "#f7ad59"],
  ["release", "Release", "Release", "#feda8c"],
  ["blood", "In blood", "Blood", "#c4afff"],
] as const;
function paths(mode: Evening) {
  return signals.map(([key]) =>
    Array.from(
      { length: 225 },
      (_, i) => (i ? "L" : "M") + i + " " + (32 - 29 * eveningAt(i / 224, mode)[key]).toFixed(2),
    ).join(" "),
  );
}
const curves = { dim: paths("dim"), room: paths("room") };
type Props = { clock: SceneClock; mode: Evening };
export function EveningTrace({ clock, mode }: Props) {
  useSyncExternalStore(clock.watch, clock.tick);
  const v = eveningAt(clock.current, mode);
  return (
    <section className="thyroidTrace calciumTrace eveningTrace" aria-label="Light and melatonin">
      <div>
        <small>Relative signals · 0 to 1</small>
        <small>{readTime(clock.current)}</small>
      </div>
      {signals.map(([key, label, , color], i) => (
        <HistoryLine
          key={key}
          label={label}
          color={color}
          curve={curves[mode][i]}
          low={0}
          high={1}
          start={eveningAt(0, mode)[key]}
          amount={v[key]}
          unit=""
          at={clock.current}
        />
      ))}
    </section>
  );
}
export function EveningNow({ time, mode }: { time: number; mode: Evening }) {
  const v = eveningAt(time, mode);
  return (
    <div className="thyroidNow calciumNow" role="group" aria-label="Light and melatonin">
      {signals.map(([key, , short, color]) => (
        <span key={key} style={{ color }}>
          {short} <b>{v[key].toFixed(2)}</b>
        </span>
      ))}
    </div>
  );
}

export function NightSites({
  clock,
  mode,
  target,
  choose,
}: Props & { target: string; choose: (id: string) => void }) {
  useSyncExternalStore(clock.watch, clock.tick);
  const v = eveningAt(clock.current, mode);
  return (
    <>
      {(
        [
          ["retina", "Retina", "Light", v.light, "#83daf6"],
          ["neck", "Neck relay", "Nerve", v.relay, "#facb79"],
          ["gland", "Pineal", "Release", v.release, "#fec089"],
        ] as const
      ).map(([id, label, sig, n, color]) => (
        <button
          key={id}
          className="axisSource"
          data-site={id}
          style={{ color }}
          aria-label={"Inspect " + label.toLowerCase()}
          aria-pressed={target === id}
          onClick={() => choose(id)}
          hidden
        >
          <i />
          <span>{label}</span>
          <b>
            {sig} {n.toFixed(2)}
          </b>
        </button>
      ))}
    </>
  );
}
