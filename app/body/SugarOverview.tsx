import * as T from "three";
import { ChevronRight } from "lucide-react";
import type { MouseEvent } from "react";
import type { InteriorScene } from "./tissue";
import type { Frame } from "./model";
import { pairedRing } from "./pairedMeal";
import {
  deliverySeconds,
  fibreOutcome,
  finalSite,
  glucoseSamples,
  sampleAtSite,
  sampleStage,
  type GlucoseSample,
} from "./recruitment";

// Atlas point on the left external oblique. Site counts and insulin
// response describe skeletal muscle in general.
export const muscleSite = new T.Vector3(117, 973, 56);
export const sampleRadius = 66;
export const musclePatch = new T.Vector4(muscleSite.x, muscleSite.y, muscleSite.z, sampleRadius);
const sides = ["usual", "half"] as const;
type Side = (typeof sides)[number];
export function mealSite(usual: Frame, half: Frame, site: string) {
  return sampleAtSite(site) ?? pairedRing(usual, half) ?? glucoseSamples[0];
}

// Match a position in a representative muscle membrane, even on the
// side where no new transporter appears. Both views use one scene.
export function sugarLenses() {
  const cameras = sides.map(() => new T.PerspectiveCamera());
  let view: ReturnType<typeof makeView> | undefined;
  function makeView(
    field: InteriorScene,
    usual: Frame,
    half: Frame,
    site: GlucoseSample,
    part: string,
    phase: number,
  ) {
    const { x, z } = finalSite(site);
    function get(side: Side) {
      field.update(side === "usual" ? usual : half, 0, 0, part || site.id, 1, phase * deliverySeconds);
      return field;
    }
    return {
      get,
      views: sides.map(
        (kind, i) =>
          ({
            kind,
            key: "sugar-" + kind,
            region: "muscle",
            point: muscleSite.toArray(),
            scale: 28,
            offset: [x, -1.5, z],
            saveLens: cameras[i],
          }) as const,
      ),
      pick(i: number, u: number, v: number) {
        get(sides[i]).group.updateMatrixWorld(true);
        const ray = new T.Raycaster();
        ray.setFromCamera(new T.Vector2(2 * u - 1, 1 - 2 * v), cameras[i]);
        const hit = field.pick(ray);
        return hit && sampleAtSite(hit)
          ? hit
          : hit === "membrane" || hit === "vesicle"
            ? "membrane"
            : hit === "carrier" || hit === "glucose"
              ? hit
              : "";
      },
    };
  }
  return {
    pose(...args: Parameters<typeof makeView>) {
      return (view = makeView(...args));
    },
    pick: (i: number, u: number, v: number) => view?.pick(i, u, v) ?? "",
  };
}

export function sugarPosition(frame: Frame, phase: number, site: string) {
  switch (sampleStage(frame, phase, site)) {
    case "Outside":
      return "Sugar above";
    case "Crossing":
      return "Sugar entering";
    case "Inside cell":
      return "Sugar inside";
    case "Stays outside":
      return "Sugar stays out";
    default:
      return "At this spot";
  }
}

export function SugarOverview({
  usual,
  half,
  site,
  part,
  hit,
  select,
  follow,
  meal,
  phase,
  play,
  later,
}: {
  usual: Frame;
  half: Frame;
  site: GlucoseSample;
  part: string;
  hit: (index: number, u: number, v: number) => string;
  select: (part: string) => void;
  follow: (site: string) => void;
  meal: () => void;
  phase: number;
  play: () => void;
  later: () => void;
}) {
  const active = sampleAtSite(part);
  const ring = active ?? site;
  const states = [usual, half].map((f) => fibreOutcome(f, ring));
  const present = states.some((s) => s.present);
  function inspect(e: MouseEvent<HTMLButtonElement>, i: number) {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const picked = e.detail
      ? hit(i, (e.clientX - left) / width, (e.clientY - top) / height)
      : present
        ? site.id
        : "membrane";
    select(part === picked ? "" : picked);
  }
  return (
    <>
      {sides.map((lane, i) => {
        const f = i ? half : usual;
        const label = i ? "Half sensitivity" : "Usual sensitivity";
        const state = states[i];
        const outcome = state.crossing ? "Carrier here" : state.present ? "No new carrier" : "No meal sugar";
        return (
          <div
            key={lane}
            className={"liveTissue fieldGlass supplyGlass sugarGlass" + (part ? " focused" : "")}
            data-loupe={"sugar-" + lane}
          >
            <i aria-hidden="true" />
            <span className="sugarCaption">Muscle cell</span>
            <button
              type="button"
              className="glass"
              aria-pressed={!!part}
              aria-label={"Inspect in place · " + label}
              onClick={(e) => inspect(e, i)}
            />
            <div className="fieldCaption">
              <button
                type="button"
                onClick={() => (present ? follow(ring.id) : later())}
                aria-label={present ? "Follow glucose · " + label : "See at one hour · " + label}
              >
                <strong>{label}</strong>
                <span>
                  {present ? "Follow" : "60 min"}
                  <ChevronRight size={14} />
                </span>
              </button>
              {part ? (
                <button type="button" className="supplyHint" onClick={() => select("")}>
                  <strong>
                    {part === "membrane"
                      ? "Muscle surface"
                      : part === "carrier"
                        ? "GLUT4"
                        : (active?.name ?? "Glucose")}{" "}
                    ×
                  </strong>
                  {part === "membrane"
                    ? "The cell is below this layer."
                    : part === "carrier"
                      ? "A protein moves sugar into muscle."
                      : part === "glucose"
                        ? "A gold glucose ring."
                        : !state.present
                          ? "No extra sugar here."
                          : state.crossing
                            ? "Purple GLUT4 lets sugar in."
                            : "No new carrier at this spot."}
                </button>
              ) : (
                <div className="insulinValue">
                  <span>Insulin {f.insulin.toFixed(2)}×</span>
                  <b>{outcome}</b>
                </div>
              )}
              <div className="sugarState" data-sugar-stage={lane}>
                {sugarPosition(f, phase, ring.id)}
              </div>
              {i ? (
                <button type="button" className="effortJump" onClick={present ? play : later}>
                  {present ? "Replay entry" : "See at 60 min"}
                </button>
              ) : (
                <button type="button" className="changeFinding" onClick={meal}>
                  See digestion
                </button>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
