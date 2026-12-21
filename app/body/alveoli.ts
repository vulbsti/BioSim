import * as T from "three";
import { chamber, regionAt } from "../simulation/smallAirway";
import { bloodAtPoint, sleeve, airCue, ductLength, branches, pocketAt, mouthFrame } from "./airPockets";
import { cellTransit } from "./oxygenCarrier";
import { bloodLoad } from "./micro";
import { wallSample, pocketCell, pocketId } from "./airwayStudy";
import { passageEye } from "./insideBend";
import { diorama, type InteriorScene } from "./tissue";

export function alveolarScene(): InteriorScene {
  const d = diorama(),
    parent = new T.Group();
  d.group.add(parent);
  const atMouth = mouthFrame(),
    peel = sleeve(d, parent),
    air = airCue(d, parent);
  const trace = new T.Vector4();
  const lining = d.group.getObjectByName("pockets")!;
  let phase = 0.22,
    atWall = 0,
    cell = 0;
  let divide: ReturnType<typeof branches> | undefined;
  return {
    group: d.group,
    pick(ray) {
      if (atWall) {
        const direct = ray.intersectObject(lining, false)[0];
        if (direct?.uv1 && pocketAt(direct) === "pocket-" + atWall) {
          const station = bloodAtPoint(direct.uv1);
          if (station !== undefined) {
            const id = wallSample(atWall, phase, station);
            return cell === pocketCell(id) ? "pocket-" + atWall : id;
          }
        }
      }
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
      // A fixed station stays beside the same entrances as the sample
      // expands. Stop with a clear view of the two passages ahead.
      else if (study?.lumen) {
        const along = 0.035 + 0.784 * opening;
        d.group.position.z = passageEye.radius + (along - 0.5) * ductLength * scale;
      }
      const selected = pocketId(target);
      atWall = selected === study?.pocket ? selected : 0;
      cell = pocketCell(target);
      if (atWall)
        trace.set(
          cell ? 2 : 1,
          cell ? cellTransit(cell, phase) : 0,
          bloodLoad(f, false, 0).tint,
          bloodLoad(f, false, 1).tint,
        );
      peel(cut, true, selected, local.fill, local.flow, phase, atWall ? trace : undefined);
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
