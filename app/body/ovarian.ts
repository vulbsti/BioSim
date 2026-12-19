import { type InteriorScene, diorama } from "./tissue";
import { shownInCycle } from "./ovarianStudy";
import { ovarySection } from "./ovarySection";
import { liningSection } from "./endometrium";
import { cycleDay, ovarianAt } from "../simulation/ovarian";

export function ovarianScene(): InteriorScene {
  const d = diorama(),
    ovary = ovarySection(d),
    lining = liningSection(d);
  let prior = -1,
    held = false;
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(_, dt, b, target, opening, time = cycleDay(20), delayed, study) {
      const blocked = !!study?.blocked;
      if (time !== prior || held !== blocked) {
        held = blocked;
        prior = time;
        const frame = ovarianAt(time, held);
        d.group.userData.day = frame.day;
        ovary(frame);
        lining(frame);
      }
      for (const mesh of d.group.children)
        if (mesh.name) {
          mesh.visible = shownInCycle(study?.cycleView ?? "", mesh.name) && mesh.userData.present !== false;
        }
      d.focus(target === "egg" && !d.group.getObjectByName("egg")?.visible ? "" : target);
    },
  };
}
