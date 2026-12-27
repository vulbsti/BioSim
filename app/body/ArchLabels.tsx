import type { Object3D, PerspectiveCamera } from "three";
import { ports, station, atRadius } from "./archPath";
import { mouths, sinusPoint } from "./coronaryPaths";
import { outflowAt } from "./arterialCycle";
import type { HeartCycle } from "../simulation/heart";

const openings = ports.map(({ id, s }, i) => ({
  id,
  a: station(s),
  short: ["Trunk", "Carotid", "Subclavian"][i],
}));
const branches = mouths.map(({ id }, i) => ({ id, short: i ? "Right coronary" : "Left coronary" }));
export function ArchLabels({
  selected,
  choose,
  roots,
}: {
  roots?: boolean;
  selected: string;
  choose: (id: string) => void;
}) {
  return (
    <div
      className="archMarks"
      aria-label={roots ? "Coronary openings" : "Branches of the aorta"}
      data-root={roots || undefined}
      role="group"
    >
      {(roots ? branches : openings).map(({ id, short }) => (
        <div key={id} data-port={id} hidden>
          <svg aria-hidden="true">
            <path />
            <circle r="2.6" />
          </svg>
          <button type="button" aria-pressed={selected === id} onClick={() => choose(id)}>
            {short}
          </button>
        </div>
      ))}
    </div>
  );
}
// Point through each real opening, following both rotation and the pulse.
// Leave the wall unobstructed once a mouth faces away or leaves the frame.
export function alignArch(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  model: Object3D,
  c: HeartCycle,
  phase: number,
) {
  const panel = board.querySelector<HTMLElement>(".archMarks");
  const transform = model.getObjectByName("aorta passage")?.matrixWorld;
  if (!panel || !transform) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  panel.style.left = canvas.offsetLeft + "px";
  panel.style.top = canvas.offsetTop + "px";
  panel.style.width = w + "px";
  panel.style.height = h + "px";
  const pulse = outflowAt(c, phase).stretch;
  if (panel.dataset.root) {
    for (const [i, p] of mouths.entries()) {
      const node = panel.querySelector<HTMLElement>('[data-port="' + p.id + '"]')!;
      const at = sinusPoint(p.angle, p.height, pulse).applyMatrix4(transform).project(camera);
      const x = (1 + at.x) * w * 0.5,
        y = (1 - at.y) * h * 0.5;
      node.hidden = at.z > 1 || at.z < 0 || x < 8 || x > w - 8 || y < 8 || y > h - 8;
      if (node.hidden) continue;
      const button = node.querySelector("button")!;
      const width = button.offsetWidth;
      const inset = Math.max(7, w * 0.5 - Math.min(231, w * 0.45));
      const left = i ? w - inset - width : inset;
      const anchor = i ? 0.47 * h - button.offsetHeight / 2 : 10;
      button.style.left = left + "px";
      button.style.top = anchor + "px";
      const cy = anchor + button.offsetHeight / 2;
      const right = left + width * (i ? 0.55 : 1);
      node.querySelector("path")!.setAttribute("d", "M " + right + " " + cy + " L " + x + " " + y);
      const dot = node.querySelector("circle")!;
      dot.setAttribute("cx", "" + x);
      dot.setAttribute("cy", "" + y);
    }
    return;
  }
  const top = board.classList.contains("immersed") && h >= 460 ? (w <= 1279 ? 92 : 66) : 7;
  let right = -5;
  for (const { id, a } of openings) {
    const node = panel.querySelector<HTMLElement>('[data-port="' + id + '"]')!;
    const mark = atRadius(a, Math.PI / 2, a.r + a.spread * pulse).applyMatrix4(transform);
    const facing = a.out
      .clone()
      .transformDirection(transform)
      .dot(mark.clone().sub(camera.position).normalize());
    const distance = mark.distanceTo(camera.position);
    mark.project(camera);
    const x = (1 + mark.x) * w * 0.5,
      y = (1 - mark.y) * h * 0.5;
    const button = node.querySelector("button")!;
    node.hidden =
      distance > 31 ||
      mark.z > 1 ||
      mark.z < 0 ||
      x < 14 ||
      x > w - 14 ||
      y < top + 43 ||
      y > h - 28 ||
      facing < 0.56;
    if (node.hidden) continue;
    const width = button.offsetWidth;
    const left = Math.min(w - width - 4, Math.max(4, x - width / 2));
    if (left < right + 5) {
      node.hidden = true;
      continue;
    }
    right = left + width;
    button.style.left = left + "px";
    const center = left + width * 0.5;
    button.style.top = top + "px";
    const dy = Math.max(top + 34, Math.min(h * 0.34, y - 10));
    node
      .querySelector("path")!
      .setAttribute("d", `M ${center} ${top + button.offsetHeight} L ${center} ${dy} ${x} ${y}`);
    const dot = node.querySelector("circle")!;
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
  }
}
