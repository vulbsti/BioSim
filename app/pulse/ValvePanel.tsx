import { useEffect, useRef } from "react";
import { type Chamber, type HeartCycle, atPhase } from "../simulation/heart";
import { valveFor } from "./chambers";
import type { Clock } from "./Scene";
import { rooms } from "./model";

import { midpoint } from "./valveTiming";
export function ValvePanel({
  cycle,
  room,
  clock,
  seek,
}: {
  cycle: HeartCycle;
  room: Chamber;
  clock: Clock;
  seek: (n: number) => void;
}) {
  const [inlet, outlet] = valveFor(room),
    ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const nodes = ref.current!.querySelectorAll("output");
    let id = 0;
    function draw() {
      const i = Math.floor(clock.phase * cycle.samples) % cycle.samples;
      [inlet, outlet].forEach((k, j) => {
        const text = cycle.open[k][i] ? "Open" : "Closed";
        if (nodes[j].textContent !== text) {
          nodes[j].textContent = text;
          nodes[j].dataset.open = String(!!cycle.open[k][i]);
        }
      });
      const value = Math.round(atPhase(cycle.volume[room], clock.phase));
      nodes[2].textContent = value + " mL";
      id = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(id);
  }, [room, inlet, outlet, cycle, clock]);
  return (
    <div className="valves" ref={ref}>
      <h3>{room[0] === "l" ? "Left" : "Right"} side · valve states</h3>
      {([inlet, outlet] as const).map((k, i) => (
        <button key={k} disabled={midpoint(cycle, k) === null} onClick={() => seek(midpoint(cycle, k)!)}>
          <span>
            {k} valve<small>{i ? "Inspect ejection" : "Inspect filling"} ›</small>
          </span>
          <output />
        </button>
      ))}
      <div className="heading">
        <h3>{rooms[room].label}</h3>
        <output />
      </div>
      <p>Choose a valve to pause while it’s open. The arrows show the direction of flow.</p>
    </div>
  );
}
