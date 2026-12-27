import * as T from "three";
import { gateSites } from "./ductTransport";
import { arch, inside, half, floor } from "./ductWall";
import { v3, sin, cos, smooth } from "./tissue";
import { type Section, spot } from "./cells";

// The illustrative path reuses the actual entry, basolateral opening and
// vessel in the duct section. The depth offset exposes the tracer in the cut.
export function oneWater(site: number, t: number, stored: boolean, p = v3()) {
  const gate = gateSites[site],
    path = gate.path;
  if (stored) {
    const a = path.points[0];
    const x = a.x + 0.57 * smooth(0, 0.21, t) + Math.min(9, half - gate.x - 0.33) * smooth(0.207, 1, t);
    const height = 1.58 - 0.82 * smooth(0.02, 0.218, t) + 2.19 * smooth(0.25, 0.83, t);
    return p.set(x, arch(x) - inside(x) + height + 0.18 * sin(13 * t), 1.56 + 0.28 * cos(17 * t));
  }
  const u =
    t <= 0.22
      ? smooth(0, 0.22, t)
      : t <= 0.63
        ? 1 + 4 * smooth(0.22, 0.63, t)
        : 5 + 2 * smooth(0.63, 0.91, t);
  path.getPoint(Math.min(1, u / 7), p);
  const through = smooth(0.08, 0.19, t) * (1 - smooth(0.24, 0.37, t));
  const leave = smooth(0.508, 0.62, t) * (1 - smooth(0.69, 0.764, t));
  const blood = smooth(0.76, 0.907, t);
  p.z = 1.64 + 0.28 * sin(29 * t) * (1 - through - leave) - 0.23 * through - 0.24 * leave - 0.63 * blood;
  if (t > 0.91) {
    p.x -= Math.min(3.86, p.x + half - 0.38) * smooth(0.91, 1, t);
    p.y = floor(p.x) + 0.53 - 0.23 * sin((t - 0.91) * 33);
  }
  return p;
}

// Water is magnified relative to the gate. The gold colour links this
// example to the enlarged water molecule in the AQP2 file.
export function waterTracer(scene: Section) {
  const atom = new T.SphereGeometry(1, 22, 15);
  const o = scene.add("sample", new T.Mesh(atom, spot(0xffbc42, 0.72)));
  const pale = spot(0xfff4c9, 0.41);
  const hs = [-1, 1].map((dir) => {
    const h = scene.add("sample", new T.Mesh(atom, pale), o);
    h.position.set(dir * 0.92, 0.714, 0);
    h.scale.setScalar(0.625);
    return h;
  });
  const focus = new Set<T.Material>([o.material, pale]);
  o.visible = false;
  return {
    focus,
    parts: [o, ...hs],
    point: o.position,
    show(site: number, t: number, stored: boolean) {
      oneWater(site, t, stored, o.position);
      o.visible = true;
      const narrow = stored
        ? 0
        : smooth(0.085, 0.197, t) * (1 - smooth(0.235, 0.348, t)) +
          smooth(0.521, 0.613, t) * (1 - smooth(0.68, 0.749, t));
      o.scale.setScalar(0.34 - 0.175 * narrow);
      o.rotation.set(sin(11 * t) * 0.58, 0.63 * cos(22 * t), 11 * t + 0.45 * sin(18 * t));
    },
  };
}
