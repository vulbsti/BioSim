import * as T from "three";
import { type BodyMeshes } from "./anatomy";
import { tissue, diorama, v3, sat, sin, cos, pi, noise, type InteriorScene } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import { refine } from "../pulse/refine";
import { depthAt, pancreasWall } from "./pancreaticSlice";
import { pancreaticDuct, juiceSignal } from "./pancreaticDuct";

const bloodSupply = {
  artery: ["FJ3401", "FJ3409", "FJ3419", "FJ3433", "FJ3444", "FJ3546", "FJ3557"],
  vein: ["FJ3545", "FJ3646"],
};
export const pancreaticVessels = Object.values(bloodSupply).flat();

// Sparse teaching samples, attached to the curved section and enlarged.
// Their locations and number are not measurements of the atlas donor.
const islets = [
  [-38, 1110],
  [-33, 1128],
  [-24, 1091],
  [-18, 1111],
  [-13, 1134],
  [-3, 1118],
  [6, 1138],
  [14, 1123],
  [24, 1142],
  [31, 1130],
  [38, 1145],
  [51, 1147],
  [60, 1149],
  [64, 1143],
];
function clusters(s: Section) {
  const mat = tissue(0xffde82, "fluid", 0.41, 1.4, 0.084);
  const cells = scatter(s, "hormone", smallBall(), mat, 32 * islets.length);
  const halo = tissue(0xffac66, "vessel", 0.46, 1);
  const bed = scatter(s, "hormone", smallBall(), halo, islets.length);
  for (const [x, y] of islets) {
    const z = depthAt(x) - 0.93;
    const a = 0.95 + 0.47 * noise(x);
    bed.put(x, y, z, 1.53 * a, 1.35 * a, 1.29 * a);
    for (let i = 0; i < 32; i++) {
      const t = pi * 2 * i * 0.618;
      const h = (i + 0.5) / 16 - 1,
        u = a * Math.sqrt(1 - h * h);
      cells.put(x + 1.44 * u * cos(t), y + 1.2 * u * sin(t), z + a * h * 1.29, 0.43, 0.39, 0.39, t);
    }
  }
  cells.end();
  bed.end();
  return (seconds: number, release: number) => {
    const level = sat((release - 0.63) / 2.12);
    mat.emissive.set(0xffba34).multiplyScalar((0.26 + 0.75 * level) * (0.85 + 0.15 * sin(seconds * 3)));
  };
}

export function pancreasSection(body?: BodyMeshes): InteriorScene {
  const s = diorama(),
    b = body!;
  const wall = pancreasWall(s, b.get("pancreas")!.geometry);
  const clock = { value: 0 },
    supply = { value: 0 };
  pancreaticDuct(s, b.structures.get("FJ1896")!, true, clock, supply);
  const hormone = clusters(s);
  for (const [name, branches] of Object.entries(bloodSupply)) {
    const paint = tissue(name === "artery" ? 0xbe3730 : 0x46578a, "vessel", 0.28, 2.4, 0.036);
    for (const key of branches) {
      const branch = b.structures.get(key);
      if (!branch) continue;
      const obj = s.add(name, new T.Mesh(refine(branch, 2), paint));
      obj.userData.branch = key;
    }
  }
  const backdrop = tissue(0xe38f61, "vessel", 0.56, 1.12, 0.12);
  backdrop.transparent = true;
  backdrop.opacity = 0.17;
  backdrop.depthWrite = false;
  backdrop.side = T.FrontSide;
  const gut = s.add("outlet", new T.Mesh(refine(b.structures.get("FJ2573")!, 2), backdrop));
  const bile = tissue(0xc0ca57, "vessel", 0.36, 1.38);
  const limit = new T.Plane(v3(0, -1, 0), 1139);
  bile.clippingPlanes = [limit];
  const biliary = s.add("bile", new T.Mesh(refine(b.structures.get("FJ3079")!, 1), bile));
  let through = false;
  return {
    ...s,
    dispose() {
      wall.dispose();
      s.dispose();
    },
    pick(ray) {
      let bowel = false;
      for (const hit of ray.intersectObjects(s.group.children, false)) {
        const m = hit.object;
        if (!(m instanceof T.Mesh) || !m.visible) continue;
        if (m === gut) {
          bowel = true;
          continue;
        }
        if (m === wall.skin && (!wall.visible(hit.point) || through)) continue;
        if (m === wall.face && through) continue;
        if (m === biliary && limit.distanceToPoint(hit.point) < 0) continue;
        return m.name;
      }
      return bowel ? "outlet" : undefined;
    },
    update(f, dt, _breath, target, opening) {
      clock.value += dt;
      supply.value = juiceSignal(f);
      hormone(clock.value, f.release);
      wall.update(opening);
      through = !!target && !["surface", "tissue", "outlet"].includes(target);
      s.focus(target);
      backdrop.opacity = target === "outlet" ? 0.72 : target ? 0.049 : 0.19;
    },
  };
}
