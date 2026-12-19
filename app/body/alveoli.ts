import * as T from "three";
import { chamber, regionAt } from "../simulation/smallAirway";
import { sleeve, airCue, ductLength, branches } from "./airPockets";
import { diorama, type InteriorScene } from "./tissue";

export function alveolarScene(): InteriorScene {
  const d = diorama(),
    parent = new T.Group();
  d.group.add(parent);
  const peel = sleeve(d, parent),
    air = airCue(d, parent);
  let divide: ReturnType<typeof branches> | undefined;
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(f, _dt, _breath, target, opening, _t, _late, study, cycle) {
      const unit = study?.branch ?? chamber(f.breaths, 0);
      const local = regionAt(unit, cycle?.phase ?? 0.22);
      const scale = Math.cbrt(0.83 + 0.72 * local.fill * Math.min(1.19, f.tidal / 930));
      const cut = study?.lumen ? 0 : opening;
      parent.scale.setScalar(scale);
      parent.position.x = -ductLength * 0.5 * scale;
      d.group.rotation.y = study?.lumen ? Math.PI * 0.5 : 0;
      peel(cut);
      if (study?.lumen && !divide) {
        d.focus("");
        divide = branches(d, parent);
      }
      divide?.(!!study?.lumen);
      d.focus(target);
      air(local.fill, local.flow, cut, target);
    },
  };
}
