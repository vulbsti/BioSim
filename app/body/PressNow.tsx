import { movingBursts, sustainedBursts } from "./press";
export function PressNow({ time }: { time: number }) {
  return (
    <div className="fingerOutput" aria-label="Illustrated sensory impulses">
      {(
        [
          ["Meissner", movingBursts, "#ffca4b"],
          ["Merkel", sustainedBursts, "#5cebdd"],
        ] as const
      ).map(([name, events, tint]) => (
        <div key={name} style={{ color: tint }}>
          {name}
          <span>
            {events.map((t) => (
              <i key={t} style={{ left: t * 100 + "%", opacity: time < t ? 0.31 : 1 }} />
            ))}
            <b style={{ left: time * 100 + "%" }} />
          </span>
        </div>
      ))}
    </div>
  );
}
