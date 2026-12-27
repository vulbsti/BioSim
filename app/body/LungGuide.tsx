import * as T from "three";
import type { RefObject } from "react";
import { lobes } from "./bronchialRoutes";
import { detailsFor, type Detail } from "./explore";
import { respiratoryPose } from "./breathing";

type Landmark = { id: string; title: string; side: number; level: number; hint: string };
const outer: Landmark[] = [
  ...lobes.map(([code, title, branches], i) => ({
    id: "surface~BP3D3-FMA" + code,
    title,
    side: i < 3 ? -1 : 1,
    level: [0, 1, 2, 0.55, 1.9][i],
    hint: branches.length + " named branches",
  })),
  { id: "surface~FJ2541", title: "Windpipe", side: 1, level: -0.65, hint: "Air to both lungs" },
];
export function LungGuide({
  host,
  selected,
  choose,
}: {
  host: RefObject<HTMLDivElement | null>;
  selected: string;
  choose: (view: string) => void;
}) {
  return (
    <div ref={host} role="group" aria-label="Lobes on the body" className="lungGuide">
      {outer.map(({ id, title, side, level, hint }) => {
        const current = selected === id;
        return (
          <button
            type="button"
            key={id}
            data-lung={id}
            data-bank={side}
            data-level={level}
            aria-pressed={current}
            aria-label={id.startsWith("surface~BP") ? title + " lobe" : title}
            hidden
            onClick={() => choose(current ? "" : id)}
          >
            <i aria-hidden="true" />
            <strong>{title}</strong>
            <small>{hint}</small>
          </button>
        );
      })}
    </div>
  );
}

// The lower lobes wrap around the back. The centre of a bounding
// box can be in another lobe. Attach the leader to an actual vertex.
function anchor(mesh: T.Mesh, part: Detail, side: number, rear: boolean) {
  const g = mesh.geometry,
    pos = g.getAttribute("position"),
    index = g.index!;
  const c = part.bounds.getCenter(new T.Vector3()),
    d = part.bounds.getSize(new T.Vector3());
  let best = -Infinity,
    k = -1;
  const height =
    part.id.endsWith("7333") || part.id.endsWith("7370")
      ? 0.19
      : part.id.endsWith("7337") || part.id.endsWith("7371")
        ? -0.265
        : 0;
  for (let j = part.start; j < part.start + part.count; j++) {
    const i = index.getX(j);
    const x = (pos.getX(i) - c.x) / d.x,
      y = (pos.getY(i) - c.y) / d.y,
      z = (pos.getZ(i) - c.z) / d.z;
    const score = (rear ? -z : z) - 3 * (x - 0.115 * side) ** 2 - 6 * (y - height) ** 2;
    if (score > best) {
      best = score;
      k = i;
    }
  }
  return {
    point: new T.Vector3().fromBufferAttribute(pos, k),
    weight: 1 + 0.054 * (g.getAttribute("lobe")?.getX(k) ?? 0),
  };
}

export function lungGuide(host: HTMLDivElement, shell: T.Mesh, airway: T.Mesh) {
  const points = Array.from(host.querySelectorAll<HTMLButtonElement>("button[data-lung]")).flatMap(
    (button) => {
      const id = button.dataset.lung,
        mesh = id === "surface~FJ2541" ? airway : shell;
      const part = detailsFor(mesh.geometry).find((p) => p.id === id);
      if (!part) return [];
      const side = Number(button.dataset.bank);
      return [
        {
          button,
          part,
          mesh,
          side,
          row: Number(button.dataset.level),
          front: anchor(mesh, part, side, false),
          back: anchor(mesh, part, side, true),
          pixel: new T.Vector3(),
        },
      ];
    },
  );
  const facing = new T.Vector3();
  function align(camera: T.PerspectiveCamera, canvas: HTMLCanvasElement, chest: boolean) {
    camera.getWorldDirection(facing);
    const rear = facing.z > 0;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const small = w < 645 || h < 370;
    const gap = Math.max(small ? 40 : 54, h * (chest ? 0.15 : 0.117));
    const centre = chest ? 0.421 : 0.288;
    const indent = Math.min(w / 2 - (small ? 66 : 141), h * (chest ? 0.34 : 0.235), 0.293 * w);
    host.dataset.size = small ? "small" : "normal";
    for (const { button, part, mesh, side, row, front, back, pixel } of points) {
      const { point, weight } = rear ? back : front;
      const breath = (mesh.material as T.ShaderMaterial).uniforms.breath.value;
      respiratoryPose(pixel.copy(point), weight * breath)
        .applyMatrix4(mesh.matrixWorld)
        .project(camera);
      const dir = side * (rear ? -1 : 1),
        x = w * (0.5 + 0.5 * pixel.x),
        y = h * (0.5 - 0.5 * pixel.y);
      const left = w * 0.5 + dir * indent,
        top = Math.max(25, centre * h + (row - 1) * gap);
      button.hidden =
        Math.abs(facing.z) < 0.6 ||
        h < 210 ||
        pixel.z > 1 ||
        x < 0 ||
        x > w ||
        y < 0 ||
        y > h ||
        (rear && (part.id === "surface~BP3D3-FMA7383" || part.id === "surface~FJ2541")) ||
        dir * (left - x) < -4 ||
        Math.abs(top - y) > h * 0.28;
      if (button.hidden) continue;
      button.dataset.side = dir < 0 ? "left" : "right";
      button.style.left = canvas.offsetLeft + left + "px";
      button.style.top = canvas.offsetTop + top + "px";
      const line = button.firstElementChild as HTMLElement;
      line.style.width = Math.hypot(x - left, y - top) + "px";
      line.style.transform = "rotate(" + Math.atan2(y - top, x - left) + "rad)";
      pixel.set(x, y, 0);
    }
  }
  return { host, shell, align };
}
