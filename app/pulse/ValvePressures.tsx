import { useEffect, useRef } from "react";
import type { HeartCycle, Valve } from "../simulation/heart";
import type { Clock } from "./Scene";
import { across } from "./valveTiming";
export function ValvePressures({ cycle, clock, valve }: { cycle: HeartCycle; clock: Clock; valve: Valve }) {
  const ref = useRef<HTMLDivElement>(null);
  const [up, down, a, b] = across[valve];
  useEffect(() => {
    const box = ref.current!;
    const readings = box.querySelectorAll("b");
    let id = 0,
      last = -1;
    function draw() {
      const i = Math.floor(clock.phase * cycle.samples) % cycle.samples;
      if (i !== last) {
        last = i;
        const open = !!cycle.open[valve][i];
        readings[0].textContent = cycle.pressure[up][i].toFixed(1);
        readings[1].textContent = open ? "Open" : "Closed";
        readings[2].textContent = cycle.pressure[down][i].toFixed(1);
        box.dataset.open = String(open);
      }
      id = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(id);
  }, [clock, cycle, valve, up, down]);
  return (
    <div className="gatePressure" ref={ref}>
      <div>
        {a}
        <b />
      </div>
      <div>
        mmHg
        <b />
      </div>
      <div>
        {b}
        <b />
      </div>
    </div>
  );
}
