import * as T from "three";
import { flowVolume, regionsOfFlow, shareOfOutput, type FlowRegion } from "./flow";
import type { Frame } from "./model";

// Six systemic shares and a separate return through the lungs. Each line meets
// a representative point on an organ, never an individual measured artery.
const destinations = [
  ["brain", "Brain", 1, 10, 2, 1626, -20],
  ["lungs", "Lungs", -1, 15, -78, 1318, 10],
  ["heart", "Heart muscle", 1, 27, 27, 1311, 33],
  ["liver", "Liver artery", -1, 33, -71, 1180, 24],
  ["gut", "Gut", 1, 44, 33, 1008, 43],
  ["kidneys", "Kidneys", -1, 51, -64, 1111, -28],
  ["peripheral", "Muscle +", 1, 66, 75, 649, 25],
] as const;
export function FlowMap({
  selected,
  choose,
  frame,
  reference,
  other,
}: {
  selected: FlowRegion;
  choose: (k: FlowRegion) => void;
  frame: Frame;
  reference: Frame;
  other: string;
}) {
  return (
    <div className="supplyPins" role="group" aria-label="Where blood goes">
      {destinations.map(([key, title, side]) => {
        const rate = (f: Frame) => flowVolume(f, key).toFixed(2);
        const percent = (f: Frame) => 100 * shareOfOutput(f, key);
        const now = percent(frame),
          before = percent(reference),
          full = key === "lungs";
        const focus = key === selected;
        const description = (t: Frame) =>
          rate(t) + " L/min · " + (full ? "full circuit" : percent(t).toFixed(1) + "%");
        return (
          <button
            key={key}
            data-supply={key}
            hidden
            className={
              "supplyPin " + (side > 0 ? "right" : "left") + (selected !== "all" && !focus ? " faint" : "")
            }
            aria-label={"Trace " + regionsOfFlow[key]}
            aria-description={description(frame) + ". " + other + " · " + description(reference)}
            aria-pressed={focus}
            title={title + " · " + description(frame) + "\n" + other + " · " + description(reference)}
            onClick={() => choose(focus ? "all" : key)}
          >
            <i aria-hidden="true" />
            <span>{title}</span>
            <small>
              <span>
                {rate(frame)} <sub>L/min</sub>
              </span>
              <em>{full ? "all" : Math.round(now) + "%"}</em>
            </small>
            {full ? (
              <b className="lungLoop">Whole loop</b>
            ) : (
              <b className="flowRuler">
                <span style={{ width: now + "%" }} />
                <u style={{ left: before + "%" }} />
              </b>
            )}
          </button>
        );
      })}
    </div>
  );
}
export function projectFlow(board: HTMLElement, canvas: HTMLCanvasElement, camera: T.Camera) {
  const layer = board.querySelector<HTMLElement>(".supplyPins");
  if (!layer) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const p = new T.Vector3();
  const pins = layer.querySelectorAll<HTMLButtonElement>("[data-supply]");
  for (let j = 0; j < pins.length; j++) {
    const button = pins[j],
      row = destinations[j];
    if (!row) continue;
    const [, , side, lineY, x, y, z] = row;
    p.set(x, y, z).project(camera);
    button.hidden = h < 180 || Math.abs(p.z) > 1 || Math.abs(p.y) > 1 || Math.abs(p.x) > 0.6;
    if (button.hidden) continue;
    const ax = canvas.offsetLeft + ((p.x + 1) * w) / 2,
      ay = canvas.offsetTop + ((1 - p.y) * h) / 2;
    const tx =
      canvas.offsetLeft + w / 2 + side * Math.max(38, Math.min(w / 2 - (w <= 475 ? 85 : 107), h * 0.256));
    const ty = canvas.offsetTop + ((h < 330 ? [11, 18, 35, 42, 59, 67, 83][j] : lineY) * h) / 100;
    button.style.left = tx + "px";
    button.style.top = ty + "px";
    const link = button.firstElementChild as HTMLElement;
    link.style.width = Math.hypot(ax - tx, ay - ty) + "px";
    link.style.transform = "rotate(" + Math.atan2(ay - ty, ax - tx) + "rad)";
  }
}
