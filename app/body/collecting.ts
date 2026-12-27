import * as T from "three";
import { diorama, v3, type InteriorScene } from "./tissue";
import { ductWall, lining, floor, half } from "./ductWall";
import { channel } from "./cells";
import { ductRows, waterState, waterSite } from "./water";
import { lumen, uptakePaths } from "./ductTransport";

export function collectingScene(): InteriorScene {
  const scene = diorama();
  const cover = new T.Plane(v3(1, 0, 0), -half),
    open = new T.Plane(v3(-1, 0, 0), half);
  const wall = ductWall(scene, cover);
  const column = lumen(scene, open);
  const flux = uptakePaths(scene, open);
  const cells = Array.from(
    { length: ductRows },
    () => new Set<T.Material>(flux.markers.map((m) => m.material)),
  );
  const exposed = new Set([column.mesh, ...lining(scene, open, cells), ...flux.parts]);
  const flow = channel(
    scene,
    "blood",
    (t) => {
      const x = (0.5 - t) * half * 2;
      return v3(x, floor(x), -0.48);
    },
    2.32,
    19,
    true,
  );
  let time = 0;
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick(ray) {
      const available = scene.group.children.filter((o) => o.visible && o.name && o instanceof T.Mesh);
      const hit = ray.intersectObjects(available, false).find(({ object, point: p }) => {
        const mesh = object as T.Mesh;
        if (exposed.has(mesh)) return p.x <= open.constant;
        if (wall.near.includes(mesh)) return p.x >= open.constant;
        return true;
      });
      return hit ? (flux.pick(hit.object, hit.instanceId) ?? hit.object.name) : undefined;
    },
    update(f, dt, _, target, u) {
      const state = waterState(f);
      const gate = waterSite(target);
      scene.focus(target, gate ? cells[gate.cell] : undefined);
      wall.update(u);
      open.constant = -cover.constant;
      column.update(dt, state);
      flux.update(dt, state, gate?.i);
      time += dt * (f.heartRate / 60) * 0.082;
      flow(time);
    },
  };
}
