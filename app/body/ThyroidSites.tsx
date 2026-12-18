import { useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { thyroidAt, type ThyroidCase } from "../simulation/thyroid";

export function ThyroidSites({
  clock,
  mode,
  target,
  choose,
}: {
  clock: SceneClock;
  mode: ThyroidCase;
  target: string;
  choose: (key: string) => void;
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  const v = thyroidAt(clock.current, mode);
  return (
    <>
      {(
        [
          ["signal", "Pituitary", "TSH", v.tsh],
          ["artery", "Blood", "Free T4", v.hormone],
          ["thyroid", "Thyroid", "Release", v.output],
        ] as const
      ).map(([key, name, signal, amount]) => (
        <button
          className="axisSource"
          data-site={key}
          aria-label={"Inspect " + name.toLowerCase()}
          aria-pressed={target === key}
          onClick={() => choose(key)}
          key={key}
          hidden
        >
          <i />
          <span>{name}</span>
          <b>
            {signal} {amount.toFixed(2)}×
          </b>
        </button>
      ))}
    </>
  );
}
