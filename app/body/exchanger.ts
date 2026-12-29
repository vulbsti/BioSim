import * as T from "three";
import { brushMembrane, carrierTrace } from "./cotransport";
import { type Section, spot } from "./cells";
import { diorama, smooth, v3, type InteriorScene } from "./tissue";
import { showsExchange } from "./exchangeStudy";
import coords from "./lat1.json" with { type: "json" };

// One pocket, alternating access. Cargo paths are display curves. Only
// the end ribbons and the enclosed state use experimental backbones.
export function exchangePose(t: number) {
  const outer = 1 - smooth(0.195, 0.273, t) + smooth(0.743, 0.842, t);
  const inner = smooth(0.308, 0.403, t) - smooth(0.621, 0.702, t);
  const take = smooth(0.047, 0.204, t);
  const give = smooth(0.38, 0.494, t);
  const bind = smooth(0.509, 0.61, t);
  const free = smooth(0.819, 0.967, t);
  return {
    outer,
    inner,
    incoming: v3(
      -1.47 * (1 - take) - 1.85 * give,
      3.66 * (1 - take) - 3.99 * give,
      0.13 + 0.97 * (1 - take + give),
    ),
    outgoing: v3(
      1.76 * (1 - bind) + 1.13 * free,
      -3.89 * (1 - bind) + 3.62 * free,
      0.13 + 0.97 * (1 - bind + free),
    ),
    gold: 1 - take + give,
    blue: 1 - bind + free,
  };
}

function amino(s: Section, name: string, points: number[][], base: number, accent: number) {
  const group = new T.Group();
  s.group.add(group);
  const carbon = spot(base, 0.45),
    ends = spot(accent, 0.29);
  const atom = new T.SphereGeometry(1, 16, 12),
    rod = new T.CylinderGeometry(0.036, 0.036, 1, 9);
  const positions = points.map((p) => v3().fromArray(p).multiplyScalar(0.01));
  for (const [i, p] of positions.entries()) {
    const ball = s.add(name, new T.Mesh(atom, [0, 3, 4].includes(i) ? ends : carbon), group);
    ball.position.copy(p);
    ball.scale.setScalar(i === 1 ? 0.082 : 0.068);
    if (!i) continue;
    const bond = (j: number) => {
      const line = s.add(name, new T.Mesh(rod, carbon), group);
      const d = positions[j].clone().sub(p);
      line.position.copy(p).lerp(positions[j], 0.5);
      line.scale.y = d.length();
      line.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
    };
    bond(i === 4 ? 2 : i === 5 ? 1 : i - 1);
    if (i === points.length - 1) bond(6);
  }
  return (p: T.Vector3, away: number, visible: boolean) => {
    for (const atom of group.children) atom.visible = visible;
    group.position.copy(p);
    // Show the flat rings to the viewer as cargo enters the section.
    group.rotation.set(0.09 * away, -1.32 + 0.26 * away, 0.18 - 0.86 * away, "ZYX");
    group.scale.setScalar(1.39 + 0.75 * away);
  };
}

export function exchangeScene(): InteriorScene {
  const s = diorama();
  const cut = new T.Plane(v3(0, 0, -1));
  const plane = new T.Plane(v3(0, 0, -1));
  brushMembrane(s, plane, -0.4, 6.46);
  const coat = spot(0x329d81, 0.113);
  coat.side = T.DoubleSide;
  coat.clippingPlanes = [cut];
  const protein = s.add("carrier", new T.Mesh(carrierTrace(coords.transporter), coat));
  const gold = amino(s, "incoming", coords.phe, 0xffaf17, 0xff6831);
  const blue = amino(s, "outgoing", coords.his, 0x3dc8ff, 0x4876ff);
  return {
    group: s.group,
    dispose: s.dispose,
    pick(ray) {
      const front = s.hits(ray).find((hit) => {
        const m = (hit.object as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
        return !m.clippingPlanes?.some((p) => p.distanceToPoint(hit.point) < 0);
      });
      // Count the gaps between atoms as part of a small molecule. Do not
      // reach through an intact carrier or membrane from another angle.
      for (const group of s.group.children) {
        if (!(group instanceof T.Group)) continue;
        for (const atom of group.children) {
          if (!atom.visible) continue;
          const p = atom.getWorldPosition(v3());
          if (
            ray.ray.distanceSqToPoint(p) < 0.042 &&
            (!front || ray.ray.origin.distanceTo(p) < front.distance + 0.12)
          )
            return atom.name;
        }
      }
      return front?.object.name;
    },
    update(f, _dt, _breath, target, opening, t = 0.06) {
      const active = showsExchange(f);
      const q = exchangePose(active ? t : 0);
      cut.constant = 2.58 - 2.82 * opening;
      plane.constant = 3.74 - 3.23 * opening;
      protein.morphTargetInfluences![0] = q.outer;
      protein.morphTargetInfluences![1] = q.inner;
      gold(q.incoming, q.gold, active);
      blue(q.outgoing, q.blue, active);
      s.focus(target);
    },
  };
}
