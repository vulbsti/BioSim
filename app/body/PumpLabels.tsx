import { type Camera, type Group } from "three";
import { type Study, targetAddress } from "./depth";

export function PumpLabels({ depth, study }: { depth: Study; study: (next: string) => void }) {
  return (
    <>
      {["hydrogen", "potassium"].map((id, i) =>
        !i && depth.blocked ? null : (
          <button
            className="axisSource"
            data-ion={id}
            key={id}
            aria-label={i ? "Inspect potassium" : "Inspect hydrogen"}
            style={{ color: i ? "#ddaaff" : "#ffcf68" }}
            aria-pressed={depth.target === id}
            onClick={() => study(targetAddress(depth, id))}
            hidden
          >
            <i />
            <span>{i ? "K⁺" : "H⁺"}</span>
            <b />
          </button>
        ),
      )}
    </>
  );
}

// The pocket can only contain one marker at a time. Keep its partner's
// destination legible when it has left the frame. Never chase it by camera.
export function trackIons(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  group: Group | undefined,
  camera: Camera,
) {
  if (!group) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  for (const tag of board.querySelectorAll<HTMLElement>("[data-ion]")) {
    const ion = group.getObjectByName(tag.dataset.ion!);
    if (!ion) continue;
    const a = ion.position.clone().project(camera),
      left = ion.name === "hydrogen";
    tag.hidden = !ion.visible || h < 144 || camera.matrixWorld.elements[10] < 0.79;
    if (tag.hidden) continue;
    const status = tag.querySelector("b")!;
    if (status.textContent !== ion.userData.status) status.textContent = ion.userData.status;
    const line = tag.firstElementChild as HTMLElement;
    const top = h * 0.17;
    const offset = Math.max(7, w * 0.5 - Math.min(h * 0.485, w * 0.48));
    const x = left ? offset : w - offset - tag.offsetWidth;
    const start = x + (left ? tag.offsetWidth : 0);
    tag.style.left = canvas.offsetLeft + x + "px";
    tag.style.top = canvas.offsetTop + top + "px";
    const dx = (a.x + 1) * w * 0.5 - start,
      dy = (1 - a.y) * h * 0.5 - top;
    line.hidden =
      Math.abs(a.x) > 0.96 || Math.abs(a.y) > 0.96 || Math.abs(a.z) > 1 || (left ? dx < 1 : dx > -1);
    if (!line.hidden) {
      line.style.left = left ? "100%" : "0";
      line.style.width = Math.hypot(dx, dy) + "px";
      line.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
    }
  }
}
