import * as T from "three";
import { packedSurface } from "./packedSurface";
import { diorama, smooth, tissue, type InteriorScene } from "./tissue";

// HuBMAP HRA v1.10, separate female reference. Keep its original internal
// relationships. Do not add these meshes to the other atlas's pelvis.
type Atlas = typeof import("./pelvisAtlas.json");
type PartId = keyof Atlas extends `${infer N extends number}` ? N : never;
let surfaces: Atlas | undefined;
export const pelvicReady = () => surfaces !== undefined;
export async function preparePelvis() {
  surfaces ??= (await import("./pelvisAtlas.json")).default;
}

export function pelvisScene(): InteriorScene {
  if (!surfaces) throw Error("Load the pelvic reference first");
  const atlas = surfaces,
    d = diorama();
  const parts: { mesh: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>; outside: number; inside: number }[] =
    [];
  function add(
    name: string,
    nodes: PartId[],
    color: number,
    inside = 1,
    outside = 1,
    finish: "vessel" | "mucosa" | "muscle" = "vessel",
  ) {
    for (const i of nodes) {
      const m = tissue(color, finish, finish === "muscle" ? 0.42 : 0.32, 1.64, 0.076);
      m.vertexColors = false;
      const g = packedSurface(atlas[i], i === 475 || i === 476 ? 2 : i >= 598 || i === 437 ? 0 : 1);
      const mesh = d.add(name, new T.Mesh(g, m));
      mesh.userData.reference = i;
      parts.push({ mesh, inside, outside });
    }
  }

  add("ovary-l", [475], 0xf4bf73, 1, 1, "mucosa");
  add("ovary-r", [476], 0xf4bf73, 1, 1, "mucosa");
  add("tube-l", [448, 449, 446], 0xf5977f);
  add("tube-r", [441, 442, 444], 0xf5977f);
  add("fringe", [443, 447], 0xec6162, 1, 1, "mucosa");
  add("uterus", [478, 479, 481, 482], 0xc85757, 1, 1, "muscle");
  add("fundus", [480], 0xe37968, 1, 1, "muscle");
  add("cervix", [485, 486, 487], 0xc6767f, 1, 1, "muscle");
  add("canal", [437, 438], 0xb77077, 0.56, 1, "muscle");
  add("supports", [453, 454, 456, 457, 459, 460], 0xe5bd97, 0.22, 0.88);
  add("cords", [462, 463, 465, 466], 0xf1bf95, 0.86, 1);
  add("folds", [469, 470, 472, 473], 0xeb966d, 0.22, 0.52);
  add("bladder", [707, 708, 709, 710], 0xc08f71, 0.122, 1, "muscle");
  add("rectum", [598], 0xb96662, 0.154, 0.83, "muscle");
  add("sacrum", [1007, 1008], 0xd2b69a, 0.061, 1);
  add("hips", [1011, 1012], 0xd6c3a3, 0.095, 1);
  add("artery", [736, 737], 0xfa3935);
  add("vein", [739, 740], 0x526fd8);

  let previous = "!",
    last = -1,
    phase = 0;
  const arteries = parts.filter(({ mesh }) => mesh.name === "artery");
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray.intersectObjects(
        parts.map((p) => p.mesh),
        false,
      );
      // A transparent foreground must never prevent selecting the visible
      // tissue behind it. Retain the original hit order for other overlaps.
      const front = hits.find((h) => h.object.userData.cover > 0.48);
      return (front ?? hits.find((h) => h.object.userData.cover > 0.1))?.object.name;
    },
    update(f, dt, _, target, opening) {
      if (previous !== target || opening !== last) {
        previous = target;
        last = opening;
        for (const { mesh, outside, inside } of parts) {
          const a = outside + (inside - outside) * smooth(0.03, 0.97, opening);
          const m = mesh.material;
          mesh.userData.cover = target === mesh.name ? 1 : a;
          m.opacity = target ? (target === mesh.name ? 1 : 0.115 * a) : a;
          const ghost = m.opacity < 0.995;
          if (ghost !== m.transparent) {
            m.transparent = ghost;
            m.depthWrite = !ghost;
            m.side = ghost ? T.FrontSide : T.DoubleSide;
            m.needsUpdate = true;
          }
        }
      }
      phase = (phase + (dt * f.heartRate) / 60) % 1;
      for (const { mesh } of arteries)
        mesh.material.emissive
          .setRGB(0.39, 0.026, 0.012)
          .multiplyScalar(Math.exp(-(((phase - 0.21) / 0.145) ** 2)));
    },
  };
}
