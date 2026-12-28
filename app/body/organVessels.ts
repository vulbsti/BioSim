import * as T from "three";
import type { Piece, Detail } from "./explore";
import type { BodyMeshes } from "./anatomy";
import type { VesselGraph } from "../physical/vessel-flow";
import { alongRoute, stations } from "./vascular";
import { hepaticTree } from "./liverConnections";
import { renalWall } from "./renalConnections";

export const hasOrganPath = (key: Piece) => hepaticTree(key) || renalWall(key);
const kinds = { portal: 1, mesenteric: 2, hepatic: 4, supply: 6, ducts: 7, renalA: 10, renalV: 11 };
export function organPaths(g: T.BufferGeometry, groups: Detail[]) {
  const a = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
  g.setAttribute("organPath", a);
  // Distinguish the supplying vessels without recoloring the splenic
  // vein with glucose that was absorbed from the bowel.
  const trees = groups.map((p) => {
    const route =
      p.id === "FJ3641"
        ? 3
        : p.id === "FJ3441"
          ? 5
          : p.id === "FJ3080"
            ? 8
            : p.key === "ducts" && p.id !== "FJ3079"
              ? 9
              : kinds[p.key as keyof typeof kinds];
    // The branch name specifies the kidney it serves, even where a
    // vessel crosses the midline. Zero marks the shared trunk.
    const side =
      !renalWall(p.key) || p.id === "FJ1932" || p.id === "FJ3659" ? 0 : /right/i.test(p.name) ? -1 : 1;
    let start = Infinity,
      end = 0;
    for (let i = p.start; i < p.start + p.count; i++) {
      const j = g.index!.getX(i);
      start = Math.min(j, start);
      end = Math.max(j, end);
      a.setY(j, route);
      a.setZ(j, side);
      if (route === 7) a.setX(j, 1184 - g.attributes.position.getY(j));
      if (route === 8) a.setX(j, 1184 - g.attributes.position.getY(j) + g.attributes.position.getX(j) + 23);
    }
    return { start, end, id: p.id, route };
  });
  g.userData.vessels = trees;
}
// A mesh may lie beside another branch that carries blood in the
// opposite direction. Project only onto its own oriented centerline.
export function traceOrganVessels(meshes: BodyMeshes, graph: VesselGraph) {
  const paths = stations(graph),
    v = new T.Vector3();
  let mapped = 0;
  for (const [key, { geometry: g }] of meshes) {
    if (!hasOrganPath(key)) continue;
    const path = g.getAttribute("organPath");
    const pos = g.getAttribute("position");
    for (const { id, start, end, route } of g.userData.vessels) {
      if (route >= 7 && route <= 9) continue;
      const seq = paths.get(id);
      if (seq?.length) mapped++;
      for (let i = start; i <= end; i++) {
        if (seq?.length) path.setX(i, alongRoute(v.fromBufferAttribute(pos, i), seq));
        else path.setY(i, 0);
      }
    }
    path.needsUpdate = true;
    g.userData.traced = true;
  }
  return mapped;
}
