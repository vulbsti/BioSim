import * as T from "three";
import { bodyFigures } from "./bodyFigures";
import { paint, type BodyMeshes } from "./anatomy";
import { additions, type Recipe } from "./recipe";
import type { Frame } from "./model";
import type { InteriorScene } from "./tissue";

export const mealSites = ["stomach", "gut", "absorption"] as const;
export type MealSite = (typeof mealSites)[number];
export type MealView = { original: Recipe; site?: MealSite };
const labels = { stomach: "Stomach", gut: "Intestine", absorption: "Absorbed" };
const grams = (g: number) => g.toFixed(1) + " g";
export function carbLocation(f: Frame) {
  return {
    stomach: f.stomach,
    gut: f.gut,
    absorption: f.mealStored + f.mealUsed + f.mealCirculating + f.mealLost,
  };
}
export function mealDifference(a: Frame, b: Frame, site: MealSite) {
  const first = carbLocation(a)[site],
    second = carbLocation(b)[site];
  const delta = Math.round(10 * second) - Math.round(10 * first);
  const place =
    site === "stomach" ? "in the stomach" : site === "gut" ? "in the intestine" : "absorbed so far";
  return !delta
    ? "Similar amounts " + place
    : "Mixed · " + grams(Math.abs(delta) * 0.1) + (delta < 0 ? " less " : " more ") + place;
}
export function MealPair({
  dose,
  base,
  frame,
  site,
  pick,
  enter,
}: {
  dose: number;
  base: Frame;
  frame: Frame;
  site?: MealSite;
  pick: (site?: MealSite) => void;
  enter: (mixed: boolean, site: MealSite) => void;
}) {
  const values = [carbLocation(base), carbLocation(frame)];
  return (
    <section
      className="mealPair bodyFigures"
      data-site={site}
      aria-label="Compare the same carbohydrate dose in two meals"
    >
      <div className="mealHeadings">
        {["Carbs alone", "Mixed meal"].map((name, i) => (
          <div key={name}>
            <b>{name}</b>
            <span>
              {i ? "+" + additions.protein + " g protein · " + additions.fat + " g fat" : dose + " g carbs"}
            </span>
          </div>
        ))}
      </div>
      <div className="mealAmounts">
        <div className="mealAnswer" aria-live="polite">
          {site ? (
            <>
              <button aria-label="Inspect carbs alone" onClick={() => enter(false, site)}>
                Open left
              </button>
              <span>{mealDifference(base, frame, site)}</span>
              <button aria-label="Inspect mixed meal" onClick={() => enter(true, site)}>
                Open right
              </button>
            </>
          ) : (
            <span>Where are the {dose} g of carbs?</span>
          )}
        </div>
        {mealSites.map((k) => (
          <button
            key={k}
            type="button"
            data-place={k}
            aria-pressed={site === k}
            aria-label={labels[k] + " in both meals"}
            onClick={() => pick(k === site ? undefined : k)}
          >
            <b>{grams(values[0][k])}</b>
            <i>
              <i style={{ width: (100 * values[0][k]) / dose + "%" }} />
            </i>
            <span>{labels[k]}</span>
            <i>
              <i style={{ width: (100 * values[1][k]) / dose + "%" }} />
            </i>
            <b>{grams(values[1][k])}</b>
          </button>
        ))}
      </div>
    </section>
  );
}

export function pairedMealLens() {
  const panels = bodyFigures();
  function pick(ray: T.Raycaster, pieces: BodyMeshes, x: number, y: number, bend?: InteriorScene) {
    if (!panels.hit(ray, x, y)) return;
    const stomach = pieces.get("stomach"),
      gut = pieces.get("gut");
    if (!stomach || !gut) return;
    const hit = ray.intersectObjects([stomach, gut], false)[0];
    if (!hit && bend?.group.visible && bend.pick(ray)) return "gut" as const;
    if (hit) return hit.object === stomach ? ("stomach" as const) : ("gut" as const);
  }
  function draw(
    renderer: T.WebGLRenderer,
    camera: T.PerspectiveCamera,
    canvas: HTMLCanvasElement,
    pieces: BodyMeshes,
    frame: Frame,
    base: Frame,
    rest: Frame,
    wave: number,
    cut: number,
    site?: MealSite,
    bend?: InteriorScene,
    tube?: T.Group,
  ) {
    const stomach = pieces.get("stomach"),
      gut = pieces.get("gut");
    if (!stomach || !gut) return;
    const auto = renderer.autoClear;
    try {
      panels.draw(renderer, camera, canvas, (side, lens) => {
        const f = side ? frame : base;
        // Reuse the whole body's lumen, surface, wall cut and mixing
        // uniforms. Only composition and the resulting states differ.
        paint(
          pieces,
          null,
          f,
          rest,
          0,
          0,
          -1,
          "meal",
          true,
          "Activity",
          cut,
          null,
          null,
          wave,
          false,
          null,
          false,
          undefined,
          undefined,
          false,
          false,
          false,
          wave,
          "body",
          undefined,
          "Carbs",
        );
        const target = site === "stomach" ? stomach : site ? gut : undefined;
        for (const mesh of target === gut ? [gut, stomach] : [stomach, gut]) {
          const mat = mesh.material;
          const old = mat.uniforms.signalCue.value.x;
          const transparent = mat.transparent,
            depth = mat.depthWrite;
          const dim = target && mesh !== target;
          if (dim) {
            mat.transparent = true;
            mat.depthWrite = false;
            mat.uniforms.signalCue.value.x = 0.115;
          }
          try {
            renderer.render(mesh, lens);
          } finally {
            mat.uniforms.signalCue.value.x = old;
            mat.transparent = transparent;
            mat.depthWrite = depth;
          }
          renderer.autoClear = false;
        }
        if (bend?.group.visible) {
          bend.update(f, 0, 0, "", Math.min(1, cut / 35), wave);
          renderer.render(bend.group, lens);
        }
        if (tube?.visible && target !== gut) renderer.render(tube, lens);
        renderer.autoClear = auto;
      });
    } finally {
      renderer.autoClear = auto;
    }
  }
  return { draw, pick };
}
