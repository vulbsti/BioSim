import { BeatSlider } from "./BeatSlider";
import { showBeatTrace } from "./beatTrace";
import type { PerspectiveCamera } from "three";
import type { HeartCycle } from "../simulation/heart";
import { pumpReading } from "./beat";
import { supplyMap, type BranchMark } from "./coronarySurface";
import { onHeart } from "./heartSurface";

export function CoronaryLabels({
  selected,
  choose,
  seek,
  close,
  moving,
  toggle,
  children,
  beatOnly,
}: {
  beatOnly?: boolean;
  children?: import("react").ReactNode;
  selected: string;
  choose: (id: string) => void;
  seek: (phase: number) => void;
  close: boolean;
  moving: boolean;
  toggle: () => void;
}) {
  const volume = beatOnly && !selected;
  return (
    <div
      key={volume ? "volume" : "stage"}
      className="archMarks supplyMarks"
      role="group"
      aria-label={beatOnly ? "Heartbeat at the surface" : "Heart muscle supply"}
    >
      {!close &&
        !beatOnly &&
        supplyMap.map(({ id, name }) => (
          <div key={id} hidden data-branch={id}>
            <svg aria-hidden="true">
              <path />
              <circle r="2.5" />
            </svg>
            <button
              type="button"
              aria-label={"Locate " + name.toLowerCase()}
              aria-pressed={selected === "surface~" + id}
              onClick={() => choose(selected === "surface~" + id ? "surface~coronary" : "surface~" + id)}
            >
              {name}
            </button>
          </div>
        ))}
      <div className="supplyDial" data-beat-mode={volume ? "chambers" : undefined}>
        <button type="button" onClick={toggle} title="Slow motion · four seconds per beat">
          {moving ? "Pause beat" : "Play beat"}
          {volume && (
            <small className="supplyTempo" aria-hidden="true">
              4 s replay
            </small>
          )}
        </button>
        {volume && <output />}
        {volume ? (
          <label className="supplyVolume">
            Left ventricle
            <BeatSlider seek={seek} />
          </label>
        ) : (
          <input
            type="range"
            aria-label="Scrub one heartbeat"
            min="0"
            max="1000"
            onChange={(e) => seek(Number(e.target.value) / 1000)}
          />
        )}
        {volume ? <b>— mL</b> : <output />}
        {beatOnly && <span className="beatSpeed">{volume ? "4 s replay" : "4 s/beat"}</span>}
      </div>
      {children}
    </div>
  );
}

// Start every leader on the moving surface, even after a rotation.
// The rest of the heart is translucent, so the far vessel is selectable too.
export function alignSupply(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  marks: BranchMark[],
  beat: number,
  c: HeartCycle,
  t: number,
) {
  const box = board.querySelector<HTMLElement>(".supplyMarks");
  if (!box) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  box.style.left = canvas.offsetLeft + "px";
  box.style.top = canvas.offsetTop + "px";
  box.style.width = w + "px";
  box.style.height = h + "px";
  const slider = box.querySelector("input")!,
    reading = pumpReading(c, t),
    stage = reading.state;
  slider.value = String(Math.round(t * 1000));
  if (box.dataset.stage !== stage) {
    box.querySelector("output")!.textContent = stage;
    if (!box.querySelector(".beatTrace")) slider.setAttribute("aria-valuetext", stage);
    box.dataset.stage = stage;
  }
  const dial = box.querySelector<HTMLElement>(".supplyDial[data-beat-mode]");
  if (dial) {
    showBeatTrace(dial, c, t, "lv");
    const value = Math.round(reading.value) + " mL";
    const held = dial.querySelector("b");
    if (held && held.textContent !== value) held.textContent = value;
    slider.setAttribute(
      "aria-valuetext",
      "Left ventricle · " + stage + " · " + value + " · " + reading.detail,
    );
  }
  box.dataset.branches = String(marks.length);
  for (const { id, point } of marks) {
    const el = box.querySelector<HTMLElement>('[data-branch="' + id + '"]');
    if (!el) continue;
    const p = onHeart(point.clone(), beat).project(camera);
    const x = ((p.x + 1) * w) / 2,
      y = ((1 - p.y) * h) / 2;
    el.hidden = p.z > 1 || p.z < 0 || y < 35 || y > h - 6 || x < 6 || x > w - 6;
    if (el.hidden) continue;
    const button = el.querySelector("button")!;
    const right = id === "circumflex" || id === "left-main";
    const inset = Math.max(2, w * 0.5 - 252);
    const left = right ? w - inset - button.offsetWidth : inset;
    const sy = h * (id === "left-main" ? 0.27 : id === "right-coronary" ? 0.36 : id === "lad" ? 0.72 : 0.65);
    button.style.left = left + "px";
    button.style.top = sy - button.offsetHeight / 2 + "px";
    const sx = left + (right ? 0 : button.offsetWidth);
    el.querySelector("path")!.setAttribute("d", "M" + sx + " " + sy + " L" + x + " " + y);
    const dot = el.querySelector("circle")!;
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
  }
}
