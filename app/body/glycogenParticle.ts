import * as T from "three";
import { diorama, v3, noise, sat, sin, cos, type InteriorScene } from "./tissue";
import { scatter, spot, type Section } from "./cells";
import { chains, sites, unitsPerGram } from "./glycogen";
import { muscleFuelScene } from "./muscleFuel";

// The centre granule of the fibre. Reuse its growth order, including
// fractional tips. A symbol represents some of the modelled meal store,
// not an individual residue or an atomic reconstruction.
const centre = sites[2];
const ends = new Set(chains.map((c) => c.p));
const close = chains.flatMap(({ p, from, site }, index) =>
  site === 2
    ? [{ p: p.clone().sub(centre), from: from.clone().sub(centre), index, root: !ends.has(from) }]
    : [],
);
function brush(scene: Section, kind: string, color: number, shine: number, limit: number) {
  const ring = scatter(scene, kind, new T.TorusGeometry(0.58, 0.195, 6, 6), spot(color, shine), limit);
  const link = scatter(scene, kind, new T.CylinderGeometry(1, 1, 1, 7), spot(color, shine * 0.67), limit);
  const joint = scatter(scene, kind, new T.SphereGeometry(1, 7, 5), spot(color, shine + 0.13), limit);
  const d = v3(),
    mid = v3();
  return {
    add: (p: T.Vector3, from: T.Vector3, scale: number, seed: number) => {
      d.subVectors(p, from);
      mid.copy(from).lerp(p, 0.5);
      const direction = Math.atan2(d.y, d.x);
      ring.put(p.x, p.y, p.z, scale, scale, scale, direction, 0.68 * cos(seed), 0.42 * sin(1.2 * seed));
      const yaw = Math.atan2(-d.x, d.y),
        tilt = Math.atan2(d.z, Math.hypot(d.x, d.y));
      link.put(mid.x, mid.y, mid.z, 0.145 * scale, d.length(), 0.145 * scale, yaw, tilt);
      joint.put(mid.x, mid.y, mid.z, 0.235 * scale);
    },
    end: () => {
      ring.end();
      link.end();
      joint.end();
    },
  };
}

// An illustrative branched scaffold. Anchor the front ends at the
// exact starts of the fibre's eight growth paths. Deeper branches
// give the visitor context even before any label reaches the muscle.
function scaffold(scene: Section) {
  const old = brush(scene, "reserve", 0xb976a9, 0.13, 320);
  const anchors = close.filter((c) => c.root).map((c) => c.from);
  let seed = 0;
  for (const face of [1, -1, 0]) {
    for (const top of anchors) {
      const angle = Math.atan2(top.y, top.x) + (1 - face) * 0.32;
      const r = face ? Math.hypot(top.x, top.y) : 6.5;
      const tip = face === 1 ? top : v3(r * cos(angle), r * sin(angle), face * top.z + 0.45 * sin(seed));
      let from = v3(0, 0, -0.1);
      for (let j = 1; j <= 4; j++) {
        const end =
          j === 4
            ? tip
            : tip
                .clone()
                .multiplyScalar(j / 4)
                .add(v3(0.35 * cos(seed), 0.38 * sin(seed), 0.49 * sin(2.35 * seed)));
        old.add(end, from, 0.93, seed++);
        if (j === 2 || j === 3) {
          let branch = end;
          for (let i = 0; i < 2; i++) {
            const turn = angle + (j === 2 ? 1 : -1) * (0.65 + 0.48 * noise(seed));
            const part = branch.clone().add(v3(1.34 * cos(turn), 1.34 * sin(turn), 0.82 * sin(0.77 * seed)));
            old.add(part, branch, 0.84, seed++);
            branch = part;
          }
        }
        from = end;
      }
    }
  }
  old.end();
}

function granule(): InteriorScene {
  const context = diorama(0.22);
  scaffold(context);
  const common = brush(context, "glycogen", 0xffae24, 0.54, close.length);
  const extra = brush(context, "glycogen", 0x28dcff, 0.91, close.length);
  return {
    ...context,
    update(f, _dt, _breath, target, _cut, _at, _late, study) {
      context.focus(target);
      const total = f.mealMuscle * unitsPerGram;
      const shared = (study?.pairedStore?.sharedGrams ?? f.mealMuscle) * unitsPerGram;
      for (const { p, from, index } of close) {
        const amount = sat(total - index);
        if (!amount) break;
        const layer = index + 0.5 * amount > shared ? extra : common;
        layer.add(p, from, 1.22 * Math.cbrt(amount), index);
      }
      common.end();
      extra.end();
    },
  };
}
export function insulinFibre(): InteriorScene {
  const fibre = muscleFuelScene(),
    detail = granule(),
    group = new T.Group();
  group.add(fibre.group, detail.group);
  let active = fibre;
  return {
    group,
    update(...args) {
      const inside = !!args[7]?.pairedStore?.oneGranule;
      active = inside ? detail : fibre;
      fibre.group.visible = !inside;
      detail.group.visible = inside;
      active.update(...args);
    },
    pick: (ray) => active.pick(ray),
    dispose: () => {
      fibre.dispose();
      detail.dispose();
    },
  };
}
