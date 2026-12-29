import * as T from "three";
import { moveCast } from "../pulse/chambers";
import type { HeartCycle } from "../simulation/heart";
import { seatAorta, seatPulmonary } from "./heartJoints";
import { chamberCasts } from "./pump";
import type { foodPassage } from "./FoodJourney";
import { tracerScale, type MealBlood } from "./mealBlood";

type Passage = NonNullable<ReturnType<typeof foodPassage>>;

// The two sides are visited on representative beats. Use the very same
// volume curves and instant as the valve window, in atlas coordinates.
// This is a highlight of a route. There is no chamber concentration model.
export function mealHeart(structures: Map<string, T.BufferGeometry>) {
  const group = new T.Group();
  const { grain, chambers } = chamberCasts(structures, group);
  const lv = chambers.get("lv");
  const rv = chambers.get("rv");
  const anchorLeft = lv && seatAorta(lv),
    anchorRight = rv && seatPulmonary(rv);
  for (const [id, mesh] of chambers) {
    const m = mesh.material;
    m.defines.FOOD_HEART = 1;
    m.uniforms.passage = { value: new T.Vector3(0, +(id[1] === "v"), 0) };
    m.transparent = true;
    m.depthWrite = m.depthTest = false;
  }
  return {
    group,
    update(cycle: HeartCycle, phase: number, pass: Passage, levels: MealBlood, protein: boolean) {
      const left = pass.chamber === "lv";
      const level = left ? (pass.filling ? levels.lungs : levels.arterial) : levels.returning;
      const t = pass.fraction + (pass.filling ? 0 : 1);
      const scale = protein ? tracerScale.aminoAcids : tracerScale.glucose;
      const gain =
        (1 - Math.exp(-Math.max(0, level) / scale)) *
        T.MathUtils.smoothstep(t, 0, 0.23) *
        (1 - T.MathUtils.smoothstep(t, 1.3, 1.96));
      for (const [id, mesh] of chambers) {
        const ventricle = id === pass.chamber;
        const strength = ventricle
          ? T.MathUtils.smoothstep(t, 0.22, 0.58)
          : 1 - T.MathUtils.smoothstep(t, 0.48, 1.14);
        mesh.visible = id[0] === pass.chamber[0] && gain * strength > 0;
        if (!mesh.visible) continue;
        moveCast(mesh, id, cycle, phase, true);
        const u = mesh.material.uniforms;
        u.passage.value.set(t, +ventricle, +protein);
        u.alpha.value = gain * strength;
        mesh.renderOrder = ventricle ? 5 : 4;
      }
      if (lv?.visible) anchorLeft?.();
      if (rv?.visible) anchorRight?.();
    },
    dispose() {
      grain.dispose();
      for (const mesh of chambers.values()) {
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
    },
  };
}
