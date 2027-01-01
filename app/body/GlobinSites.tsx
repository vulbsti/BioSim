import type { PerspectiveCamera, Vector3 } from "three";
import { bloodSaturation, boundSites, occupiedChain, pocketIndex } from "./bloodStudy";
import { targetAddress, type Study } from "./depth";
import type { Frame } from "./model";

export function GlobinSites({
  study,
  frame,
  protein,
  change,
}: {
  study: Study;
  frame: Frame;
  protein: number;
  change: (path: string) => void;
}) {
  const occupied = boundSites(frame, study.sample),
    index = pocketIndex(study.target);
  const chosen = index !== -1;
  const status = (i: number) => (occupiedChain(i, occupied) ? "O₂ attached" : "Vacant");
  const id = protein ? "Hemoglobin " + protein : "Hemoglobin";
  const show = !study.target || chosen || study.target === "heme" || study.target === "iron";
  return (
    <div className="globinSites" aria-label="Oxygen on one example protein" role="group">
      {show &&
        [0, 1, 2, 3].map((i) => (
          <button
            key={i}
            type="button"
            data-pocket={i}
            data-loaded={occupiedChain(i, occupied)}
            aria-pressed={index === i}
            aria-label={"Site " + (i + 1) + " · " + status(i)}
            title={"Site " + (i + 1) + " · " + (i % 2 ? "Beta" : "Alpha") + " · " + status(i)}
            onClick={() => change(targetAddress(study, "site-" + (i + 1)))}
          />
        ))}
      <div className="globinCount" aria-live="polite">
        <b>
          {chosen
            ? "Site " + (index + 1) + " · " + (index % 2 ? "Beta" : "Alpha") + " · " + status(index)
            : id + " · " + occupied + " of 4 sites filled"}
        </b>
        <span>
          {chosen
            ? id + " · " + occupied + " of 4 sites filled"
            : bloodSaturation(frame, study.sample).toFixed(1) +
              "% across sample" +
              (show ? " · Tap a ring" : "")}
        </span>
      </div>
    </div>
  );
}

// Sites are buried. Put each hit area over its real oxygen pair, or the iron if vacant.
// If the protein turns edge-on, give the nearer site priority.
export function placeGlobinSites(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  sites?: Vector3[],
) {
  const panel = board.querySelector<HTMLElement>(".globinSites");
  if (!panel || !sites) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  panel.style.inset = canvas.offsetTop + "px auto auto " + canvas.offsetLeft + "px";
  panel.style.width = w + "px";
  panel.style.height = h + "px";
  for (const pin of panel.querySelectorAll<HTMLElement>("[data-pocket]")) {
    const p = sites[Number(pin.dataset.pocket)].clone().project(camera);
    const x = (w * (1 + p.x)) / 2,
      y = (h * (1 - p.y)) / 2;
    pin.hidden = x < 15 || y < 15 || x > w - 15 || y > h - 15 || Math.abs(p.z) > 1;
    pin.style.left = x + "px";
    pin.style.top = y + "px";
    pin.style.zIndex = String(1 + Math.round(100000 * (1 - p.z)));
  }
}
