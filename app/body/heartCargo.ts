import * as T from "three";
import { cellContents, inCellRadius } from "./inCell";
import { diorama, smooth } from "./tissue";
import type { HeartCycle } from "../simulation/heart";
import { inMovingHeart } from "./ventricularPassage";

export type HeartWindow = { cut: number; protein: number; sites: number };

// In the lung a resting disc has radius 0.48. The traveller uses a
// unit-radius disc with the same rows and a slightly different rim.
const unitScale = 1 / 0.48;

export function heartCargo(parent: T.Group, disc: T.InstancedMesh) {
  const d = diorama();
  // Keep the light on the interior through the turn toward the outlet.
  const lights = new T.Group();
  lights.add(...d.group.children.filter((obj) => obj instanceof T.Light));
  d.group.add(lights);
  const contents = cellContents(d, d.group, disc.geometry, unitScale);
  // The lead cell is an instance in the uncontracted mesh. Its invisible
  // twin puts each sample between the same two vertices after contraction.
  const cell = new T.Mesh(disc.geometry, disc.material);
  cell.visible = false;
  d.group.add(cell);
  parent.add(d.group);
  const ray = new T.Raycaster();
  return {
    group: d.group,
    hit(camera: T.PerspectiveCamera, x: number, y: number) {
      if (!d.group.visible) return;
      ray.setFromCamera(new T.Vector2(2 * x - 1, 1 - 2 * y), camera);
      return contents.hit(ray);
    },
    show(pose: T.Object3D, c: HeartCycle, t: number, view: HeartWindow) {
      const cut = view.cut / 100;
      d.group.visible = true;
      inMovingHeart(cell.position.copy(pose.position), c, t);
      cell.quaternion.copy(pose.quaternion);
      cell.scale.copy(pose.scale);
      parent.getWorldQuaternion(lights.quaternion).invert();
      const aperture = inCellRadius(cut) * unitScale * pose.scale.x;
      contents.show(cell, cut, view.protein, view.sites, t, aperture);
      return aperture;
    },
    dispose: d.dispose,
  };
}

// Deliberate magnification about the held cell's centre. Only the
// cell turns face-on, so seeking and closing recover the same ride.
export function cellMagnification(cut: number) {
  return smooth(0, 0.48, cut / 100);
}
