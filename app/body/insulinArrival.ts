import * as T from "three";
import {
  type InteriorScene,
  v3,
  tissue,
  diorama,
  sin,
  cos,
  sat,
  smooth,
  sheet,
  bump,
  noise,
  pi,
} from "./tissue";
import { type Section, scatter, spot, channel } from "./cells";
import { vessel, surface, fibre } from "./muscleFuel";
import { protein, strands } from "./muscleProteins";

export function arrivalAt(t: number) {
  return {
    x: -24 + 19 * smooth(0, 0.51, t) + 8.2 * smooth(0.62, 1, t),
    leave: smooth(0.248, 0.554, t),
    arrive: smooth(0.535, 0.866, t),
  };
}

// Reuse the cut fibre in the storage study. Enlarge the space between
// the capillary and the fibre to distinguish their two separate surfaces.
const bed = (t: number) => {
  const p = vessel(t);
  p.y += 12.4;
  return p;
};
function floor(t: number) {
  return bed(t).y - 13 * (1 + 0.05 * sin(22 * t));
}
function endothelium(s: Section) {
  // Long thin cells with a thicker band near the nucleus. Keep the
  // near edge intact. This view deliberately hides transport inside
  // endothelium instead of proposing an opening or a specific carrier.
  const coat = tissue(0xee7364, "mucosa", 0.37, 1.12, 0.08);
  const nuclei = scatter(s, "lining", new T.SphereGeometry(1, 28, 20), tissue(0xab426a, "vessel", 0.36), 12);
  for (let j = 0; j < 10; j++) {
    const t = (j + 0.38 + 0.19 * noise(62 + j)) / 10;
    const p = bed(t);
    const y = floor(t);
    const skin = sheet(43, 25);
    for (let i = 0; i <= skin.rows; i++) {
      const u = i / skin.rows;
      for (let k = 0; k <= skin.columns; k++) {
        const angle = (pi * 2 * k) / skin.columns;
        const a = (j + u) / 10;
        const x = bed(a).x;
        const swell = bump((x - p.x) / 4.8);
        const blend = smooth(0, 0.09, Math.min(u, 1 - u));
        const z = 6.8 + 4.6 * sin(angle) + 0.3 * cos(a * 37);
        const h = (1.86 + 0.83 * swell + 0.18 * sin(a * 146 + angle * 3)) * (0.81 + 0.19 * blend);
        const at = i * (skin.columns + 1) + k;
        skin.points.setXYZ(
          at,
          x + 0.72 * sin(angle + 0.52 * j) + 0.16 * cos(93 * a),
          floor(a) - 0.23 + h * cos(angle),
          z,
        );
        const shade = (0.7 + 0.26 * blend + 0.09 * sin(k * 1.71 + i * 0.24)) * (1 - 0.31 * swell);
        skin.color.setXYZ(at, shade, shade * 0.87, shade + 0.21 * swell);
      }
    }
    skin.finish();
    s.add("lining", new T.Mesh(skin.g, coat));
    nuclei.put(p.x, y - 0.4, 10.65, 3.43, 1.19, 1.18, 0.12 * sin(21 * t));
  }
  nuclei.end();
}
export function arrivalScene(): InteriorScene {
  const s = diorama(0.13),
    { group, focus, dispose } = s;
  const flow = channel(s, "blood", bed, 13, 16, true);
  fibre(s, true);
  endothelium(s);
  const frame = new T.Group();
  frame.position.set(5.8, surface(5.8), 8.7);
  frame.scale.setScalar(0.67);
  group.add(frame);
  const receptor = strands(s, frame, 0, 0);
  receptor(0, 0, false);
  frame.traverse((m) => {
    if (m instanceof T.Mesh && m.name === "receptor") m.material.emissiveIntensity += 0.22;
  });
  const fold = protein("D").center();
  const tint = spot(0x36fbd5, 0.52);
  tint.side = T.DoubleSide;
  const insulin = s.add("insulin", new T.Mesh(fold, tint));
  const passing = scatter(s, "blood", fold, tint.clone(), 23);
  const sample = new Set<T.Material>([tint]);
  const vessels = new Set<T.Material>([tint]);
  for (const o of group.children) if (o instanceof T.Mesh && o.name === "lining") vessels.add(o.material);
  const follow = v3();
  group.rotation.set(0.035, -0.032, 0.01);
  return {
    group,
    dispose,
    follow,
    pick(ray) {
      const first = s.firstHit(ray);
      // Keep the small gaps between coils tappable through the cut.
      if (
        insulin.visible &&
        ray.ray.distanceSqToPoint(follow) < 1.68 ** 2 &&
        (!first || first.distance >= ray.ray.origin.distanceTo(follow) - 1.8)
      )
        return "insulin";
      return first?.object.name;
    },
    update(f, _dt, _breath, target, _open, t = 0) {
      const progress = arrivalAt(t);
      // The featured fold is one representative example. The arterial
      // input affects the number of background folds, never receptor count.
      const strength = sat(f.insulin / 4);
      const travel = 0.42 * t;
      flow(travel);
      for (let i = 0; i < Math.round(22 * strength); i++) {
        const u = (noise(88 + i * 73) + travel) % 1;
        const b = bed(u),
          r = 0.58 * sat(22 * Math.min(u, 1 - u));
        passing.put(
          b.x,
          b.y + 6.6 * sin(36 * i + 7 * u),
          b.z + 5.45,
          r,
          r,
          r,
          i + t * 3,
          sin(26 * i + t),
          5 * t,
        );
      }
      passing.end();
      const u = 0.5 + progress.x / 220;
      const p = bed(u);
      const y = T.MathUtils.lerp(p.y - 2.1 + 0.88 * sin(9 * t), floor(u), progress.leave);
      insulin.position.set(
        p.x,
        T.MathUtils.lerp(y, 25.65 + 0.23 * cos(t * 16), progress.arrive),
        13.65 - 6.45 * progress.leave + 3.7 * progress.arrive,
      );
      insulin.rotation.set(0.21 * cos(10 * t), 2.94 * t, 1.63 * sin(5 * t));
      insulin.scale.setScalar(1.82 - 0.76 * progress.leave + 0.57 * progress.arrive);
      insulin.visible = f.insulin > 0;
      focus(target, target === "blood" ? vessels : sample);
      group.localToWorld(follow.copy(insulin.position));
    },
  };
}
