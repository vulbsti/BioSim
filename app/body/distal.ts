import * as T from "three";
import { diorama, type InteriorScene, v3 } from "./tissue";
import { ductWall, lining, half, floor } from "./ductWall";
import { channel } from "./cells";
import { calciumAt } from "../simulation/mineral";
import { crossing, solute } from "./calciumFlow";
export function distalScene(): InteriorScene {
  const d = diorama(),
    cover = new T.Plane(v3(1, 0, 0), -half),
    cut = new T.Plane(v3(-1, 0, 0), half);
  const shell = ductWall(d, cover),
    lumen = solute(d, cut),
    gate = crossing(d, cut);
  const section = new Set([lumen.body, ...lining(d, cut), ...gate.parts]);
  const vessel = channel(
    d,
    "blood",
    (t) => {
      const x = (1 - 2 * t) * half;
      return v3(x, floor(x), -0.48);
    },
    2.32,
    19,
    true,
  );
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      return ray
        .intersectObjects(
          d.group.children.filter((m) => m.name && m.visible && m instanceof T.Mesh),
          false,
        )
        .find(({ object, point }) => {
          const part = object as T.Mesh;
          if (section.has(part)) return point.x <= cut.constant;
          return !shell.near.includes(part) || point.x >= cut.constant;
        })?.object.name;
    },
    update(_f, _dt, _br, target, opening, t = 0.35, _delay, study) {
      d.focus(target);
      shell.update(opening);
      cut.constant = -cover.constant;
      const v = calciumAt(t, study?.calcium);
      gate.update(v);
      lumen.update(t, v);
      vessel(t * 1.42);
    },
  };
}
