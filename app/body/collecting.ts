import * as T from "three";
import { diorama, v3, type InteriorScene } from "./tissue";
import { ductWall, lining, floor, half } from "./ductWall";
import { channel } from "./cells";
import { ductRows, waterState, waterSite } from "./water";
import { lumen, uptakePaths } from "./ductTransport";
import { waterTracer } from "./waterTravel";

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
  const tracer = waterTracer(scene);
  const inCell = cells.map((cell) => new Set([...cell, ...tracer.focus]));
  const pathPaints = cells.map((cell) => {
    const set = new Set([...cell, ...tracer.focus]);
    for (const obj of scene.group.children) {
      if (obj instanceof T.Mesh && (obj.name === "blood" || obj.name === "lumen")) set.add(obj.material);
    }
    return set;
  });
  const sampleGate = new Set([
    ...tracer.focus,
    ...flux.markers.filter((m) => m !== flux.leaving).map((m) => m.material),
  ]);
  const sampleExit = new Set([...tracer.focus, flux.leaving.material]);
  let time = 0,
    inspection = -1;
  return {
    group: scene.group,
    follow: tracer.point,
    dispose: scene.dispose,
    pick(ray) {
      const available = scene.group.children.filter((o) => o.visible && o.name && o instanceof T.Mesh);
      if (inspection >= 0) available.push(...tracer.parts.slice(1));
      const hit = ray.intersectObjects(available, false).find(({ object, point: p }) => {
        const mesh = object as T.Mesh;
        if (exposed.has(mesh)) return p.x <= open.constant;
        if (wall.near.includes(mesh)) return p.x >= open.constant;
        return true;
      });
      if (!hit) return;
      const id = flux.pick(hit.object, hit.instanceId);
      if (inspection >= 0) {
        if (hit.object === flux.leaving) return "exit";
        if (hit.object.userData.ductCell !== undefined) return "cell";
        if (id) return "gate";
        if (hit.object.name === "wall") return "";
      }
      return id ?? hit.object.name;
    },
    update(f, dt, _, target, u, t = 0, _delay, d) {
      const state = waterState(f);
      inspection = d?.ductGate ?? -1;
      const gate = waterSite(target);
      const index = inspection >= 0 ? inspection : gate?.i;
      const elapsed = inspection >= 0 ? t * 7 : undefined;
      if (inspection >= 0) {
        const cell = Math.floor(inspection / 4);
        const include = !target
          ? pathPaints[cell]
          : target === "cell"
            ? inCell[cell]
            : target === "gate"
              ? sampleGate
              : target === "exit"
                ? sampleExit
                : tracer.focus;
        const key =
          target === "lumen" || target === "blood" || target === "sample"
            ? target
            : "travel-" + inspection + "-" + target;
        scene.focus(key, include);
        tracer.show(inspection, t, !!d?.blocked);
      } else {
        tracer.parts[0].visible = false;
        scene.focus(target, gate ? cells[gate.cell] : undefined);
      }
      wall.update(inspection >= 0 ? 1 : u);
      open.constant = -cover.constant;
      column.update(dt, state, elapsed);
      flux.update(dt, state, index, elapsed);
      time = (elapsed === undefined ? time : 0) + (elapsed ?? dt) * (f.heartRate / 60) * 0.082;
      flow(time);
    },
  };
}
