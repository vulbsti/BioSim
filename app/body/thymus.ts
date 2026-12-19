import * as T from "three";
import { diorama, tissue, v3, type InteriorScene } from "./tissue";
import type { BodyMeshes } from "./anatomy";
import { incision, contour, section } from "./incision";
import { lobules } from "./thymicLobules";
import { thymocyte } from "./thymocyte";
import { selectionAt } from "../simulation/thymocyte";

// A single oblique coronal plane through the two atlas lobes. Keep
// the measured shell on the far side and expose tissue behind the edge.
export function thymusScene(meshes?: BodyMeshes, left = false): InteriorScene {
  const d = diorama();
  const g = meshes!.get("thymus")!.geometry.clone().translate(0, -1370, -33.5).rotateX(0.4).rotateY(0.4);
  const loops = contour(g, "z", 0);
  const shade = tissue(0xc27665, "muscle", 0.45, 1.13, 0.03);
  shade.vertexColors = false;
  const shell = d.add("capsule", new T.Mesh(g, shade));
  const edge = d.add(
    "capsule",
    new T.Mesh(new T.BufferGeometry(), tissue(0xaf6376, "vessel", 0.51, 4.1, 0.017)),
  );
  const plane = new T.Plane(v3(-1, 0, 0));
  const cut = incision(shell, edge, plane);
  const base = tissue(0x693456, "vessel", 0.48, 2.8, 0.019);
  d.add("cortex", new T.Mesh(section(loops), base));
  const active = loops.find(
    (path) => new T.Box2().setFromPoints(path).getCenter(new T.Vector2()).x > 0 === left,
  )!;
  const offset = left ? -13 : 0;
  for (const loop of loops) lobules(d, loop, loop === active, offset);
  const life = thymocyte(d, active, offset);
  const tracked = d.group.getObjectByName("cell")!;
  const tissueParts = d.group.children.filter(
    (o): o is T.Mesh => o instanceof T.Mesh && o !== shell && o !== edge,
  );
  for (const mesh of tissueParts) (mesh.material as T.Material).clippingPlanes = [plane];
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      return ray.intersectObjects([shell, edge, ...tissueParts], false).find(({ object, point }) => {
        if (!object.visible) return false;
        if (object === shell) return point.z <= 0 || point.x >= plane.constant;
        if (object === edge) return point.z >= 0;
        return point.x <= plane.constant;
      })?.object.name;
    },
    update(_f, _dt, _b, target, opening, t = 0.38, _lag, study) {
      cut(opening);
      life.update(selectionAt(t, study?.selection), t);
      tracked.userData.exposed = tracked.position.x <= plane.constant;
      d.focus(target);
    },
  };
}
