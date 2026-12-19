import type { Object3D, PerspectiveCamera } from "three";
import { ports, station, atRadius } from "./archPath";
import { outflowAt } from "./arterialCycle";
import type { HeartCycle } from "../simulation/heart";

const openings = ports.map(({ id, s }, i) => ({
  id,
  a: station(s),
  short: ["Trunk", "Carotid", "Subclavian"][i],
}));
export function ArchLabels({ selected, choose }: { selected: string; choose: (id: string) => void }) {
  return (
    <div className="archMarks" aria-label="Branches of the aorta" role="group">
      {openings.map(({ id, short }) => (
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
      y < 57 ||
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
    const dy = Math.max(40, Math.min(h * 0.25, y - 10));
    node.querySelector("path")!.setAttribute("d", `M ${center} 34 L ${center} ${dy} ${x} ${y}`);
    const dot = node.querySelector("circle")!;
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
  }
}
