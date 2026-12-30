import { Vector3, type Object3D, type PerspectiveCamera } from "three";

const labels = { coarse: "Large piece", flake: "Small flake" } as const;
type Part = keyof typeof labels;

export function OutletPair({
  target,
  choose,
  following,
}: {
  target: string;
  choose: (id: Part) => void;
  following: boolean;
}) {
  return (
    <div className="outletPair" role="group" aria-label="Food at the outlet">
      {(["coarse", "flake"] as const).map((id) =>
        following && id === "coarse" ? null : (
          <div key={id} data-piece={id} hidden>
            <svg aria-hidden>
              <path />
              <circle />
            </svg>
            <button
              type="button"
              data-loupe={"passing-" + id}
              onClick={() => choose(id)}
              aria-label={id === "coarse" ? "Inspect large piece" : "Inspect small flake"}
              aria-pressed={target === id}
            >
              <span>{labels[id]}</span>
              <small />
            </button>
          </div>
        ),
      )}
    </div>
  );
}

// Project the two food meshes after the wall and the portion have
// moved. Keep the controls still while the end of each line follows
// its piece. The close view uses the same camera direction and scene.
const point = new Vector3(),
  axis = new Vector3();
export function alignOutletPair(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  group: Object3D,
  opening: number,
) {
  const panel = board.querySelector<HTMLElement>(".outletPair");
  if (!panel) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  camera.getWorldDirection(axis).negate();
  const hide = w < 218 || h < 149 || axis.z < 0.72 || opening < 66;
  panel.hidden = hide;
  if (hide) return;
  panel.style.left = canvas.offsetLeft + "px";
  panel.style.top = canvas.offsetTop + "px";
  panel.style.width = w + "px";
  panel.style.height = h + "px";
  const compact = h < 268 || w < 306;
  const long = w > h * 1.26;
  panel.dataset.short = String(compact);
  let lens;
  for (const item of panel.querySelectorAll<HTMLElement>("[data-piece]")) {
    const id = item.dataset.piece as Part;
    const part = group.getObjectByName(id);
    item.hidden = true;
    if (!part?.visible || !part.userData.passage) continue;
    const center = part.getWorldPosition(point);
    const dist = camera.position.distanceTo(center);
    const scale = part.scale.x;
    const radius = Math.max(7, (scale * h * 0.48) / (dist * Math.tan((camera.fov * Math.PI) / 360)) + 3);
    const ndc = point.clone().project(camera);
    if (Math.abs(ndc.x) > 0.99 || Math.abs(ndc.y) > 0.93 || Math.abs(ndc.z) > 1) continue;
    const x = (1 + ndc.x) * w * 0.5,
      y = (1 - ndc.y) * h * 0.5;
    const button = item.querySelector("button")!;
    const held = button.getAttribute("aria-pressed") === "true";
    const coarse = id === "coarse";
    const side = held && !compact ? Math.floor(Math.min(159, h * (long ? 0.247 : 0.218), w * 0.32)) : 0;
    const show = side >= 70;
    const width = show ? side : compact ? 82 : 106;
    const pad = Math.max(8, Math.min(23, (w - width) * 0.05));
    const left = coarse ? w - width - pad : pad;
    const mid = left + 0.5 * width;
    const height = show ? side : compact ? 35 : 45;
    const cy = coarse ? height * 0.5 + (show ? 18 : 7) : h - height * 0.5 - (show ? 19 : 7);
    const gap = Math.hypot(mid - x, cy - y);
    if (gap < height * 0.39 + radius) continue;
    item.hidden = false;
    item.toggleAttribute("data-window", show);
    button.style.left = left + "px";
    button.style.top = cy - height * 0.5 + "px";
    button.style.width = width + "px";
    button.style.height = height + "px";
    const state = item.querySelector("small")!;
    const name = part.userData.passage as string;
    if (state.textContent !== name) {
      state.textContent = name;
      button.setAttribute("aria-description", name);
    }
    const path = item.querySelector("path")!,
      dot = item.querySelector("circle")!;
    const start = show
      ? width * 0.5
      : Math.min(
          (width * 0.5) / Math.max(0.02, Math.abs(x - mid) / gap),
          (height * 0.5) / Math.max(0.02, Math.abs(y - cy) / gap),
        );
    const at = (d: number) => [mid + ((x - mid) * d) / gap, cy + ((y - cy) * d) / gap].join(" ");
    path.setAttribute("d", "M " + at(start) + " L " + at(gap - radius));
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
    dot.setAttribute("r", String(radius));
    if (show)
      lens = {
        key: "passing-" + id,
        kind: "bend",
        slot: { cx: mid, cy, side },
        point: [0, 0, 0],
        scale: Math.max(coarse ? 11.8 : 4.8, scale * 3.14),
        axis,
        center: center.clone(),
        fov: 21,
        posed: true,
      } as const;
  }
  return lens;
}
