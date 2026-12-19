import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { diorama, tissue, v3, type InteriorScene } from "./tissue";
import { eveningAt } from "../simulation/evening";
import { contour, section, incision } from "./incision";
import { pinealBed } from "./pinealBed";

// Right sagittal view of the registered FJ1795 surface. Slice a little
// to the subject's right of x=0. z here points toward the right ear.
export function pinealScene(meshes?: BodyMeshes): InteriorScene {
  const d = diorama();
  const g = meshes!
    .get("pineal")!
    .geometry.clone()
    .translate(0.58, -1622, 35)
    .rotateY(Math.PI / 2);
  const loops = contour(g, "z", 0),
    boundary = new T.Plane(v3(-1, 0, 0));
  const shell = tissue(0xc97460, "muscle", 0.46, 6.6, 0.009);
  shell.vertexColors = false;
  const capsule = d.add("shell", new T.Mesh(g, shell));
  const edge = d.add(
    "shell",
    new T.Mesh(new T.BufferGeometry(), tissue(0xb65d50, "vessel", 0.42, 18, 0.018)),
  );
  const open = incision(capsule, edge, boundary);
  const bed = tissue(0x8b463d, "vessel", 0.54, 24, 0.006);
  bed.clippingPlanes = [boundary];
  const floor = d.add("stroma", new T.Mesh(section(loops), bed));
  const tissueBed = pinealBed(d, loops[0], boundary);
  return {
    group: d.group,
    dispose: d.dispose,
    update(_f, _dt, _b, target, opening, t = 10.5 / 24, _lag, study) {
      open(opening);
      const v = eveningAt(t, study?.evening);
      shell.emissive.setRGB(0.23, 0.081, 0.003).multiplyScalar(v.release);
      floor.visible = opening > 0;
      tissueBed.update(v, t, opening > 0);
      d.focus(target);
    },
    pick(ray) {
      return ray
        .intersectObjects([capsule, edge, floor, ...tissueBed.parts], false)
        .find(({ object, point }) => {
          if (!object.visible) return false;
          if (object === capsule) return point.z <= 0 || point.x >= boundary.constant;
          if (object === edge) return point.z >= 0;
          return point.x <= boundary.constant;
        })?.object.name;
    },
  };
}
