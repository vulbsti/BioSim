import { diorama, type InteriorScene } from "./tissue";
import { acinarCells } from "./acinarCells";
import { fusionPore } from "./secretoryGranule";

export function acinusScene(): InteriorScene {
  const s = diorama();
  const cells = acinarCells(s);
  const pore = fusionPore(s);
  return {
    ...s,
    update(f, _dt, _breath, target, _open, t = 0, _delayed, d) {
      cells(t, f.lipaseSupply);
      pore(t, !!d?.blocked);
      s.focus(target);
    },
  };
}
