import { diorama, type InteriorScene } from "./tissue";
import { trabecularBed } from "./trabecularBed";
import { boneAt } from "../simulation/remodel";
import { beam, network } from "./boneLayers";
import { osteoblasts, osteoclast } from "./boneCells";

export function remodelScene(): InteriorScene {
  const d = diorama(),
    layers = beam(d),
    cells = network(d),
    clear = osteoclast(d),
    build = osteoblasts(d);
  let frame: ReturnType<typeof trabecularBed> | undefined;
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(_f, _dt, _br, target, u, t = 0.2, _delayed, study) {
      const around = d.group.userData.zone === "bone-network";
      if (around) frame ??= trabecularBed(d);
      frame?.(around);
      const v = boneAt(t, study?.refill);
      layers(v, u, around);
      cells(v, u, around);
      clear(v, u);
      build(v, u);
      // Keep the surface readable when the selected cell is absent.
      // The inspection panel can seek to its active phase.
      const present =
        !target ||
        d.group.children.some(
          (o) => o.name === target && o.visible && (!("count" in o) || Number(o.count) > 0),
        );
      d.focus(present ? target : "");
    },
  };
}
