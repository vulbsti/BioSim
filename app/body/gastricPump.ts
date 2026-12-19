import * as T from "three";
import { carrierTrace } from "./cotransport";
import { type Section, spot, scatter, smallBall } from "./cells";
import { type InteriorScene, diorama, cos, sin, noise, v3 } from "./tissue";
import coords from "./gastricPump.json" with { type: "json" };
import { pocket, gastricGateAt } from "./potassiumSite";

function lining(s: Section, cut: T.Plane) {
  const cap = spot(0x9a6870, 0.17),
    tail = spot(0x774954, 0.11);
  cap.clippingPlanes = tail.clippingPlanes = [cut];
  const heads = scatter(s, "membrane", smallBall(), cap, 1000),
    lipid = scatter(s, "membrane", smallBall(), tail, 2000);
  for (let i = -13; i <= 13; i++)
    for (let j = -7; j <= 7; j++) {
      const n = i * 94 + j;
      const x = 0.61 * (i + 0.23 * sin(4 * j)) + 0.09 * noise(n + 23),
        z = j * 0.62 + 0.21 * noise(n + 78) - 0.13;
      if (Math.hypot(x + 0.39, z * 0.98) < 2.92) continue;
      const y = 0.18 * sin(x * 0.81 + z * 0.41) + 0.1 * sin(z * 1.92);
      for (const side of [-1, 1]) {
        const a = y + side * (1.64 + 0.095 * noise(n));
        heads.put(x, a, z, 0.293, 0.277, 0.293);
        for (const b of [-1, 1])
          lipid.put(x + b * 0.123, a - side * 0.81, z, 0.117, 0.746, 0.124, b * 0.094, 0.1 * cos(5 * n));
      }
    }
  heads.end();
  lipid.end();
}

export function gastricPumpScene(): InteriorScene {
  const d = diorama(),
    cut = new T.Plane(v3(0, 0, -1), -0.39);
  const inside = new T.Plane(v3(0, 0, 1), 0.39);
  lining(d, cut);
  const signal = pocket(d);
  const proteins = coords.traces.flatMap((trace) => {
    // Same backbone order across the two structures. Hold the occluded
    // endpoint, without extrapolating a third, inward-open conformation.
    const [open, end] = trace.trace;
    const g = carrierTrace([{ helices: trace.helices, trace: [open, end, end] }]);
    const material = spot(trace.chain === "A" ? 0x468da1 : 0xe19462, 0.17);
    material.side = T.DoubleSide;
    material.clippingPlanes = [cut];
    const name = trace.chain === "A" ? "alpha" : "beta";
    const mesh = d.add(name, new T.Mesh(g, material));
    const front = material.clone();
    front.clippingPlanes = [inside];
    front.transparent = true;
    front.opacity = 0.122;
    front.depthWrite = false;
    const film = d.add(name, new T.Mesh(g, front));
    film.raycast = () => {};
    return [mesh, film];
  });
  return {
    ...d,
    pick(ray) {
      return ray
        .intersectObjects(d.group.children, false)
        .find(
          (h) =>
            h.object instanceof T.Mesh &&
            h.object.visible &&
            !h.object.material.clippingPlanes?.some((p: T.Plane) => p.distanceToPoint(h.point) < 0),
        )?.object.name;
    },
    update(_f, _dt, _b, target, opening, t = 0.91, _delay, study) {
      const q = gastricGateAt(t, !!study?.blocked);
      signal(q);
      cut.constant = 5.02 - 5.43 * opening;
      inside.constant = -cut.constant;
      for (const m of proteins) m.morphTargetInfluences![0] = 1 - q.held;
      const outside =
        study?.lumen && ((target === "potassium" && q.k.y > 1.62) || (target === "hydrogen" && q.h.y > 1.62));
      d.focus(
        q.occupied && target === "hydrogen"
          ? "site"
          : outside || (target === "site" && !q.occupied && q.held < 0.925)
            ? ""
            : target,
      );
    },
  };
}
