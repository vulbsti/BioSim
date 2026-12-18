import * as T from "three";
import { diorama, smooth, v3, type InteriorScene } from "./tissue";
import { apicalPocket, lysosome, background, fluid, entry, top } from "./thyroidMembrane";
import { carrier, site, magnification, storageMolecule } from "./thyroglobulin";

// An illustrated route. The timing and enlarged molecules give the
// steps room to be inspected and do not set the rate in the gland.
export function thyroxineAt(t: number, blocked = false) {
  const uptake = smooth(0.023, 0.231, t);
  const down = smooth(0.239, 0.443, t);
  const merge = smooth(0.335, 0.421, t);
  const radius = 1.62 + merge * 0.16;
  const sealed = t >= 0.231;
  const center = v3(entry + 0.56 * down, top + 1.62 - 3.24 * uptake - 2.11 * down, 0);
  const start = center.clone().add(v3(-0.16, 0.02, 0.4));
  const release = blocked ? 0 : smooth(0.437, 0.541, t);
  const arrive = smooth(0.536, 0.731, t),
    leave = smooth(0.787, 0.963, t);
  const bound = smooth(0.63, 0.727, t) - smooth(0.792, 0.884, t);
  const pos = new T.CatmullRomCurve3([start, v3(0.61, -0.95, 0.35), v3(2.11, -2.98, 0.02), site]).getPointAt(
    arrive,
  );
  if (t >= 0.787)
    pos.copy(
      new T.CatmullRomCurve3([
        site,
        v3(2.05, -6.14, 0),
        v3(1.99, -7.53, 0.61),
        v3(3.49, -8.23, 1.5),
        v3(5.61, -8.33, 1.5),
      ]).getPointAt(leave),
    );
  if (t > 0.963) pos.x += (t - 0.963) * 19;
  const scale = release * (1.56 + (magnification - 1.56) * bound);
  return { sealed, radius, center, release, pos, scale };
}
export function thyrocyteScene(): InteriorScene {
  const d = diorama();
  background(d);
  const wrap = apicalPocket(d),
    enzymes = lysosome(d),
    store = storageMolecule(d),
    free = carrier(d),
    flow = fluid(d);
  let previous = -1,
    hold = false;
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray.intersectObject(d.group, true).filter(({ object, point }) => {
        for (let o: T.Object3D | null = object; o; o = o.parent) if (!o.visible) return false;
        const mat = (object as T.Mesh).material as T.Material;
        return (
          object.name &&
          (!mat.clippingPlanes || mat.clippingPlanes.every((p) => p.distanceToPoint(point) >= 0))
        );
      });
      return (hits.find((h) => h.object.name === "t4") ?? hits[0])?.object.name;
    },
    update(_f, _dt, _breath, target, _opening, t = 0.48, _lag, study) {
      const blocked = !!study?.blocked;
      // Never dim an entire view in search of a molecule that has not separated yet.
      d.focus(target === "t4" && (blocked || t < 0.448) ? "tg" : target);
      if (t === previous && hold === blocked) return;
      previous = t;
      hold = blocked;
      const { center, radius, sealed, pos, scale } = thyroxineAt(t, blocked);
      wrap(center, radius, sealed);
      enzymes(t, center, radius);
      store(center, t, blocked);
      free(t, blocked, pos, scale);
      flow(t);
    },
  };
}
