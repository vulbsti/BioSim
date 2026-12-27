import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { diorama, tissue, v3, type InteriorScene } from "./tissue";
import { contour, incision, section } from "./incision";
import { neurohypophysis } from "./neurohypophysis";
import { signalState, waterNeuron } from "./vasopressin";

// Sagittal view, 0.2 mm to the left of the atlas origin. Front is on
// screen left. FJ1760 was divided medially at X ≈ -0.65 mm, so this
// section lies within one half. Keep the opposite half in place.
export function sagittal(g: T.BufferGeometry) {
  return g
    .clone()
    .translate(-0.2, -1615, -2)
    .rotateY(-Math.PI / 2);
}
function surface(color: number, scale: number) {
  const m = tissue(color, "muscle", 0.4, scale, 0.07);
  m.vertexColors = false;
  return m;
}
export function pituitaryCut(scene: ReturnType<typeof diorama>, meshes: BodyMeshes) {
  const plane = new T.Plane(v3(-1, 0, 0), -10);
  const shells: T.Mesh[] = [],
    edges: T.Mesh[] = [],
    exposed: T.Mesh[] = [];
  const open: Array<(x: number) => void> = [];
  const flat = (name: string, g: T.BufferGeometry, shade: number, face: number) => {
    const shell = scene.add(name, new T.Mesh(g, surface(shade, 7.6)));
    shells.push(shell);
    const edge = scene.add(name, new T.Mesh(new T.BufferGeometry(), surface(face, 15)));
    edges.push(edge);
    open.push(incision(shell, edge, plane, [-9.3, 10.5]));
    const paint = surface(face, 14.2);
    paint.clippingPlanes = [plane];
    const loops = contour(g, "z", 0);
    const inner = scene.add(name, new T.Mesh(section(loops), paint));
    exposed.push(inner);
    return loops[0];
  };
  const atlas = (id: string) => sagittal(refine(meshes!.structures.get(id)!, 1));
  const brain = flat("brain", atlas("FJ1760"), 0xce9e7f, 0xab7367);
  const gland = flat("front", sagittal(meshes!.get("pituitary")!.geometry), 0xb64e49, 0xac463d);
  const other = scene.add("brain", new T.Mesh(atlas("FJ1808"), surface(0xbe907c, 7.6)));
  return {
    brain,
    gland,
    plane,
    exposed,
    open,
    pick(ray: T.Raycaster, identify?: (hit: T.Intersection) => string | undefined) {
      const hit = ray
        .intersectObjects([...shells, ...edges, other, ...exposed], false)
        .find(({ object, point }) => {
          if (!object.visible) return false;
          if (object === other) return true;
          if (shells.includes(object as T.Mesh)) return point.x >= plane.constant || point.z <= 0;
          if (edges.includes(object as T.Mesh)) return point.z >= 0;
          return point.x <= plane.constant;
        });
      return hit && (identify?.(hit) ?? hit.object.name);
    },
  };
}
export function pituitaryScene(meshes?: BodyMeshes): InteriorScene {
  const scene = diorama();
  const { brain, gland, plane, exposed, open, pick } = pituitaryCut(scene, meshes!);
  const model = neurohypophysis(scene, brain, gland, plane);
  exposed.push(...model.parts);
  let time = 0;
  return {
    group: scene.group,
    pick: (ray) => pick(ray, model.identify),
    update(f, dt, _breath, target, opening) {
      for (const slide of open) slide(opening);
      const state = signalState(f);
      // Changes in release alter recruitment, not the illustrated
      // speed of blood or electrical conduction.
      time = (time + dt / 5.4) % 100;
      const active = model.update(time, state, waterNeuron(target));
      scene.focus(target, active);
    },
    dispose: scene.dispose,
  };
}
