import * as T from "three";
import type { KneePose } from "../simulation/knee";
import { type Section } from "./cells";
import { jointProfile } from "./menisci";
import { loopGrid, padTissue } from "./jointSection";
import { cos, pi, sheet, sin, smooth } from "./tissue";

// Position the lobulated pads against the actual anterior bone surfaces.
// Moving contours are illustrative, independent of the optional cuff.
export function jointPads(
  d: Section,
  femur: T.BufferGeometry,
  shin: T.BufferGeometry,
  cap: T.BufferGeometry,
  lower: T.Group,
) {
  const thigh = jointProfile(femur, false, 86, 114),
    tibia = jointProfile(shin, false, 0, 68),
    kneecap = jointProfile(cap, true, 44, 120),
    condyles = jointProfile(femur, false, 12, 86);
  thigh.project(pi / 2);
  tibia.project(pi / 2);
  function pad(name: string, parent = d.group) {
    const g = sheet(36, 40);
    const m = d.add(name, new T.Mesh(g.g, padTissue(false)), parent);
    m.userData.sectionGeometry = loopGrid(g.g, g.rows, g.columns);
    return (
      profile: (u: number, side: number, front: number, at: number, points: T.BufferAttribute) => void,
    ) => {
      for (let i = 0, p = 0; i <= g.rows; i++) {
        const u = i / g.rows;
        for (let j = 0; j <= g.columns; j++) {
          const a = (2 * pi * j) / g.columns;
          profile(u, sin(a), cos(a), p++, g.points);
        }
      }
      g.finish();
    };
  }
  const deep = pad("prefemoral"),
    upper = pad("quad-pad"),
    below = pad("hoffa", lower);
  let last = NaN;
  return (k: KneePose, start: T.Vector3, end: T.Vector3, tip: T.Vector3, bow: number) => {
    if (last === k.flexion) return;
    last = k.flexion;
    const flex = 1 - k.extension,
      shift = k.shift - 8;
    condyles.project(k.angle + pi / 2);
    kneecap.project(k.angle + k.rotation + pi / 2);
    // Two opposing faces with a narrow recess between them. The deep
    // surface rests on the distal femur, the upper one follows the tendon.
    function above(isFront: boolean) {
      return (t: number, side: number, radial: number, i: number, points: T.BufferAttribute) => {
        const u = isFront ? 0.39 + 0.59 * t - 0.12 * flex * flex * (1 - t) : 0.01 + 0.93 * t,
          along = sin(pi * u),
          edge = Math.pow(Math.max(0.0001, sin(pi * t)), 0.45),
          x = start.x + (end.x - start.x) * u,
          z = start.z + (end.z - start.z) * u + 3 * along + (isFront ? 14 : 18 - 3 * flex) * side * edge,
          floor = Math.max(18, -thigh.at(x, z)) + 0.32,
          roof = start.y + (end.y - start.y) * u + bow * along - 3.7,
          space = Math.max(0.05, roof - floor),
          cover =
            Math.min(space * (0.39 + 0.09 * flex ** 3), 8) *
            smooth(0.3 - 0.12 * flex ** 3, 0.65 - 0.1 * flex ** 3, u),
          gap = Math.min(1.65, space * 0.18),
          thick = isFront ? cover : space - cover - gap,
          mid = isFront ? roof - cover * 0.5 : floor + thick * 0.5;
        const ripple = 1 + 0.045 * sin(u * 32 + z * 0.8) * sin(z * 0.42 + 2 * radial);
        points.setXYZ(i, x, mid + radial * thick * 0.5 * edge * ripple, z);
      };
    }
    deep(above(false));
    upper(above(true));
    // Express the interval behind the patellar ligament in tibial
    // coordinates. In flexion the ligament gets closer to the shin.
    const s = sin(k.angle),
      c = cos(k.angle);
    const tx = tip.x * c - tip.y * s - shift,
      ty = tip.x * s + tip.y * c;
    const cx = k.px * c - k.py * s - shift,
      cy = k.px * s + k.py * c;
    below((u, side, radial, i, under) => {
      const edge = Math.pow(Math.max(0.0001, sin(pi * u)), 0.4);
      const x = tx - 7 - 5 * flex + (39 - 11 * flex) * u;
      const z = 1 + side * edge * (18 + 9 * flex) * (1 - 0.16 * u);
      const w = Math.max(0, (x - tx) / (60 - tx));
      const floor = Math.max(16 - 3 * flex, -condyles.at(x + shift, z) + 1, -tibia.at(x, z) + 0.68);
      const ligament =
        ty + (35 - ty) * w + 3.5 * c * sin(pi * w) - 3.15 - 3 * (1 - smooth(tx - 6, tx + 2, x));
      const roof = Math.min(ligament, cy - kneecap.at(x - cx, z - 1) - 0.6);
      const height = Math.max(0.06, roof - floor);
      const texture = 1 + 0.055 * sin(z * 0.56 + u * 19) * sin(z * 0.25 - 4 * radial);
      under.setXYZ(i, x, floor + height * (0.5 + 0.5 * radial * edge * texture), z);
    });
  };
}
