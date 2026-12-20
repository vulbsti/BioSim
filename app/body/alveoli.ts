import * as T from "three";
import { chamber, regionAt } from "../simulation/smallAirway";
import { sleeve, airCue, ductLength, branches, pocketAt, mouthFrame } from "./airPockets";
import { pocketId } from "./airwayStudy";
import { diorama, type InteriorScene } from "./tissue";

export function alveolarScene(): InteriorScene {
  const d = diorama(),
    parent = new T.Group();
  d.group.add(parent);
  const atMouth = mouthFrame(),
    peel = sleeve(d, parent),
    air = airCue(d, parent);
  let phase = 0.22;
  let divide: ReturnType<typeof branches> | undefined;
  return {
    group: d.group,
    pick(ray) {
      const hit = d.firstHit(ray);
      return hit ? pocketAt(hit) : undefined;
    },
    dispose: d.dispose,
    update(f, dt, _breath, target, opening, _t, _late, study, cycle) {
      const unit = study?.branch ?? chamber(f.breaths, 0);
      phase = cycle?.phase ?? (phase + (dt * f.breaths) / 60) % 1;
      const local = regionAt(unit, phase);
      const scale = Math.cbrt(0.83 + 0.72 * local.fill * Math.min(1.19, f.tidal / 930));
      const cut = study?.lumen || study?.pocket ? 0 : opening;
      parent.scale.setScalar(scale);
      parent.position.x = -ductLength * 0.5 * scale;
      d.group.rotation.set(0, study?.lumen ? Math.PI * 0.5 : 0, 0);
      d.group.position.set(0, 0, 0);
      if (study?.pocket) atMouth(study.pocket, scale, d.group);
      const selected = pocketId(target);
      peel(cut, true, selected, local.fill, local.flow, phase);
      if (study?.lumen && !divide) {
        d.focus("");
        divide = branches(d, parent);
      }
      divide?.(!!study?.lumen);
      d.focus(selected ? "selected-pocket" : target);
      air(local.fill, local.flow, cut, target, selected);
    },
  };
}
