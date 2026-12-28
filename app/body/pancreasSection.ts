import { smallDucts } from "./ductules";
import { ductEnds, taperToOpening } from "./inlet";
import { conduit, current } from "./ducts";
import * as T from "three";
import { type BodyMeshes } from "./anatomy";
import { tissue, diorama, v3, sat, sin, cos, pi, noise, type InteriorScene } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import { refine } from "../pulse/refine";
import { isletBranches, sampleCenter, sampleScale, sampleSignal } from "./isletBranches";
import { pancreasWall } from "./pancreaticSlice";
import { pancreaticDuct, juiceSignal } from "./pancreaticDuct";
import { samples } from "./pancreasSites";

const bloodSupply = {
  artery: ["FJ3401", "FJ3409", "FJ3419", "FJ3433", "FJ3444", "FJ3546", "FJ3557"],
  vein: ["FJ3545", "FJ3646", "FJ3641"],
};
export const pancreaticVessels = Object.values(bloodSupply).flat();

// Each sample can be picked on its own. The gold surface and the bed
// beneath it carry the same identity at every opening.
function clusters(s: Section) {
  const paints = new Set<T.Material>();
  const glows = samples.map(({ x, y, id }) => {
    const mat = tissue(0xffde82, "fluid", 0.41, 1.4, 0.084);
    const cells = scatter(s, id, smallBall(), mat, 32);
    const halo = tissue(0xffac66, "vessel", 0.46, 1);
    const bed = scatter(s, id, smallBall(), halo, 1);
    paints.add(mat);
    paints.add(halo);
    const z = sampleCenter(x, y).z;
    const a = sampleScale(x);
    bed.put(x, y, z, 1.53 * a, 1.35 * a, 1.29 * a);
    for (let i = 0; i < 32; i++) {
      const t = pi * 2 * i * 0.618;
      const h = (i + 0.5) / 16 - 1,
        u = a * Math.sqrt(1 - h * h);
      cells.put(x + 1.44 * u * cos(t), y + 1.2 * u * sin(t), z + a * h * 1.29, 0.43, 0.39, 0.39, t);
    }
    cells.end();
    bed.end();
    return { mat, id, phase: noise(x) * 6.28 };
  });
  return {
    paints,
    update(seconds: number, release: number, selected: string) {
      const level = sampleSignal(release);
      for (const { id, mat, phase } of glows) {
        mat.emissive
          .set(0xffba34)
          .multiplyScalar(
            (0.26 + 0.75 * level) * (0.72 + 0.28 * cos(seconds * 3 - phase)) + (selected === id ? 0.32 : 0),
          );
      }
    },
  };
}

export function pancreasSection(body?: BodyMeshes): InteriorScene {
  const s = diorama(),
    b = body!;
  const clock = { value: 0 },
    supply = { value: 0 };
  pancreaticDuct(s, b.structures.get("FJ1896")!, true, clock, supply);
  const ductules = smallDucts(s, clock, supply);
  const hormone = clusters(s);
  const walls: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  const beyondTail = new T.Plane(v3(-1, 0, 0), 71);
  for (const [name, branches] of Object.entries(bloodSupply)) {
    for (const key of branches) {
      const branch = b.structures.get(key);
      if (!branch) continue;
      const paint = tissue(name === "artery" ? 0xbe3730 : 0x46578a, "vessel", 0.28, 2.4, 0.036);
      if (key === "FJ3641") paint.clippingPlanes = [beyondTail];
      const obj = s.add(name, new T.Mesh(refine(branch, 2), paint));
      obj.userData.branch = key;
      walls.push(obj);
    }
  }
  const along = isletBranches(s, walls, clock, hormone.paints);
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
  const terminal = current(0x39bba7, 0xafffec, 1.3);
  s.add("juice", new T.Mesh(conduit(ductEnds.juice, taperToOpening(0.82), 22), terminal.paint));
  const shared = current(0xb6ce43, 0xecff8d, 1.24);
  s.add("bile", new T.Mesh(conduit(ductEnds.bile, taperToOpening(1.16), 22), shared.paint));
  const wall = pancreasWall(s, b.get("pancreas")!.geometry);
  let through = false;
  return {
    ...s,
    connect: along.connect,
    traceIslet: along.traceIslet,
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
        if (m.userData.branch === "FJ3641" && beyondTail.distanceToPoint(hit.point) < 0) continue;
        return m.userData.islet ?? m.name;
      }
      return bowel ? "outlet" : undefined;
    },
    update(f, dt, _breath, target, opening) {
      clock.value += dt;
      supply.value = juiceSignal(f);
      ductules(target);
      terminal.update(dt, supply.value, 1.3);
      shared.update(dt, sat(f.bileRelease / 1.45), 1.3);
      hormone.update(clock.value, f.release, target);
      wall.update(opening);
      through = !!target && !["surface", "tissue", "outlet"].includes(target);
      s.focus(target, along.update(f.release, target));
      backdrop.opacity = target === "outlet" ? 0.72 : target ? 0.049 : 0.19;
    },
  };
}
