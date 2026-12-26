import type { PerspectiveCamera } from "three";
import { Vector3 } from "three";
import { CHAMBERS, atPhase, type Chamber, type HeartCycle } from "../simulation/heart";
import { chamberCenters, cutAt, fourChamberNormal } from "../pulse/section";
import { stroke } from "../pulse/model";
import { pumpSteps } from "./beat";

export function ChamberLabels({ selected, choose }: { selected: string; choose: (id: Chamber) => void }) {
  return (
    <div className="chamberLabels" aria-label="Blood in the chambers" role="group" hidden>
      {CHAMBERS.map((id) => (
        <div key={id} data-room={id}>
          <svg aria-hidden="true">
            <path />
            <circle r="2.6" />
          </svg>
          <button aria-pressed={selected === id} onClick={() => choose(id)}>
            <span>{pumpSteps[id].name}</span>
            <strong />
            <i aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

// Use the centre of each cast near the plane through the four rooms.
// Restrict callouts to views where all four are still exposed, in frame
// and on the expected sides. Orbit and zoom remain unrestricted.
// The surface slider cuts through the same casts from a more oblique
// angle. Limit callouts to the neighbourhood of the anterior camera
// where all four openings remain visible.
const anterior = new Vector3(0.51, 0.14, 0.87).normalize();
const anchor = new Vector3(),
  eye = new Vector3();
export function alignChambers(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  cycle: HeartCycle,
  t: number,
  opening: number,
  offset?: Vector3,
) {
  const panel = board.querySelector<HTMLElement>(".chamberLabels");
  if (!panel) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const face = -camera.getWorldDirection(eye).dot(fourChamberNormal);
  anchor.set(0, -12, 0);
  if (offset) anchor.add(offset);
  const size = camera.position.distanceTo(anchor) * 2 * Math.tan((camera.fov * Math.PI) / 360);
  const reference = (h * 161) / size;
  const margin = Math.max(0.5 * w - 0.373 * reference, Math.min(84, 0.5 * w - 0.318 * reference));
  // A portrait screen has room for the labels above and below the cast.
  const corners = margin < 85 && h >= 238 && reference <= w * 1.11 && (size * w) / h < 194;
  const edge = corners ? Math.min(w * 0.32, 121) : margin;
  const inset = corners ? w * 0.13 : edge + 6;
  const fromSurface = offset && face < 0.92 && face > 0.49 && opening >= 82 && -eye.dot(anterior) > 0.958;
  if (
    opening < 74 ||
    (!fromSurface && face < 0.92) ||
    h < 135 ||
    edge < 65 ||
    size < 142 ||
    (size > 232 && !corners)
  ) {
    panel.hidden = true;
    return;
  }
  const height = cutAt(100 - opening),
    lift = (1 - stroke(cycle, t)) / 0.61;
  const full = Math.max(...Object.values(cycle.summary.endDiastolic));
  const labelWidth = Math.min(139, edge - 7);
  const positions = CHAMBERS.map((id) => {
    const left = id.startsWith("l"),
      vent = id.endsWith("v");
    anchor.copy(chamberCenters[id]);
    anchor.y += (vent ? 8 : 4) * lift;
    anchor.addScaledVector(fourChamberNormal, height - anchor.dot(fourChamberNormal));
    if (offset) anchor.add(offset);
    anchor.project(camera);
    const x = (1 + anchor.x) * w * 0.5,
      y = (1 - anchor.y) * h * 0.5;
    return { id, x, y, left, vent };
  });
  if (
    positions.some(
      ({ x, y, left, vent }) =>
        x < inset ||
        x > w - inset ||
        y < 10 ||
        y > h - 10 ||
        (left ? x < w * 0.5 : x > w * 0.5) ||
        (vent ? y < h * 0.48 : y > h * (fromSurface ? 0.58 : 0.53)),
    )
  ) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  panel.style.left = canvas.offsetLeft + "px";
  panel.style.top = canvas.offsetTop + "px";
  panel.style.width = w + "px";
  panel.style.height = h + "px";
  panel.dataset.small = String(labelWidth < 112);
  for (const { id, x, y, left, vent } of positions) {
    const node = panel.querySelector<HTMLElement>('[data-room="' + id + '"]')!;
    const button = node.querySelector("button")!;
    const startY =
        (corners ? (vent ? 0.895 : 0.16) : fromSurface ? (vent ? 0.795 : 0.36) : vent ? 0.755 : 0.266) * h,
      startX = left ? w - edge : edge;
    button.style.width = labelWidth + "px";
    button.style.left = (left ? startX : startX - labelWidth) + "px";
    button.style.top = startY + "px";
    const amount = atPhase(cycle.volume[id], t);
    const text = Math.round(amount) + " mL";
    const strong = node.querySelector("strong")!;
    if (strong.textContent !== text) strong.textContent = text;
    button.style.setProperty("--fill", String(amount / full));
    const line = node.querySelector("path")!,
      dot = node.querySelector("circle")!;
    const direction = left ? -1 : 1;
    const knee = startX + (x - startX) * 0.48;
    line.setAttribute("d", `M ${startX + direction * 3} ${startY} L ${knee} ${startY} ${x} ${y}`);
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
  }
}
